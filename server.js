const pathToken = /^[a-f0-9]{32}$/;
const accessToken = /^[a-f0-9]{64}$/;
// Keep in sync with public/app.js. Re-enable only for newly created rooms.
const NAME_DRAW_ENABLED = false;
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const hash = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
const response = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function randomBelow(limit) {
  const sample = new Uint32Array(1);
  const ceiling = 2 ** 32 - (2 ** 32 % limit);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= ceiling);
  return sample[0] % limit;
}

function shuffled(source) {
  const values = [...source];
  for (let i = values.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

const clean = (value, max) => typeof value === 'string' ? value.trim().replace(/\s+/g,' ').slice(0, max) : '';
const normalizeName = value => value.normalize('NFKC').toLocaleLowerCase('pt-BR');

function config(input) {
  const title = clean(input?.title, 75);
  const names = Array.isArray(input?.people) ? input.people.map(person => ({id:person?.id, name: clean(person?.name, 45)})) : [];
  const colors = Array.isArray(input?.colors) ? input.colors.map(color => ({name:clean(color?.name, 32), hex:color?.hex})) : [];
  if (!title) throw new RequestError('Informe o nome da sala.');
  if (names.length < 2 || names.length > 40 || names.some(person => !person.name)) throw new RequestError('Informe de 2 a 40 participantes com nome.');
  if (new Set(names.map(person => normalizeName(person.name))).size !== names.length) throw new RequestError('Use um nome diferente para cada participante.');
  if (colors.length < names.length || colors.length > 50 || colors.some(color => !color.name || typeof color.hex !== 'string' || !/^#[a-f0-9]{6}$/i.test(color.hex))) throw new RequestError('Cadastre pelo menos uma cor válida por participante, até 50 cores.');
  if (new Set(colors.map(color => normalizeName(color.name))).size !== colors.length ||
      new Set(colors.map(color => color.hex.toLowerCase())).size !== colors.length) {
    throw new RequestError('Use nomes e tons diferentes para cada cor.');
  }
  return {title, names, colors};
}

function configure(room, input) {
  const {title, names, colors} = config(input);
  const previous = new Map(room.people.map(person => [person.id, person]));
  const seen = new Set();
  room.people = names.map(({id, name}) => {
    if (seen.has(id) && id) throw new RequestError('Participante duplicada.');
    seen.add(id);
    const person = previous.get(id);
    if (person && normalizeName(person.name) === normalizeName(name)) return {...person, name};
    return {id:random(16), name, invite:random(32), ready:false, phase:0};
  });
  room.title = title;
  room.colors = colors;
}

function view(room, role, self) {
  return {
    id:room.id, title:room.title, colors:room.colors, started:room.started, role,
    nameDrawEnabled:NAME_DRAW_ENABLED && room.nameDrawEnabled === true,
    people:room.people.map(({id, name, ready, credential, phase, invite}) => ({
      id,name,ready,joined:Boolean(credential),
      ...(role === 'admin' ? {invite:invite ?? null} : {}),
      ...(role === 'participant' && self.id === id && room.started ? {phase} : {})
    })),
    ...(self ? {self:self.id, result:self.phase ? {
      color:self.result.color,
      ...(NAME_DRAW_ENABLED && room.nameDrawEnabled && self.phase >= 2 ? {name:room.people.find(person => person.id === self.result.recipient).name} : {})
    } : null} : {})
  };
}

async function readBody(request) {
  const data = await request.text();
  if (data.length > 24000) throw new RequestError('Dados acima do limite.', 413);
  try { return JSON.parse(data); } catch { throw new RequestError('Dados inválidos.'); }
}

export async function api(request, db, canCreate) {
  const url = new URL(request.url);
  const [, , , id, action] = url.pathname.split('/');
  const method = request.method;
  try {
    if (url.pathname === '/api/rooms' && method === 'POST') {
      if (!canCreate) throw new RequestError('Entre como administradora para criar a sala.', 403);
      const admin = random(32);
      const room = {id:random(16), admin:await hash(admin), people:[], started:false, nameDrawEnabled:NAME_DRAW_ENABLED};
      configure(room, await readBody(request.clone()));
      await db.insert(room);
      return response({credential:admin, room:view(room,'admin')}, 201);
    }
    if (!pathToken.test(id ?? '') || !url.pathname.startsWith('/api/rooms/')) throw new RequestError('Sala indisponível.', 404);
    const token = /^Bearer ([a-f0-9]+)$/.exec(request.headers.get('Authorization') ?? '')?.[1];
    if (!accessToken.test(token ?? '')) throw new RequestError('Use seu link individual para entrar.', 401);
    const digest = await hash(token);
    for (let attempt = 0; attempt < 10; attempt++) {
      const saved = await db.find(id);
      if (!saved) throw new RequestError('Sala indisponível.', 404);
      const room = JSON.parse(saved.state);
      const isAdmin = digest === room.admin;
      const self = room.people.find(person => digest === person.credential || digest === person.accessCredential);
      const invited = !isAdmin && !self ? room.people.find(person => person.invite === token) : undefined;
      const role = isAdmin ? 'admin' : 'participant';
      let credential;
      if (action === 'claim' && method === 'POST' && invited) {
        credential = invited.access || random(32);
        invited.access = credential;
        const credentialHash = await hash(credential);
        if (!invited.credential) invited.credential = credentialHash;
        else invited.accessCredential = credentialHash;
      } else {
        if (!isAdmin && !self) {
          if (invited && action === 'invite' && method === 'GET') return response({name:invited.name, title:room.title});
          throw new RequestError('Este acesso está inválido. Peça seu link à administradora.', 401);
        }
        if (!action && method === 'GET') return response(view(room,role,self));
        if (action === 'invites' && method === 'POST' && isAdmin) {
          // Also restores reusable invitations for rooms created by the old version.
          for (const person of room.people) person.invite ||= random(32);
        } else if (!action && method === 'PATCH' && isAdmin && !room.started) {
          configure(room, await readBody(request.clone()));
        } else if (action === 'ready' && method === 'POST' && self && !room.started) {
          const body = await readBody(request.clone());
          if (typeof body?.ready !== 'boolean') throw new RequestError('Confirmação inválida.');
          self.ready = body.ready;
        } else if (action === 'start' && method === 'POST' && isAdmin && !room.started) {
          if (room.people.some(person => !person.ready)) throw new RequestError('Aguarde todas as participantes marcarem como prontas.', 409);
          let recipients;
          if (NAME_DRAW_ENABLED && room.nameDrawEnabled) {
            do { recipients = shuffled(room.people); }
            while (recipients.some((person, index) => person.id === room.people[index].id));
          }
          const colors = shuffled(room.colors);
          room.people.forEach((person,index) => {
            person.result = {color:colors[index], ...(recipients ? {recipient:recipients[index].id} : {})};
          });
          room.started = true;
        } else if ((action === 'color' || action === 'name') && method === 'POST' && self && room.started) {
          if (action === 'name' && !(NAME_DRAW_ENABLED && room.nameDrawEnabled)) throw new RequestError('O sorteio de nomes está desativado.', 403);
          if (action === 'name' && self.phase < 1) throw new RequestError('Abra primeiro o papel da cor.', 409);
          self.phase = Math.max(self.phase, action === 'color' ? 1 : 2);
        } else {
          throw new RequestError('Esta ação não está disponível agora.', 403);
        }
      }
      if (await db.update(room,saved.revision)) {
        const result = view(room,role,self ?? invited);
        return response(credential ? {credential,room:result} : result);
      }
    }
    throw new RequestError('A sala está ocupada. Tente de novo.', 409);
  } catch (error) {
    if (error instanceof RequestError) return response({error:error.message},error.status);
    console.error('Room operation failed', error);
    return response({error:'Ocorreu um erro. Tente novamente.'},500);
  }
}

export function d1Store(db) {
  return {
    find: id => db.prepare('SELECT state, revision FROM rooms WHERE id = ?').bind(id).first(),
    insert: room => db.prepare('INSERT INTO rooms (id,state) VALUES (?,?)').bind(room.id,JSON.stringify(room)).run(),
    update: async (room,revision) => {
      const result = await db.prepare('UPDATE rooms SET state = ?, revision = revision + 1 WHERE id = ? AND revision = ?').bind(JSON.stringify(room),room.id,revision).run();
      return result.meta.changes === 1;
    }
  };
}
