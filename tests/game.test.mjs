import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, validateSave, applyAction, getProgress, getObjective, getInventory, getNearby } from '../src/game.mjs';
import { WORLDS, BY_ID, PUZZLES, secretCount } from '../src/world.mjs';

function act(s, type, args={}) { return applyAction(s, {type, ...args}); }
function doAct(s, type, args={}) { return act(s,type,args).state; }
function completeUntilSanctuary(initial) {
  let s=structuredClone(initial);
  s=doAct(s,'interact',{target:'alma'});
  s=doAct(s,'choose',{id:'dream_care'});
  s=doAct(s,'interact',{target:'tomas'});
  s=doAct(s,'interact',{target:'gate_collines'});
  s=doAct(s,'interact',{target:'nessa'});
  s=doAct(s,'interact',{target:'captain'});
  s=doAct(s,'choose',{id:'pay'});
  s=doAct(s,'interact',{target:'gate_port'});
  s=doAct(s,'interact',{target:'sira'});
  s=doAct(s,'solve',{id:'verre',answer:'21'});
  s=doAct(s,'interact',{target:'gate_verre'});
  s=doAct(s,'interact',{target:'wanderer'});
  s=doAct(s,'choose',{id:'help'});
  s=doAct(s,'interact',{target:'wind'});
  s=doAct(s,'solve',{id:'vent',answer:'ouest'});
  s=doAct(s,'interact',{target:'gate_dunes'});
  s=doAct(s,'interact',{target:'maia'});
  s=doAct(s,'solve',{id:'memoire',answer:[2,0,3,1]});
  s=doAct(s,'interact',{target:'gate_oasis'});
  s=doAct(s,'interact',{target:'lyra'});
  s=doAct(s,'solve',{id:'miroirs',answer:[1,3,2]});
  s=doAct(s,'interact',{target:'gate_observatoire'});
  return s;
}

test('all seven uniquely identified scenes contain accessible interactive places',()=>{
  assert.equal(WORLDS.length,7);
  assert.equal(new Set(WORLDS.map(w=>w.id)).size,7);
  for(const w of WORLDS){
    assert.ok(w.objects.length>=3);
    const ids=new Set();
    for(const o of w.objects){
      assert.ok(o.x>=0&&o.x<22&&o.y>=0&&o.y<13);
      assert.ok(!ids.has(o.id));ids.add(o.id);
    }
  }
});

test('new game is valid and objective points to Alma',()=>{
  const state=createInitialState();
  assert.ok(validateSave(state));
  assert.equal(state.zone,'collines');
  assert.equal(getObjective(state).target,'alma');
  assert.equal(getProgress(state),0);
  assert.deepEqual(getInventory(state),[]);
});

test('dialogue gives a compass once; talking again does not duplicate it',()=>{
  let s=createInitialState();
  assert.equal(act(s,'interact',{target:'alma'}).event.type,'choices');
  s=doAct(s,'choose',{id:'dream_listen'});
  assert.equal(s.inventory.boussole,1);
  assert.equal(s.stats.ecoute,1);
  s=doAct(s,'choose',{id:'dream_listen'});
  assert.equal(s.inventory.boussole,1);
});

test('gates cannot be traversed before quests',()=>{
  let s=createInitialState();
  s=doAct(s,'interact',{target:'gate_collines'});
  assert.equal(s.zone,'collines');
  assert.deepEqual(s.unlocked,['collines']);
  s=doAct(s,'choose',{id:'pay'});
  assert.equal(s.gold,2);
});

test('trading consumes wool and payment consumes exactly four gold',()=>{
  let s=createInitialState();
  s=doAct(s,'choose',{id:'dream_courage'});
  s=doAct(s,'interact',{target:'tomas'});
  s=doAct(s,'interact',{target:'gate_collines'});
  s=doAct(s,'interact',{target:'nessa'});
  assert.equal(s.inventory.laine,0);
  assert.equal(s.gold,8);
  s=doAct(s,'interact',{target:'nessa'});
  assert.equal(s.gold,8);
  s=doAct(s,'choose',{id:'pay'});
  assert.equal(s.gold,4);
  s=doAct(s,'choose',{id:'pay'});
  assert.equal(s.gold,4);
});

test('incorrect puzzles never award artifacts',()=>{
  let s=createInitialState();
  s=doAct(s,'choose',{id:'dream_care'});
  s=doAct(s,'interact',{target:'tomas'});
  s=doAct(s,'interact',{target:'gate_collines'});
  s=doAct(s,'interact',{target:'nessa'});
  s=doAct(s,'choose',{id:'pay'});
  s=doAct(s,'interact',{target:'gate_port'});
  const result=act(s,'solve',{id:'verre',answer:'20'});
  assert.equal(result.event.type,'wrong');
  assert.equal(result.state.flags.prisme,undefined);
  assert.equal(result.state.inventory.prisme,undefined);
});

test('puzzle answers, sequence and mirror directions are deterministic',()=>{
  assert.equal(PUZZLES.verre.answer,'21');
  assert.equal(PUZZLES.vent.answer,'ouest');
  assert.deepEqual(PUZZLES.memoire.sequence,[2,0,3,1]);
  assert.deepEqual(PUZZLES.miroirs.targets,[1,3,2]);
});

test('full adventure can finish in all three distinct endings',()=>{
  const paths=['explore','build','garden'];
  for(const ending of paths){
    let s=completeUntilSanctuary(createInitialState());
    assert.equal(s.zone,'sanctuaire');
    assert.equal(s.unlocked.length,7);
    assert.equal(s.finale,null);
    assert.equal(s.flags.graine,true);
    assert.equal(s.flags.carte,true);
    assert.equal(s.achievements.includes('mercy'),true);
    const final=act(s,'choose',{id:'ending_'+ending});
    s=final.state;
    assert.equal(final.event.type,'ending');
    assert.equal(s.finale,ending);
    assert.equal(getProgress(s),100);
    assert.equal(s.achievements.includes('legend'),true);
    const again=act(s,'choose',{id:'ending_'+(ending==='build'?'garden':'build')}).state;
    assert.equal(again.finale,ending,'completed ending cannot be overwritten');
  }
});

test('all seven secrets can be collected and only one reward each',()=>{
  let s=completeUntilSanctuary(createInitialState());
  const oldGold=s.gold;
  for(const zone of WORLDS){
    s=doAct(s,'travel',{zone:zone.id});
    const obj=zone.objects.find(o=>o.collectible);
    s=doAct(s,'interact',{target:obj.id});
    s=doAct(s,'interact',{target:obj.id});
  }
  assert.equal(secretCount(s),7);
  assert.equal(s.gold,oldGold+7);
  assert.ok(s.achievements.includes('collector'));
});

test('desert exhaustion automatically moves traveller to a recoverable camp',()=>{
  let s=completeUntilSanctuary(createInitialState());
  s=doAct(s,'travel',{zone:'dunes'});
  s.water=0;s.energy=1;
  const r=act(s,'move',{dx:1,dy:0});
  assert.equal(r.state.zone,'dunes');
  assert.equal(r.state.energy,7);
  assert.equal(r.state.water,5);
  assert.deepEqual([r.state.x,r.state.y],[10,9]);
  s=doAct(r.state,'interact',{target:'camp'});
  assert.equal(s.water,8);
  assert.equal(s.energy,10);
});

test('travel is restricted to unlocked scenes',()=>{
  let s=createInitialState();
  s=doAct(s,'travel',{zone:'sanctuaire'});
  assert.equal(s.zone,'collines');
  assert.equal(s.unlocked.length,1);
});

test('normal movement respects map bounds and meets characters on contact',()=>{
  let s=createInitialState();
  for(let i=0;i<24;i++)s=doAct(s,'move',{dx:0,dy:1});
  assert.equal(s.y,12);
  assert.ok(s.steps>0);
  const n=getNearby(s);
  assert.ok(n.length>0);
});

test('save survives JSON roundtrip and rejects corrupted data',()=>{
  const s=completeUntilSanctuary(createInitialState());
  const copy=validateSave(JSON.parse(JSON.stringify(s)));
  assert.ok(copy);
  assert.equal(copy.zone,'sanctuaire');
  assert.equal(copy.inventory.carte,1);
  assert.equal(validateSave({...s,version:999}),null);
  assert.equal(validateSave({...s,x:100}),null);
  assert.equal(validateSave({...s,gold:-10}),null);
  assert.equal(validateSave({...s,inventory:{prisme:-2}}),null);
  assert.equal(validateSave({...s,zone:'introuvable'}),null);
});

test('invalid attempts do not create unauthorized game states',()=>{
  let s=createInitialState();
  s=doAct(s,'solve',{id:'miroirs',answer:[1,3,2]});
  assert.equal(s.flags.carte,undefined);
  s=doAct(s,'choose',{id:'ending_garden'});
  assert.equal(s.finale,null);
  s=doAct(s,'move',{dx:50,dy:0});
  assert.equal(s.x,11);
});

test('every item comes from unique inventory records',()=>{
  const s=completeUntilSanctuary(createInitialState());
  const inventory=getInventory(s).map(x=>x.id);
  assert.deepEqual(inventory.sort(),['boussole','carte','graine','prisme','vent'].sort());
});
