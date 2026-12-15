import {test} from 'node:test';
import assert from 'node:assert/strict';
import {api} from '../server.js';

function fixture() {
  const rows = new Map();
  const store = {
    async find(id) { return structuredClone(rows.get(id)); },
    async insert(room) { rows.set(room.id, {state:JSON.stringify(room), revision:0}); },
    async update(room, revision) {
      if (rows.get(room.id).revision !== revision) return false;
      rows.set(room.id, {state:JSON.stringify(room), revision:revision + 1});
      return true;
    }
  };
  const call = async (path='', method='GET', token, body) => {
    const result = await api(new Request(`http://localhost/api/rooms${path}`, {
      method,
      headers:{...(token ? {Authorization:`Bearer ${token}`} : {}), 'Content-Type':'application/json'},
      ...(body ? {body:JSON.stringify(body)} : {})
    }), store, true);
    return {status:result.status, data:await result.json()};
  };
  return {call, rows};
}

const config = {
  title:'Sala de teste',
  people:['Ana','Bia','Carla','Dani'].map(name => ({name})),
  colors:[['Azul','#0000ff'],['Verde','#00ff00'],['Rosa','#ff00ff'],['Amarelo','#ffff00']].map(([name,hex]) => ({name,hex}))
};

test('convite reutilizável preserva acesso em vários aparelhos e continua disponível ao admin', async () => {
  const {call} = fixture();
  const {data:created} = await call('', 'POST', null, config);
  const path = `/${created.room.id}`;
  const invite = created.room.people[0].invite;
  const claims = await Promise.all(Array.from({length:4}, () => call(path+'/claim', 'POST', invite)));
  assert.ok(claims.every(result => result.status === 200));
  assert.equal(new Set(claims.map(result => result.data.credential)).size, 1);
  assert.equal((await call(path+'/invite','GET',invite)).status, 200);
  const copiedAgain = await call(path+'/invites','POST',created.credential);
  assert.equal(copiedAgain.data.people[0].invite, invite);
  for (const claim of claims) assert.equal((await call(path,'GET',claim.data.credential)).status, 200);
  assert.equal((await call(path+'/invites','POST',claims[0].data.credential)).status, 403);
});

test('entradas simultâneas sincronizam prontidão, recebem cores únicas e não sorteiam nomes', async () => {
  const {call, rows} = fixture();
  const {data:created} = await call('', 'POST', null, config);
  const path = `/${created.room.id}`;
  assert.equal((await call(path+'/start','POST',created.credential)).status,409);
  const joined = await Promise.all(created.room.people.map(person => call(path+'/claim','POST',person.invite)));
  const ready = await Promise.all(joined.map(person => call(path+'/ready','POST',person.data.credential,{ready:true})));
  assert.ok(ready.every(result => result.status === 200));
  const admin = await call(path,'GET',created.credential);
  assert.ok(admin.data.people.every(person => person.joined && person.ready));
  assert.equal((await call(path+'/start','POST',created.credential)).status,200);
  const results = await Promise.all(joined.map(person => call(path+'/color','POST',person.data.credential)));
  assert.ok(results.every(result => result.status === 200));
  assert.equal(new Set(results.map(result => result.data.result.color.name)).size,4);
  assert.ok(results.every(result => !('name' in result.data.result) && !('recipient' in result.data.result)));
  assert.ok(results.every(result => result.data.people.every(person => !('invite' in person) && !('access' in person) && !('credential' in person))));
  const credential = joined[0].data.credential;
  assert.deepEqual((await call(path+'/color','POST',credential)).data.result,results[0].data.result);
  assert.equal((await call(path+'/name','POST',credential)).status,403);
  const saved = JSON.parse(rows.get(created.room.id).state);
  assert.ok(saved.people.every(person => !('recipient' in person.result)));
  const links = await call(path+'/invites','POST',created.credential);
  const rejoined = await call(path+'/claim','POST',links.data.people[0].invite);
  assert.deepEqual(rejoined.data.room.result,results[0].data.result);
});

test('convites antigos são restaurados sem desconectar o aparelho já conectado', async () => {
  const {call, rows} = fixture();
  const {data:created} = await call('', 'POST', null, config);
  const path = `/${created.room.id}`;
  const {data:joined} = await call(path+'/claim','POST',created.room.people[0].invite);
  const row = rows.get(created.room.id);
  const legacy = JSON.parse(row.state);
  delete legacy.people[0].invite;
  delete legacy.people[0].access;
  row.state = JSON.stringify(legacy);
  const links = await call(path+'/invites','POST',created.credential);
  const reopened = await call(path+'/claim','POST',links.data.people[0].invite);
  assert.equal(reopened.status,200);
  assert.equal((await call(path,'GET',joined.credential)).status,200);
  assert.equal((await call(path,'GET',reopened.data.credential)).status,200);
});
