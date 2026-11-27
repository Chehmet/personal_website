import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const modulePath = process.argv[2];
const { PGlite } = await (modulePath ? import(pathToFileURL(resolve(modulePath)).href) : import('@electric-sql/pglite'));
const db = await PGlite.create();
try {
  await db.exec("create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$; create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;");
  await db.exec(await readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
  const host='11111111-1111-4111-8111-111111111111', player='22222222-2222-4222-8222-222222222222', stranger='33333333-3333-4333-8333-333333333333';
  await db.query('insert into auth.users values ($1), ($2), ($3)',[host, player, stranger]);
  async function as(id, guest) {
    await db.exec('set role authenticated');
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:id,is_anonymous:guest})]);
  }
  async function call(name,parameters,args) {
    return (await db.query('select public.sq_'+name+'('+parameters+') as value',args)).rows[0].value;
  }
  const data={prompt:['Кто был в пещере?','Who was in the cave?'],options:[['Абу Бакр','Abu Bakr'],['Али','Ali'],['Умар','Umar'],['Зайд','Zayd']],answer:0,review:['Спутник хиджры.','The companion of the Hijra.'],refs:[{label:['Коран 9:40','Quran 9:40'],url:'https://quran.com/9/40'}],verse:'9:40'};
  const args=[JSON.stringify(['Хиджра','The Hijra']),JSON.stringify([data])];
  await as(player,true);
  await assert.rejects(call('create_room','$1::jsonb,$2::jsonb',args), /sign_in_required/);
  await as(host,false);
  const code=await call('create_room','$1::jsonb,$2::jsonb',args);
  assert.match(code,/^[A-F0-9]{8}$/);
  await as(stranger,true);
  await assert.rejects(call('room_state','$1',[code]), /room_unavailable/);
  await as(player,true);
  await call('join_room','$1,$2',[code,'Марьям']);
  assert.deepEqual((await call('room_state','$1',[code])).players,['Марьям']);
  await as(host,false);
  assert.equal(await call('advance_room','$1,$2,$3',[code,'lobby',0]),true);
  await as(player,true);
  const question=(await call('room_state','$1',[code])).question;
  assert.deepEqual(question,{prompt:data.prompt,options:data.options});
  const half=await call('room_assist','$1,$2,$3',[code,0,'half']);
  assert.equal(half.removed.length,2);assert.ok(!half.removed.includes(data.answer));
  assert.deepEqual(await call('room_assist','$1,$2,$3',[code,0,'hint']),{letter:['А','A']});
  assert.equal(await call('answer','$1,$2,$3',[code,0,0]),0);
  await assert.rejects(call('room_assist','$1,$2,$3',[code,0,'hint']),/round_closed/);
  assert.equal(await call('answer','$1,$2,$3',[code,0,2]),0);
  await as(host,false);
  assert.equal(await call('advance_room','$1,$2,$3',[code,'question',0]),true);
  assert.equal((await call('room_state','$1',[code])).distribution.answer,0);
  assert.equal(await call('advance_room','$1,$2,$3',[code,'reveal',0]),true);
  const end=await call('room_state','$1',[code]);
  assert.equal(end.phase,'finished'); assert.equal(end.leaderboard[0].score,1);
  assert.equal((await call('export_room','$1',[code]))[0].prompt[0],data.prompt[0]);
  console.log('Room lifecycle, answer visibility and permissions passed.');
} finally {
  await db?.close();
}

