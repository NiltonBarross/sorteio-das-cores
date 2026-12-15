const paths = {
  flower:'<path d="M12 7.5C8.2 1 2.5 7.2 7.5 11 1 14 6 21 11 16.5c2.6 6 9.7 2.8 6.5-2.6 6-1.8 3.5-9.4-2-7.1-.6-2.6-2.4-3.3-3.5.7Z"/><circle cx="12" cy="12" r="1.8"/>',
  heart:'<path d="M20.8 8.7c0 4-8.8 9.1-8.8 9.1s-8.8-5.1-8.8-9.1a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z"/>',
  sparkle:'<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2ZM19 15v6m-3-3h6M5 15v5m-2.5-2.5h5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  shield:'<path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/>',
  palette:'<path d="M20 12c0 2-2 2-4 2-2 0-3 1-2 3 1 3-2 4-5 3a8.5 8.5 0 1 1 11-8Z"/><path d="M7 11h.01M10 7h.01M15 7h.01M17 10h.01" stroke-width="2.7"/>',
  gift:'<path d="M3 8h18v4H3zm2 4v9h14v-9M12 8v13m0-13H8.5A2.5 2.5 0 1 1 11 5.5L12 8Zm0 0h3.5A2.5 2.5 0 1 0 13 5.5L12 8Z"/>',
  cookie:'<path d="M21 12a9 9 0 1 1-9-9c-.5 4 2 5 4 5 0 2 2 4 5 4Z"/><path d="M8 8h.01M7 14h.01m5-3h.01m0 6h.01m4-3h.01" stroke-width="2.5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  pencil:'<path d="m14 5 5 5M4 20l4-.7L21 6l-3-3L5 16l-1 4Z"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
  key:'<circle cx="8" cy="9" r="5"/><path d="m12 12 8 8m-5-5 2-2m1 5 2-2"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const $ = selector => document.querySelector(selector);
const app = $('#app');
const dialog = $('#dialog');
const simulation = new URLSearchParams(location.search).get('modo') === 'simulacao';
// Keep in sync with server.js. See README.md before re-enabling names.
const NAME_DRAW_ENABLED = false;
const defaultTitle = 'Amiga Secreta das Cores';
const defaults = {
  title:defaultTitle, role:'admin', started:false, id:null,
  people:['Sara','Taiane','Larissa','Carla'].map((name,index) => ({id:`draft-${index}`,name,ready:false})),
  colors:[
    ['Preto','#29272b'],['Amarelo','#e7c365'],['Branco','#fffdf8'],['Lilás','#bb9bd5'],
    ['Verde','#829360'],['Azul','#759abc'],['Rosa','#d78ea3'],['Vermelho','#bd5a60'],['Marrom','#91694e']
  ].map(([name,hex]) => ({name,hex}))
};

let room = structuredClone(defaults);
let session = null;
let busy = false;
let loading = false;
let toastTimer;
let simulatedResult = null;
let syncingRoom = false;
let syncInterrupted = false;
const syncWarning = 'Sem sincronização no momento. Os dados da sala podem estar desatualizados.';

for (const element of document.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon);

function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; },3500);
}

function button(label, symbol, action, style='outline', extra='') {
  return `<button type="button" class="btn ${style}" data-action="${action}" ${extra}>${symbol ? icon(symbol) : ''}${label}</button>`;
}

function heading(title, description, symbol, olive=false) {
  return `<div class="heading-group"><span class="heading-icon ${olive ? 'olive' : ''}">${icon(symbol)}</span><div><h2>${escape(title)}</h2><p>${escape(description)}</p></div></div>`;
}

function hero() {
  return `<section class="hero"><div class="hero-copy">
    ${simulation ? '' : `<div class="eyebrow">${icon('sparkle')} A tradição entre amigas</div>`}
    <h1>Amiga Secreta<br><em>das Cores</em></h1>
    ${simulation ? '' : '<p>Um sorteio cheio de afeto, surpresa e um toque de cor.</p>'}
  </div><div class="hero-art" role="img" aria-label="Pote de vidro com laço rosa e papéis coloridos"></div></section>`;
}

function syncNotice() {
  return room.id ? `<p class="sync-notice" role="status">${syncInterrupted ? syncWarning : ''}</p>` : '';
}

function setSyncInterrupted(interrupted) {
  if (syncInterrupted === interrupted) return;
  syncInterrupted = interrupted;
  const notice = $('.sync-notice');
  if (notice) notice.textContent = interrupted ? syncWarning : '';
}

function roomCard() {
  const count = room.people.filter(person => person.ready).length;
  const allReady = room.people.length > 1 && count === room.people.length;
  const self = room.people.find(person => person.id === room.self);
  const status = room.started ? 'Sorteio iniciado' : allReady ? 'Todas prontas' : 'Aguardando';
  const title = room.title === defaultTitle ? 'Sala do sorteio' : room.title;
  const participant = room.role === 'participant';
  let actions = '';
  let note = '';
  if (participant && room.started) {
    return drawCard(room.result);
  }
  if (participant) {
    actions = button(self?.ready ? 'Desmarcar prontidão' : 'Estou pronta', 'check', 'ready', 'primary');
    note = self?.ready ? 'A sala vai atualizar quando a administradora iniciar.' : 'Marque quando estiver pronta para sortear.';
  } else if (room.started) {
    actions = button('Links das participantes', 'link', 'invites');
    note = 'Cada participante abre seu próprio resultado na sala.';
  } else {
    actions = button('Convidar', 'mail', 'invites') + button('Iniciar sorteio', 'sparkle', 'start', 'primary', allReady ? '' : 'disabled');
    note = 'O sorteio é liberado quando todas estiverem prontas.';
  }
  return `<section class="card room-card">
    <div class="section-head room-status-head">${heading(title, participant ? `Olá, ${self?.name || ''}!` : 'Tudo pronto para começar?', 'lock',true)}
    <span class="pill ${allReady || room.started ? 'ready' : ''}">${icon(allReady || room.started ? 'check' : 'clock')}${status}</span></div>
    ${syncNotice()}
    <div class="room-bar" role="progressbar" aria-label="Participantes prontas" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${room.people.length}"><i style="width:${count / room.people.length * 100}%"></i></div>
    <div class="room-meta"><span>Participantes prontas</span><strong>${count} de ${room.people.length}</strong></div>
    ${actions ? `<div class="room-actions">${actions}</div>` : ''}<p class="room-note">${note}</p>
  </section>`;
}

const jarPapers = [
  [12,8,-22,'#dc9bae'],[34,11,25,'#a6a775'],[58,8,-13,'#d0aed4'],[77,12,32,'#e6c38d'],
  [23,26,23,'#edd6ad'],[45,24,-26,'#bc7791'],[65,27,19,'#a1aca2'],[79,28,-10,'#d599a1'],
  [12,41,-15,'#c6a6c7'],[36,43,33,'#c0b987'],[55,42,-22,'#eab2c0'],[76,45,22,'#aab9c7'],
  [24,57,-30,'#d5aa9c'],[55,57,15,'#e7c89b']
].map(([x,y,tilt,tone], index) =>
  `<i class="jar-slip" style="--x:${x}%;--y:${y}%;--tilt:${tilt}deg;--tone:${tone};--offset:${index * -43}ms"></i>`
).join('');

const lidSides = Array.from({length:36}, (_,index) =>
  `<i class="lid-side" style="--turn:${index * 10}deg"></i>`
).join('');

function colorEnvelope(color) {
  return `<div class="drawing-stage color-stage" data-phase="${color ? 'color-result' : 'idle'}">
    <div class="envelope">
      <div class="envelope-base" aria-hidden="true"></div>
      <div class="envelope-flap" aria-hidden="true"></div>
      <div class="color-letter">
        ${color ? `<div class="paper-result">
          <p class="eyebrow">Sua cor</p>
          <h3><span class="dot" style="--swatch:${escape(color.hex)}"></span>${escape(color.name)}</h3>
        </div>` : ''}
      </div>
      <div class="envelope-front" aria-hidden="true"></div>
      <div class="envelope-seal" aria-hidden="true">${icon('flower')}</div>
    </div>
  </div>`;
}

function drawingJar(result) {
  const name = typeof result === 'string' ? result : null;
  const color = result?.color;
  return `<div class="drawing-stage" data-phase="${result ? 'result' : 'idle'}">
    <div class="jar-shadow" aria-hidden="true"></div>
    <div class="jar-rig" aria-hidden="true">
      <div class="jar-neck"></div>
      <div class="jar-glass">
        <div class="jar-slips">${jarPapers}</div>
        <div class="jar-reflections"></div>
        <div class="jar-stamp">${icon('flower')}</div>
      </div>
      <div class="jar-lid-motion"><div class="jar-lid">
        <div class="lid-top"></div>${lidSides}
      </div></div>
    </div>
    <div class="paper-figure"><div class="paper-shape">
      ${result ? `<div class="paper-result">
        <p class="eyebrow">${name ? 'Você vai presentear' : 'Sua cor'}</p>
        <h3>${color ? `<span class="dot" style="--swatch:${escape(color.hex)}"></span>${escape(color.name)}` : escape(name)}</h3>
      </div>` : ''}
    </div>
    </div>
  </div>`;
}

function drawCard(result) {
  const title = simulation ? 'Simulação do sorteio' : 'Seu sorteio';
  const namesEnabled = NAME_DRAW_ENABLED && (simulation || room.nameDrawEnabled);
  const description = simulation ? (namesEnabled ? 'Tire uma cor e descubra quem você vai presentear.' : 'Misture o pote e descubra sua cor.') : 'Visível só para você.';
  return `<section class="card room-card">
    <div class="section-head">${heading(title, description, simulation ? 'sparkle' : 'lock', true)}</div>
    ${syncNotice()}
    ${namesEnabled ? (result?.name ? drawingJar(result.name) : colorEnvelope(result?.color)) : drawingJar(result?.color ? result : null)}
    <div class="draw-actions">
      ${result?.color && (!namesEnabled || result.name) ? `<p>Sua cor é <strong>${escape(result.color.name)}</strong>. Separe 3 itens + 1 comida!</p>${simulation ? button('Sortear de novo', 'sparkle', 'reset') : ''}` :
        result ? button('Revelar minha amiga', 'sparkle', 'name', 'primary') :
        button(namesEnabled ? 'Abrir a carta da cor' : 'Sortear minha cor', 'sparkle', 'color', 'primary')}
    </div></section>`;
}

function renderSimulation() {
  app.innerHTML = `<div class="layout simulation-layout">${hero()}${drawCard(simulatedResult)}</div>`;
}

async function animateDraw(target, action) {
  const card = target.closest('.room-card');
  const envelope = NAME_DRAW_ENABLED && (simulation || room.nameDrawEnabled) && action === 'color';
  if (action === 'name') {
    card.querySelector('.drawing-stage').outerHTML = drawingJar();
  }
  const stage = card.querySelector('.drawing-stage');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = envelope ? [['color-opening','Abrindo a carta…',1040]] : [
    ['mixing','Misturando os papéis…',1180],
    ['opening','Desenroscando a tampa…',960],
    ['flying','O papelzinho saiu…',660],
    ['landed','O papel caiu amassado…',430],
    ['unfolding','Desamassando o papel…',1120]
  ];
  if (reducedMotion) {
    stage.dataset.phase = envelope ? 'color-opening' : 'unfolding';
    return;
  }
  for (const [phase, status, duration] of steps) {
    stage.dataset.phase = phase;
    target.textContent = status;
    await new Promise(resolve => setTimeout(resolve, duration));
  }
}

async function simulateDraw(target, action) {
  if (busy || !['color', 'name', 'reset'].includes(action)) return;
  if (action === 'name' && !NAME_DRAW_ENABLED) return;
  busy = true;
  target.disabled = true;
  try {
    if (action === 'reset') {
      simulatedResult = null;
    } else {
      await animateDraw(target, action);
      if (action === 'color') {
        simulatedResult = {color:defaults.colors[Math.floor(Math.random() * defaults.colors.length)]};
      } else {
        simulatedResult.name = defaults.people[Math.floor(Math.random() * defaults.people.length)].name;
      }
    }
    renderSimulation();
    app.querySelector('.draw-actions button')?.focus({preventScroll:true});
  } finally {
    busy = false;
  }
}

function participants() {
  const names = room.people.map(person => `<li class="person"><span class="avatar" aria-hidden="true">${escape([...person.name][0].toLocaleUpperCase('pt-BR'))}</span>
    <span class="person-name">${escape(person.name)}${person.id === room.self ? ' <small>(você)</small>' : ''}</span>
    <span class="person-status ${person.ready ? 'is-ready' : ''}">${icon(person.ready ? 'check' : 'clock')}${person.ready ? 'Pronta' : 'Aguardando'}</span></li>`).join('');
  return `<section class="card participants-card"><div class="section-head">${heading('Participantes',`${room.people.length} na lista do sorteio`,'users')}</div>
    <ul class="people-list">${names}</ul>
    ${room.role === 'admin' && !room.started ? button('Gerenciar participantes','pencil','people','outline manage') : ''}</section>`;
}

function colors() {
  return `<section class="card colors-card"><div class="section-head">${heading('Paleta do sorteio',`${room.colors.length} cores no pote`,'palette')}
    ${room.role === 'admin' && !room.started ? button('','pencil','colors','outline icon','aria-label="Editar paleta" title="Editar paleta"') : ''}</div>
    <div class="swatches">${room.colors.map(color => `<div class="swatch"><span class="dot" style="--swatch:${escape(color.hex)}"></span>${escape(color.name)}</div>`).join('')}</div></section>`;
}

function gifts() {
  return `<section class="card gifts-card"><div class="section-head">${heading('O que presentear?', 'Escolha tudo na cor que você tirar.', 'gift')}</div>
    <h3 class="gift-ideas-title">Ideias por cor</h3>
    <ul class="gift-ideas">
      <li><strong>Vermelho / Rosa:</strong> Chocolates e balas vermelhas/rosas, batom ou gloss, esmalte, meias, caneca, xuxinha de cetim ou vela aromática.</li>
      <li><strong>Azul:</strong> Meias, copo ou garrafa, canetas, itens de autocuidado (máscara facial, hidratante com embalagem azul), doces ou balas azuis.</li>
      <li><strong>Verde:</strong> Suculenta ou plantinha em vaso, chás, snacks ou bebidas verdes, caderno, nécessaire ou itens de casa/escritório.</li>
      <li><strong>Amarelo / Laranja:</strong> Doces cítricos ou chocolates com embalagem amarela/laranja, meias, bloco de notas, porta-copos, itens de banho ou farmácia.</li>
      <li><strong>Roxo / Lilás:</strong> Esmalte, sabonete ou espuma de banho, chocolates (como versões com embalagem roxa), chaveiro, meias ou itens de papelaria.</li>
      <li><strong>Preto / Branco:</strong> Caneca, meia, fone ou cabo, itens de cozinha/mesa, chocolates, caderno ou meia-calça/acessório simples.</li>
      <li><strong>Marrom:</strong> Chocolates ao leite/amargos, café ou biscoitos, itens em couro/madeira ou tons terrosos, caneca ou meias.</li>
    </ul></section>`;
}

function render(focusAction) {
  const header = $('#header-actions');
  const focused = document.activeElement;
  const replacingFocus = header.contains(focused) || app.contains(focused);
  const action = focusAction || (replacingFocus && focused.dataset.action);
  header.innerHTML = room.role === 'admin' ?
    `<span class="role">${icon('shield')} Administração</span>${room.id ? button('', 'key', 'access', 'outline icon', 'aria-label="Meu acesso de administração" title="Meu acesso de administração"') : ''}${button('Nova sala','plus','new','soft')}` :
    `${button('Acesso','key','access','outline','aria-label="Meu acesso"')}${button('Sair',null,'exit','text')}`;
  app.innerHTML = `<div class="layout"><div class="main-stack">${hero()}${roomCard()}${gifts()}</div><div class="side-stack">${participants()}${colors()}</div></div>`;
  if (!action) return;
  const replacement = Array.from(document.querySelectorAll('header button[data-action], main button[data-action]'))
    .find(control => control.dataset.action === action && !control.disabled);
  if (replacement) {
    replacement.focus({preventScroll:true});
    return;
  }
  const result = $('.room-card .paper-result h3') || $('.room-card h2');
  result.tabIndex = -1;
  result.focus({preventScroll:true});
}

async function request(id, token, action='', method='GET', data, timeoutMs=8000) {
  const path = '/api/rooms' + (id ? `/${id}` : '') + (action ? `/${action}` : '');
  const headers = {};
  if (token) headers.Authorization = 'Bearer '+token;
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const result = await fetch(path,{method,headers,body:data === undefined ? undefined : JSON.stringify(data),signal:controller.signal});
    const payload = await result.json();
    if (!result.ok) {
      const error = new Error(payload.error || 'Não foi possível continuar.');
      error.status = result.status;
      throw error;
    }
    return payload;
  } catch (error) {
    if (error.status) throw error;
    const message = controller.signal.aborted
      ? 'A resposta demorou. Tente novamente.'
      : 'Não foi possível conectar à sala. Tente novamente.';
    throw new Error(message, {cause:error});
  } finally {
    clearTimeout(timeout);
  }
}

async function revealRoom(current, target, action) {
  const animation = animateDraw(target, action).then(() => {
    if (target.isConnected) target.textContent = 'Aguardando o resultado…';
  });
  try {
    const [updated] = await Promise.all([
      request(current.id,current.token,action,'POST'),
      animation
    ]);
    return updated;
  } catch(error) {
    if ((error.status && error.status < 500) || session !== current) throw error;
    await animation;
    if (session !== current) throw error;
    target.textContent = 'Conferindo o resultado…';
    const updated = await request(current.id,current.token,'','GET',undefined,4000).catch(() => null);
    if (action === 'color' ? updated?.result?.color : updated?.result?.name) return updated;
    throw error;
  }
}

const sessionKey = 'clube-das-cores-sessao';
function remember(id,token,role) {
  session = {id,token,role};
  syncInterrupted = false;
  localStorage.setItem(sessionKey,JSON.stringify(session));
}

function link(type,id,token) {
  return new URL(`/#${type}=${id}.${token}`,location.origin).href;
}

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    toast('Link copiado.');
  } catch {
    openDialog('Copiar link', 'Selecione e copie o endereço.', `<input aria-label="Link" readonly value="${escape(value)}" onfocus="this.select()">`);
    $('#dialog input').focus();
  }
}

function openDialog(title,description,contents) {
  $('#dialog-content').innerHTML = `<div class="section-head"><div><h2 id="dialog-title">${escape(title)}</h2><p>${escape(description)}</p></div>${button('','x','close','outline icon','aria-label="Fechar"')}</div>${contents}`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if (!dialog.open) dialog.showModal();
}

function editor(mode,source,inviteAfter=false) {
  const newRoom = mode === 'new';
  const editPeople = mode !== 'colors';
  const editColors = mode !== 'people';
  const personRow = person => `<div class="form-row" data-person data-id="${escape(person.id)}"><input name="person" maxlength="45" aria-label="Nome da participante" placeholder="Nome da participante" value="${escape(person.name)}" required>${button('','x','remove','outline icon','aria-label="Remover participante"')}</div>`;
  const colorRow = color => `<div class="form-row" data-color><input name="color" maxlength="32" aria-label="Nome da cor" placeholder="Nome da cor" value="${escape(color.name)}" required><input type="color" name="hex" aria-label="Tom da cor" value="${escape(color.hex)}">${button('','x','remove','outline icon','aria-label="Remover cor"')}</div>`;
  openDialog(newRoom ? 'Nova sala' : editPeople ? 'Gerenciar participantes' : 'Editar paleta',
    newRoom ? 'Defina a lista de participantes e as cores do sorteio.' : 'Você pode editar até o início do sorteio.',
    `<form id="config-form" class="fields">
    ${newRoom ? `<div class="field"><label for="room-title">Nome da sala</label><input id="room-title" name="title" maxlength="75" value="${escape(source.title)}" required></div>` : ''}
    ${editPeople ? `<div class="field"><label>Participantes</label><div id="person-fields">${source.people.map(personRow).join('')}</div>${button('Adicionar participante','plus','add-person','text')}</div>` : ''}
    ${editColors ? `<div class="field"><label>Cores</label><div id="color-fields">${source.colors.map(colorRow).join('')}</div>${button('Adicionar cor','plus','add-color','text')}</div>` : ''}
    <p class="error" role="alert"></p><div class="dialog-actions"><button class="btn primary" type="submit">${newRoom ? 'Criar sala' : 'Salvar alterações'}</button></div></form>`);
  const form = $('#config-form');
  form.onclick = event => {
    const selected = event.target.closest('[data-action]');
    if (!selected) return;
    const action = selected.dataset.action;
    if (action === 'remove') selected.closest('.form-row').remove();
    if (action === 'add-person' || action === 'add-color') {
      const isPerson = action === 'add-person';
      const fields = $(isPerson ? '#person-fields' : '#color-fields');
      if (fields.children.length >= (isPerson ? 40 : 50)) return;
      fields.insertAdjacentHTML('beforeend',isPerson ? personRow({name:''}) : colorRow({name:'',hex:'#d78ea3'}));
      fields.lastElementChild.querySelector('input').focus();
    }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector('[type=submit]');
    if (submit.disabled) return;
    submit.disabled = true;
    const values = {
      title:form.elements.title?.value ?? source.title,
      people:editPeople ? Array.from(form.querySelectorAll('[data-person]'), row => ({id:row.dataset.id,name:row.querySelector('input').value})) : source.people,
      colors:editColors ? Array.from(form.querySelectorAll('[data-color]'), row => ({name:row.querySelector('[name=color]').value,hex:row.querySelector('[name=hex]').value})) : source.colors
    };
    try {
      if (!newRoom && !session) {
        validateDraft(values);
        room = {...room,...values,people:values.people.map(person => ({...person,id:person.id || crypto.randomUUID(),ready:false}))};
      } else if (newRoom) {
        const created = await request(null,null,'','POST',values);
        remember(created.room.id,created.credential,'admin');
        room = created.room;
      } else {
        room = await request(session.id,session.token,'','PATCH',values);
      }
      dialog.close();
      render();
      toast(newRoom ? 'Sala criada.' : 'Alterações salvas.');
      if (inviteAfter) showInvites();
      else if (newRoom) showAccess();
    } catch(error) {
      form.querySelector('.error').textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  };
}

function validateDraft(values) {
  const normalize = name => name.trim().normalize('NFKC').replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
  const people = values.people.map(person => normalize(person.name));
  const colors = values.colors.map(color => normalize(color.name));
  if (people.length < 2 || people.some(name => !name)) throw new Error('Inclua pelo menos duas participantes.');
  if (colors.length < people.length || colors.some(name => !name)) throw new Error('Inclua pelo menos uma cor por participante.');
  if (new Set(people).size !== people.length || new Set(colors).size !== colors.length || new Set(values.colors.map(color => color.hex)).size !== colors.length) throw new Error('Use nomes e tons diferentes.');
}

async function showInvites() {
  if (!room.id) {
    editor('new',room,true);
    return;
  }
  try {
    room = await request(session.id,session.token,'invites','POST');
    render();
  } catch (error) {
    toast(error.message);
    return;
  }
  openDialog('Convites individuais','Copie quantas vezes precisar e envie cada link em particular. A participante pode usar o mesmo link para voltar à sala.',
    `<div class="fields">${room.people.map(person => `<div class="invite-row"><div class="invite-person"><strong>${escape(person.name)}</strong>
    ${person.joined ? '<span class="pill ready">Já entrou</span>' : ''}</div>${button('Copiar link','link','invite-link','outline',`data-id="${escape(person.id)}" aria-label="Copiar link de ${escape(person.name)}"`)}</div>`).join('')}</div>`);
}

function showAccess() {
  openDialog(room.role === 'admin' ? 'Seu acesso de administração' : 'Seu link pessoal','Guarde este link em um lugar privado para entrar novamente em outro aparelho.', 
    `<div class="dialog-actions">${button('Copiar meu link','link','personal-link','primary')}</div>`);
}

function messageScreen(title,description,actions='') {
  $('#header-actions').innerHTML = '';
  app.innerHTML = `<section class="card center"><span class="heading-icon">${icon('mail')}</span><h1>${escape(title)}</h1><p>${escape(description)}</p>${actions}</section>`;
}

async function init() {
  const fragment = /^#(convite|acesso)=([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(location.hash);
  if (fragment) {
    const [,type,id,token] = fragment;
    loading = true;
    messageScreen('Clube das Cores','Carregando seu acesso…');
    try {
      if (type === 'convite') {
        const invite = await request(id,token,'invite');
        messageScreen(`Olá, ${invite.name}!`,`Você foi convidada para ${invite.title}.`,
          `<form id="join"><button class="btn primary">Entrar na sala</button><p class="error" role="alert"></p></form>`);
        $('#join').onsubmit = async event => {
          event.preventDefault();
          const submit = event.target.querySelector('button');
          submit.disabled = true;
          try {
            const joined = await request(id,token,'claim','POST');
            remember(id,joined.credential,'participant');
            room = joined.room;
            history.replaceState(null,'','/');
            render();
            showAccess();
          } catch(error) {
            event.target.querySelector('.error').textContent = error.message;
          } finally {
            submit.disabled = false;
          }
        };
      } else {
        room = await request(id,token);
        remember(id,token,room.role);
        history.replaceState(null,'','/');
        render();
      }
    } catch(error) {
      messageScreen('Acesso indisponível',error.message,`<div class="dialog-actions"><a class="btn outline" href="/">Voltar ao início</a></div>`);
    } finally {
      loading = false;
    }
    return;
  }
  try {
    session = JSON.parse(localStorage.getItem(sessionKey));
    if (session?.id && session?.token) {
      loading = true;
      room = await request(session.id,session.token);
    } else {
      session = null;
    }
  } catch(error) {
    if (error.status === 401 || error.status === 404) {
      localStorage.removeItem(sessionKey);
      session = null;
    } else {
      messageScreen('Sala indisponível',error.message,'<div class="dialog-actions"><a class="btn outline" href="/">Tentar novamente</a></div>');
      return;
    }
  } finally {
    loading = false;
  }
  render();
}

document.addEventListener('click',async event => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const {action,id} = target.dataset;
  if (simulation) {
    await simulateDraw(target, action);
    return;
  }
  if (action === 'new') editor('new',room.id ? defaults : room);
  if (action === 'people' || action === 'colors') editor(action,room);
  if (action === 'close') dialog.close();
  if (action === 'invites') await showInvites();
  if (action === 'access') showAccess();
  if (action === 'exit') {
    localStorage.removeItem(sessionKey);
    session = null;
    messageScreen('Até logo!','Para voltar, abra seu link pessoal.',`<div class="dialog-actions"><a class="btn outline" href="/">Voltar ao início</a></div>`);
  }
  if (action === 'invite-link') {
    const person = room.people.find(person => person.id === id);
    if (person?.invite) await copy(link('convite',room.id,person.invite));
    else toast('Abra novamente os convites para atualizar o link.');
  }
  if (action === 'personal-link' && session) await copy(link('acesso',session.id,session.token));
  if (!['ready','start','color','name'].includes(action) || !session || busy) return;
  const current = session;
  busy = true;
  const hadFocus = document.activeElement === target;
  target.disabled = true;
  try {
    const data = action === 'ready' ? {ready:!room.people.find(person => person.id === room.self)?.ready} : undefined;
    const updated = action === 'color' || action === 'name'
      ? await revealRoom(current, target, action)
      : await request(current.id,current.token,action,'POST',data);
    if (session !== current) return;
    room = updated;
    setSyncInterrupted(false);
    const shouldRestoreFocus = hadFocus && (document.activeElement === target || document.activeElement === document.body);
    render(shouldRestoreFocus ? (action === 'color' && NAME_DRAW_ENABLED && room.nameDrawEnabled ? 'name' : action) : undefined);
  } catch(error) {
    if (session !== current) return;
    toast(error.message);
    render(hadFocus && document.activeElement === document.body ? action : undefined);
  } finally {
    busy = false;
  }
});

async function syncRoom() {
  if (!session || busy || loading || syncingRoom || document.hidden || dialog.open || !room.id) return;
  const before = room;
  const current = session;
  syncingRoom = true;
  try {
    const updated = await request(current.id,current.token);
    if (session !== current || room !== before || busy || dialog.open) return;
    setSyncInterrupted(false);
    if (JSON.stringify(before) !== JSON.stringify(updated)) {
      room = updated;
      render();
    }
  } catch(error) {
    if (session !== current || room !== before || busy) return;
    if (error.status === 401) {
      localStorage.removeItem(sessionKey);
      session = null;
      messageScreen('Acesso encerrado',error.message);
    } else {
      setSyncInterrupted(true);
    }
  } finally {
    syncingRoom = false;
  }
}

if (simulation) {
  document.title = 'Simulação do sorteio · Clube das Cores';
  $('.brand').href = location.pathname + location.search;
  renderSimulation();
} else {
  await init();
  setInterval(syncRoom,2200);
}
