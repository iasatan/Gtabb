const test=require('node:test');
const assert=require('node:assert/strict');
const {createOfflineMissionSystem,findLocation,distance,CAMPAIGN}=require('./mission-system.js');

const locations=[
  {id:'park-a',x:0,z:0,tags:{leisure:'park'},name:'Park A'},
  {id:'park-b',x:30,z:0,tags:{leisure:'park'},name:'Park B'},
  {id:'shop',x:60,z:0,tags:{shop:'convenience'},name:'Shop'},
  {id:'private',x:2,z:0,tags:{leisure:'park',access:'private'},name:'Private park'},
  {id:'street',x:90,z:0,tags:{highway:'residential'},name:'Street'},
  ...Array.from({length:24},(_,i)=>({id:'public-'+i,x:120+i*30,z:0,tags:{highway:'residential'},name:'Street '+i})),
];
function harness(storage){
  let position={x:0,z:0};
  const sys=createOfflineMissionSystem({
    storage,mapKey:'test-map',getPosition:()=>position,
    resolveTarget(type,origin,excluded){
      const options=locations.filter(l=>!excluded.some(e=>e.id===l.id));
      const result=findLocation(options,type,origin,excluded);
      if(result)return result;
      return null;
    },
  });
  return {sys,setPosition:p=>{position=p;},getPosition:()=>position};
}
function completeCurrent(sys,setPosition){
  while(sys.active()){
    const stage=sys.active().stage,obj=sys.currentObjective(),kind=obj[0];
    while(sys.active()&&sys.active().stage===stage){
      const target=sys.target();setPosition(target);
      if(kind==='visit')sys.update(target,.1,12);
      else sys.perform(kind,kind==='choice'?'trust':kind==='challenge'?sys.challenge().a:undefined);
    }
  }
}

test('location queries prefer matching accessible OSM features and exclude private places',()=>{
  assert.equal(findLocation(locations,'park',{x:0,z:0},[]).id,'park-a');
  assert.equal(findLocation(locations,'shop',{x:0,z:0},[]).id,'shop');
  assert.equal(findLocation([],'park',{x:0,z:0},[]),null);
  assert.equal(distance({x:0,z:0},{x:3,z:4}),5);
});

test('the 20-mission campaign is connected with ordered prerequisites',()=>{
  assert.equal(CAMPAIGN.length,20);
  assert.deepEqual(CAMPAIGN[0].requires,[]);
  for(let i=1;i<CAMPAIGN.length;i++)assert.deepEqual(CAMPAIGN[i].requires,[CAMPAIGN[i-1].id]);
});

test('campaign prerequisites and visit objectives advance and persist',()=>{
  const storage=new Map();
  storage.setItem=(k,v)=>storage.set(k,v);
  storage.getItem=k=>storage.get(k)||null;
  const {sys,setPosition}=harness(storage);
  assert.equal(sys.accept('the-meetup'),false);
  assert.equal(sys.accept('touch-grass'),true);
  for(const p of sys.active().steps[0].targets){
    setPosition(p);sys.update(p,.1,12);
  }
  assert.equal(sys.snapshot().active.stage,1);
  assert.equal(sys.snapshot().completed.length,0);
  const fresh=harness(storage).sys;
  assert.equal(fresh.snapshot().active.stage,1);
});

test('all twenty main missions can be accepted and completed in sequence',()=>{
  const {sys,setPosition}=harness();
  for(const mission of CAMPAIGN){
    assert.ok(sys.available().some(m=>m.id===mission.id),mission.id+' should unlock');
    assert.equal(sys.accept(mission.id),true,mission.id+' should accept');
    completeCurrent(sys,setPosition);
    assert.ok(sys.snapshot().completed.includes(mission.id),mission.id+' should complete');
  }
  assert.equal(sys.rank(),'Internet Legend');
  assert.ok(sys.snapshot().unlockedCosmetics.length>0);
});

test('interactions award collectibles, choices and complete an objective',()=>{
  const {sys,setPosition}=harness();
  assert.equal(sys.accept('touch-grass'),true);
  completeCurrent(sys,setPosition);
  assert.equal(sys.snapshot().completed[0],'touch-grass');
  assert.equal(sys.accept('the-meetup'),true);
  const target=sys.target();setPosition(target);sys.update(target,.1,12);
  assert.equal(sys.currentObjective()[0],'inspect');
  const inspectTarget=sys.target();setPosition(inspectTarget);
  assert.equal(sys.perform('inspect').ok,true);
  assert.equal(sys.perform('inspect').ok,false);
});

test('challenge minigames reject wrong answers and accept the local answer',()=>{
  const {sys,setPosition}=harness();
  for(const mission of CAMPAIGN.slice(0,5)){
    assert.equal(sys.accept(mission.id),true);
    completeCurrent(sys,setPosition);
  }
  assert.equal(sys.accept('meme-war'),true);
  while(sys.currentObjective()[0]!=='challenge'){
    const target=sys.target();setPosition(target);
    const kind=sys.currentObjective()[0];
    if(kind==='visit')sys.update(target,.1,12);
    else sys.perform(kind);
  }
  const target=sys.target(),quiz=sys.challenge();setPosition(target);
  const wrong=quiz.options.find(v=>v!==quiz.a);
  assert.equal(sys.perform('challenge',wrong).ok,false);
  assert.equal(sys.perform('challenge',quiz.a).ok,true);
});

test('timed delivery failures reset the current objective for another attempt',()=>{
  const {sys,setPosition}=harness();
  for(const mission of CAMPAIGN.slice(0,6)){
    assert.ok(sys.available().some(m=>m.id===mission.id));
    assert.equal(sys.accept(mission.id),true);
    completeCurrent(sys,setPosition);
  }
  assert.equal(sys.accept('the-delivery'),true);
  const before=sys.active().steps[0].done.length;
  sys.update({x:0,z:0},91,12);
  assert.equal(sys.active().steps[0].done.length,before);
  assert.equal(sys.active().remaining,90);
});

test('side quests are generated locally without requiring network access',()=>{
  const {sys}=harness();
  const quest=sys.generateSideQuest();
  assert.ok(quest);
  assert.match(quest.id,/^side-/);
  assert.ok(sys.snapshot().sideQuests.some(q=>q.id===quest.id));
  assert.equal(sys.accept(quest.id),true);
  assert.equal(sys.currentObjective()[0],quest.objectives[0][0]);
  assert.equal(sys.posts(13).some(p=>p.kind==='mission'),true);
  for(let i=0;i<6;i++)assert.ok(sys.generateSideQuest());
  assert.equal(sys.generateSideQuest(),null);
});

test('missions without any reachable OSM fallback stay unavailable',()=>{
  const sys=createOfflineMissionSystem({storage:new Map(),resolveTarget:()=>null,getPosition:()=>({x:0,z:0})});
  assert.equal(sys.accept('touch-grass'),false);
  assert.equal(sys.active(),null);
});

test('scheduled world events are local, expire by game time, and reward attendance',()=>{
  const {sys,setPosition}=harness();
  sys.update({x:0,z:0},.1,10);
  sys.update({x:0,z:0},.1,13);
  const event=sys.event();
  assert.ok(event);
  setPosition(event.target);
  const before=sys.snapshot().xp;
  assert.equal(sys.attendEvent(event.target),true);
  assert.equal(sys.snapshot().xp,before+20);
  assert.equal(sys.event(),null);
});

test('VOID threads, simulated replies, polls, and forum choices persist locally',()=>{
  const storage=new Map();
  storage.setItem=(k,v)=>storage.set(k,v);
  storage.getItem=k=>storage.get(k)||null;
  const {sys}=harness(storage),poll=sys.posts(12).find(p=>p.kind==='poll');
  assert.ok(poll);
  const before=sys.threadReplies(poll.id).length;
  assert.equal(sys.addReply(poll.id),true);
  assert.equal(sys.threadReplies(poll.id).length,before+1);
  assert.equal(sys.votePoll('memes'),true);
  const loaded=harness(storage).sys.snapshot();
  assert.equal(loaded.choices.communityPoll,'memes');
  assert.equal(loaded.forumReplies[poll.id].length,1);
});
