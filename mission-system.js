(function(root){
  'use strict';

  const CAMPAIGN=[
    {id:'touch-grass',title:'Touch Grass',chapter:1,category:'Felfedezés',npc:'anon',desc:'A fórum szerint ideje kilépni a való világba.',requires:[],xp:40,rep:8,objectives:[['visit','public',3,'Látogass meg három parkot vagy közteret'],['photo','public',3,'Készíts három virtuális fotót'],['visit','start',1,'Térj vissza az indulási helyre']]},
    {id:'the-meetup',title:'The Meetup',chapter:1,category:'Nyomozás',npc:'basement',desc:'A meetup szervezője nem jelent meg. Derítsd ki, miért.',requires:['touch-grass'],xp:50,rep:10,objectives:[['visit','public',1,'Találd meg a találkozóhelyet'],['inspect','public',3,'Vizsgálj meg három közeli pontot'],['collect','public',1,'Találd meg az elrejtett üzenetet']]},
    {id:'doritos-dew',title:'Doritos and Mountain Dew',chapter:1,category:'Kézbesítés',npc:'gamer',desc:'Egy helyi gamer készletei kifogytak.',requires:['the-meetup'],xp:45,rep:8,objectives:[['visit','shop',1,'Keress fel egy boltot'],['collect','shop',3,'Gyűjts össze három virtuális kelléket'],['deliver','public',1,'Add át a csomagot az NPC-nek']]},
    {id:'rare-pepe',title:'The Rare Pepe',chapter:1,category:'Gyűjtögetés',npc:'meme',desc:'Egy ritka mém állítólag valahol a városban rejtőzik.',requires:['doritos-dew'],xp:60,rep:12,objectives:[['inspect','public',5,'Vizsgálj meg öt lehetséges helyet'],['collect','public',1,'Találd meg a ritka mémgyűjteményt']]},
    {id:'anon',title:'Anon',chapter:1,category:'NPC-beszélgetés',npc:'anon',desc:'Egy névtelen felhasználó azt állítja, hogy mindent tud a VOID-ról.',requires:['rare-pepe'],xp:50,rep:12,objectives:[['talk','public',1,'Találkozz Anonnal egy közterületen'],['inspect','public',2,'Kövesd a nyomait'],['choice','public',1,'Döntsd el, megbízol-e benne']]},
    {id:'meme-war',title:'Meme War',chapter:2,category:'Közösségi verseny',npc:'meme',desc:'Két kitalált fórumközösség mémversenyt rendez. A plakátok kizárólag a játékban jelennek meg.',requires:['anon'],xp:70,rep:14,objectives:[['post','public',3,'Helyezz ki három virtuális mémplakátot'],['talk','public',3,'Gyűjts szavazatokat az NPC-ktől'],['challenge','public',1,'Teljesítsd a mémversenyt']]},
    {id:'the-delivery',title:'The Delivery',chapter:2,category:'Időre menő kézbesítés',npc:'ironic',desc:'Egy titokzatos csomagot kell eljuttatnod a városon át.',requires:['meme-war'],xp:75,rep:15,objectives:[['collect','public',1,'Vedd fel a csomagot',90],['deliver','public',1,'Kézbesítsd a határidő előtt',90]]},
    {id:'copypasta',title:'Copypasta',chapter:2,category:'Nyomozás és rejtvény',npc:'philosopher',desc:'Egy abszurd történet töredékei bukkantak fel a városban.',requires:['the-delivery'],xp:70,rep:14,objectives:[['collect','public',5,'Gyűjtsd össze a történet öt töredékét'],['challenge','public',1,'Rakd össze az eredeti történetet']]},
    {id:'get',title:'GET',chapter:2,category:'Időre menő kihívás',npc:'shitposter',desc:'A legendás szám megszerzéséhez városi kihívást kell teljesíteni.',requires:['copypasta'],xp:80,rep:18,objectives:[['visit','public',3,'Érj el három kijelölt helyet'],['challenge','public',1,'Érd el a célpontszámot']]},
    {id:'fake-expert',title:'The Fake Expert',chapter:2,category:'Nyomozás',npc:'debunker',desc:'Egy önjelölt szakértő titkos létesítményről beszél.',requires:['get'],xp:70,rep:16,objectives:[['talk','public',1,'Kérdezd ki a szakértőt'],['inspect','public',3,'Vizsgáld meg az állításait'],['choice','public',1,'Döntsd el, igazat mondott-e']]},
    {id:'schizoposting',title:'Schizoposting',chapter:3,category:'Felfedezés és rejtvény',npc:'conspiracy',desc:'Valaki szerint a város helyszínei titkos üzenetet alkotnak.',requires:['fake-expert'],xp:85,rep:18,objectives:[['visit','public',4,'Látogasd meg a megjelölt helyeket'],['photo','public',3,'Fényképezz le három nyomot'],['challenge','public',1,'Fejtsd meg az üzenetet']]},
    {id:'the-larp',title:'The LARP',chapter:3,category:'Gyűjtés és minijáték',npc:'awkward',desc:'Egy szerepjátékos csapat játékbeli ügynökküldetést szervez.',requires:['schizoposting'],xp:90,rep:18,objectives:[['collect','public',3,'Gyűjts össze három kelléket'],['visit','public',1,'Találd meg a találkozóhelyet'],['challenge','public',1,'Teljesítsd az akadálypályát']]},
    {id:'based-department',title:'Based Department',chapter:3,category:'Ügyességi próba',npc:'local-legend',desc:'Bizonyítsd be, hogy megvannak a városi túlélőkészségeid.',requires:['the-larp'],xp:90,rep:20,objectives:[['collect','public',1,'Gyűjts felszerelést'],['challenge','public',3,'Teljesíts három ügyességi próbát']]},
    {id:'lan-party',title:'The LAN Party',chapter:3,category:'Gyűjtés és kézbesítés',npc:'gamer',desc:'A helyi játékosközösség LAN-partira készül.',requires:['based-department'],xp:90,rep:20,objectives:[['collect','shop',3,'Gyűjts össze három számítógép-alkatrészt'],['deliver','community',1,'Szállítsd le a felszerelést'],['challenge','community',1,'Teljesítsd a versenyjátékot']]},
    {id:'the-archive',title:'The Archive',chapter:3,category:'Nyomozás és rejtvény',npc:'debunker',desc:'Egy régi VOID-archívum darabjai szétszóródtak a városban.',requires:['lan-party'],xp:100,rep:22,objectives:[['collect','public',5,'Találd meg az öt adatdarabot'],['challenge','public',2,'Fejtsd meg a logikai rejtvényeket']]},
    {id:'operation-grass',title:'Operation Grass',chapter:4,category:'Közösségi esemény',npc:'local-legend',desc:'A közösség egy teljes napra offline marad.',requires:['the-archive'],xp:100,rep:22,objectives:[['talk','public',3,'Toborozz három résztvevőt'],['visit','park',1,'Szervezd meg a közösségi eseményt'],['challenge','park',1,'Teljesítsd a csapatpróbát']]},
    {id:'the-great-escape',title:'The Great Escape',chapter:4,category:'Üldözés és visszaszerzés',npc:'ironic',desc:'Egy rivális kitalált közösség elvitte a VOID-archívumot.',requires:['operation-grass'],xp:110,rep:24,objectives:[['visit','public',1,'Találd meg a találkozóhelyet'],['collect','public',1,'Szerezd vissza a virtuális adatcsomagot'],['visit','public',2,'Juss el a biztonságos helyre']]},
    {id:'anonymous-war',title:'The Anonymous War',chapter:4,category:'Frakciófejlődés',npc:'shitposter',desc:'Két kitalált fórumfrakció verseng a befolyásért.',requires:['the-great-escape'],xp:120,rep:26,objectives:[['talk','public',3,'Teljesíts három frakciómegbízást'],['challenge','public',1,'Nyerj a területfoglaló minijátékban'],['choice','public',1,'Válassz frakciót']]},
    {id:'the-last-thread',title:'The Last Thread',chapter:4,category:'Főtörténeti nyomozás',npc:'conspiracy',desc:'Az utolsó aktív thread a korábbi küldetések nyomait rejti.',requires:['anonymous-war'],xp:140,rep:30,objectives:[['collect','public',4,'Gyűjts bizonyítékot a korábbi fejezetekből'],['challenge','public',1,'Fejtsd meg a végső rejtvényt'],['talk','public',1,'Ismerd meg a VOID alapítójának történetét']]},
    {id:'logged-out',title:'You Have Been Logged Out',chapter:4,category:'Kampányfinálé',npc:'anon',desc:'Térj vissza a kezdetekhez, és dönts a kitalált VOID-identitásodról.',requires:['the-last-thread'],xp:200,rep:40,objectives:[['visit','start',1,'Térj vissza az első küldetés helyszínére'],['challenge','public',1,'Teljesítsd a végső városi kihívást'],['choice','public',1,'Töröld vagy őrizd meg a VOID-identitásodat']]},
  ];

  const NPC={
    anon:{name:'anon',personality:'A névtelen',routine:[0,24],lines:['>be me','>végre valaki kijött a házból','nem mondom, hogy igazam volt. de igazam volt.']},
    basement:{name:'Basement Dweller',personality:'A pincelakó',routine:[16,24],lines:['A meetup a térképen volt. Én is a térképen voltam. Mégsem találtuk meg egymást.','A koordináták pontosak voltak. A valóság volt pontatlan.']},
    gamer:{name:'LagWizard',personality:'A hardcore gamer',routine:[12,23],lines:['Csak egy gyors kör. Már három órája.','A LAN-on nincs lag. Legfeljebb a társas kapcsolatokban.']},
    meme:{name:'Meme Archaeologist',personality:'A helyi mémguru',routine:[10,20],lines:['Ez a mém olyan régi, hogy már újra ironikus.','A szavazatod érvényes. A véleményed vitatható.']},
    ironic:{name:'DefinitelyNotAnon',personality:'Az ironikus shitposter',routine:[11,23],lines:['A csomagban semmi gyanús nincs. Ezért ne kérdezd, mi van benne.','>be me','>véletlenül megoldom a problémát']},
    philosopher:{name:'Jobless Socrates',personality:'A munkanélküli filozófus',routine:[8,22],lines:['Ha egy copypastát senki nem másolja, létezik-e egyáltalán?','A város nagy. A buszmegállóban mégis ugyanazok az emberek állnak.']},
    shitposter:{name:'数字anon',personality:'A számvadász',routine:[0,24],lines:['A GET nem szerencse. Hanem statisztika, amit nem értünk.','A frakciók közti különbség főleg a profilkép.']},
    debunker:{name:'FactGoblin',personality:'A konteóromboló',routine:[9,19],lines:['Megnéztem az állításait. A titkos létesítmény egy raktár.','A forrásod: „trust me bro”. Az enyém: a térkép.']},
    conspiracy:{name:'TinFoilLocal',personality:'A konteóhívő',routine:[18,24],lines:['A három utca neve együtt egy üzenet. Vagy nem. De együtt van.','A térkép nem hazudik. Maximum az, aki olvassa.']},
    awkward:{name:'SideQuestNPC',personality:'A szociálisan ügyetlen rajongó',routine:[10,18],lines:['Ez most a küldetés része, vagy csak mindketten itt állunk?','A kellékek műanyagok. A lelkesedésem sajnos valódi.']},
    'local-legend':{name:'Local Legend',personality:'A helyi legenda',routine:[7,21],lines:['A város gyalog a legérdekesebb. Autóval csak gyorsabb.','A közösség nem a thread. Hanem akik visszajönnek.']},
  };
  const SIDE_TEMPLATES=[
    {title:'Ismeretlen park',category:'Felfedezés',objectives:[['visit','park',2,'Fedezz fel két közeli parkot']]},
    {title:'Elveszett csomag',category:'Kézbesítés',objectives:[['collect','public',1,'Vedd fel az elveszett tárgyat',90],['deliver','public',1,'Add át a megtalálónak',90]]},
    {title:'Mémvadászat',category:'Gyűjtögetés',objectives:[['inspect','public',3,'Vizsgálj meg három lehetséges helyet'],['collect','public',1,'Gyűjts be egy rejtett mémet']]},
    {title:'Utcai fotós',category:'Minijáték',objectives:[['photo','public',3,'Készíts három virtuális fotót különböző helyeken']]},
    {title:'VOID-vita',category:'Internetkultúra',objectives:[['talk','public',2,'Beszélgess két helyi NPC-vel'],['choice','public',1,'Válassz érvet a vitában']]},
    {title:'Elveszett tárgy',category:'NPC-tevékenység',objectives:[['talk','public',1,'Keresd meg a segítséget kérő NPC-t'],['collect','public',1,'Találd meg az elveszett tárgyat'],['deliver','public',1,'Juttasd vissza a tulajdonosnak']]},
    {title:'Útvonalpróba',category:'Navigációs minijáték',objectives:[['visit','public',3,'Érj el három ellenőrzőpontot',120],['challenge','public',1,'Oldd meg az útvonalpróbát']]},
  ];
  const QUIZZES={
    'meme-war':[{q:'Mi történik a mémplakátokkal ebben a versenyben?',a:'Csak virtuálisan jelennek meg',options:['Csak virtuálisan jelennek meg','Kikerülnek a valódi utcára','A város falaira festjük őket'] }],
    copypasta:[{q:'Mi a copypasta?',a:'Sokszor továbbmásolt szöveg',options:['Sokszor továbbmásolt szöveg','Egy térképtípus','Egy járműalkatrész']}],
    get:[{q:'Mi a GET célja a VOID-játékban?',a:'Elérni a kijelölt célpontszámot',options:['Elérni a kijelölt célpontszámot','Megtalálni egy valódi felhasználót','Átlépni a térkép szélét']}],
    schizo:[{q:'Hogyan fejted meg a városi üzenetet?',a:'A helyszíni nyomok sorrendjével',options:['A helyszíni nyomok sorrendjével','A térkép bezárásával','Az összes utcán dudálva']}],
    'the-larp':[{q:'Mi a szerepjátékos próba szabálya?',a:'Csak a játékbeli kellékeket használd',options:['Csak a játékbeli kellékeket használd','Valódi helyekre rejtünk tárgyakat','Rivalizáló NPC-ket bántunk']}],
    'based-department':[
      {q:'Melyik a biztonságos városi navigáció?',a:'Kövesd a járható útvonalat',options:['Kövesd a járható útvonalat','Vágj át az épületeken','Hagyd figyelmen kívül a térképet']},
      {q:'Mit tegyél, ha zsákutcába érsz?',a:'Fordulj vissza és válassz másik utat',options:['Fordulj vissza és válassz másik utat','Menj át a falon','Töröld a mentést']},
      {q:'Mi a legjobb felszerelés egy városi sétához?',a:'Térkép és jó megfigyelés',options:['Térkép és jó megfigyelés','Valódi fegyver','Semmilyen terv']},
    ],
    'lan-party':[{q:'A LAN-parti versenyben mi számít?',a:'A helyi kihívás teljesítése',options:['A helyi kihívás teljesítése','Online fiók létrehozása','Valódi alkatrész vásárlása']}],
    'the-archive':[
      {q:'Mire utal az archívum első időbélyege?',a:'A bejegyzések sorrendjére',options:['A bejegyzések sorrendjére','A játékos címére','A napszak beállítására']},
      {q:'Melyik adatdarab következik a történetben?',a:'A korábban megtalált nyomhoz illő',options:['A korábban megtalált nyomhoz illő','A legmesszebb lévő','A legújabb autó']},
    ],
    'operation-grass':[{q:'Mitől lesz offline a közösségi nap?',a:'A résztvevők együtt vannak a játékban',options:['A résztvevők együtt vannak a játékban','Mindenki törli az internetet','A fórumot valódi helyszínre visszük']}],
    'anonymous-war':[{q:'Hogyan szerezhetsz frakció-befolyást?',a:'Játékbeli feladatok teljesítésével',options:['Játékbeli feladatok teljesítésével','Valódi terület elfoglalásával','Más játékosok zaklatásával']}],
    'the-last-thread':[{q:'Miből áll össze a VOID-alapító története?',a:'A korábbi küldetések bizonyítékaiból',options:['A korábbi küldetések bizonyítékaiból','Egy online keresésből','A városháza archívumából']}],
    'logged-out':[{q:'Mi a végső városi kihívás célja?',a:'Visszajutni a közösséghez',options:['Visszajutni a közösséghez','Elhagyni a térképet','Megnyerni egy valódi versenyt']}],
  };
  const LOCATION_TAGS={
    park:t=>t.leisure==='park'||t.leisure==='playground'||t.leisure==='garden'||t.landuse==='grass'||t.leisure==='pitch',
    shop:t=>!!t.shop||t.amenity==='marketplace',
    cafe:t=>t.amenity==='cafe'||t.amenity==='restaurant'||t.amenity==='fast_food',
    community:t=>t.amenity==='community_centre'||t.amenity==='library'||t.amenity==='public_building',
    viewpoint:t=>t.tourism==='viewpoint',
    parking:t=>t.amenity==='parking',
    industrial:t=>t.building==='industrial'||t.landuse==='industrial',
    station:t=>t.railway==='station'||t.amenity==='bus_station',
    public:()=>true,
    start:()=>true,
  };

  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function locationScore(loc,type,origin,excluded,reachable){
    if(!loc||!Number.isFinite(loc.x)||!Number.isFinite(loc.z)||loc.accessible===false||loc.tags&&['no','private'].includes(loc.tags.access))return -Infinity;
    if(excluded&&excluded.some(p=>distance(loc,p)<8))return -Infinity;
    if(reachable&&!reachable(loc))return -Infinity;
    const matcher=LOCATION_TAGS[type]||LOCATION_TAGS.public;
    const tagged=matcher(loc.tags||{});
    const d=origin?distance(loc,origin):0;
    return (tagged?120:35)-d*.08+(loc.entrance?15:0)+(loc.name?2:0)-(loc.indoor?40:0);
  }
  function findLocation(locations,type,origin,excluded,reachable){
    let best=null,score=-Infinity;
    for(const loc of locations||[]){const s=locationScore(loc,type,origin,excluded,reachable);if(s>score){best=loc;score=s;}}
    return best?Object.assign({},best):null;
  }
  function createLocationIndex(locations){
    const source=(locations||[]).slice(),cache=new Map();
    return {all:()=>source.slice(),find(type,origin,excluded,reachable){
      const key=[type,origin&&Math.round(origin.x/50),origin&&Math.round(origin.z/50)].join(':');
      if(!excluded?.length&&!reachable&&cache.has(key))return Object.assign({},cache.get(key));
      const result=findLocation(source,type,origin,excluded,reachable);
      if(result&&!excluded?.length&&!reachable)cache.set(key,result);
      return result;
    }};
  }
  const clone=v=>JSON.parse(JSON.stringify(v));
  const initialState=()=>({version:1,completed:[],active:null,sideQuests:[],nextSide:1,xp:0,reputation:0,relationships:{},factions:{},inventory:[],collectibles:[],achievements:[],unlockedCosmetics:[],choices:{},forumReplies:{},rng:0x3a71c5d9,event:null,eventClock:0,lastHour:null,forumReads:0});
  function createOfflineMissionSystem(options){
    options=options||{};
    let storage=options.storage||null,storageErrorShown=false;
    if(!storage)try{storage=root.localStorage||null;}catch(error){if(options.onError)options.onError('A böngésző nem engedélyezi a helyi mentést: '+error.message);storageErrorShown=true;}
    const key='gtabb-offline-world-v1:'+String(options.mapKey||'default');
    let state=initialState();
    const save=()=>{
      if(!storage){if(!storageErrorShown&&options.onError)options.onError('A böngésző nem engedélyezi a helyi mentést.');storageErrorShown=true;return false;}
      try{storage.setItem(key,JSON.stringify(state));return true;}
      catch(error){if(options.onError)options.onError('A játékállást nem sikerült menteni: '+error.message);return false;}
    };
    const load=()=>{
      if(!storage)return;
      try{const raw=storage.getItem(key);if(!raw)return;const value=JSON.parse(raw);
        if(value&&value.version===1){
          const defaults=initialState();state=Object.assign(defaults,value);
          ['completed','sideQuests','inventory','collectibles','achievements','unlockedCosmetics'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=defaults[k];});
          ['relationships','factions','choices','forumReplies'].forEach(k=>{if(!state[k]||typeof state[k]!=='object'||Array.isArray(state[k]))state[k]=defaults[k];});
          if(!state.active||typeof state.active.id!=='string'||!Number.isInteger(state.active.stage)||!Array.isArray(state.active.steps))state.active=null;
        }
      }catch(error){if(options.onError)options.onError('A mentést nem sikerült beolvasni: '+error.message);}
    };
    load();
    const def=id=>CAMPAIGN.find(m=>m.id===id)||state.sideQuests.find(m=>m.id===id);
    if(state.active){
      const m=def(state.active.id);
      if(!m||state.active.stage<0||state.active.stage>=m.objectives.length||state.active.steps.length!==m.objectives.length||
        state.active.steps.some(s=>!s||!Array.isArray(s.targets)||!Array.isArray(s.done)))state.active=null;
      else if(!Number.isFinite(state.active.remaining))state.active.remaining=m.objectives[state.active.stage][4]||0;
    }
    const minReputation=m=>m.chapter===2?35:m.chapter===3?80:m.chapter===4?130:0;
    const available=()=>CAMPAIGN.filter(m=>!state.completed.includes(m.id)&&m.requires.every(id=>state.completed.includes(id))&&state.reputation>=minReputation(m));
    const currentObjective=()=>state.active&&def(state.active.id)?.objectives[state.active.stage]||null;
    const saveTargets=(mission,origin)=>{
      const used=[];return mission.objectives.map(o=>{
        const [kind,type,count]=o,targets=[];
        for(let i=0;i<count;i++){
          let loc=options.resolveTarget?options.resolveTarget(type,origin,used):null;
          if(!loc&&used.length)loc=options.resolveTarget?options.resolveTarget('public',origin,used):null;
          if(loc){targets.push(loc);used.push(loc);origin=loc;}
        }
        return {kind,type,targets,done:[]};
      });
    };
    function accept(id){
      const m=def(id);if(!m||state.active)return false;
      if(CAMPAIGN.includes(m)&&(!m.requires.every(x=>state.completed.includes(x))||state.reputation<minReputation(m)))return false;
      if(state.completed.includes(id))return false;
      state.active={id,stage:0,steps:saveTargets(m,options.getPosition?options.getPosition():null),startedAt:0,remaining:m.objectives[0][4]||0};
      if(state.active.steps.some((s,i)=>s.targets.length<Math.max(1,m.objectives[i][2]))) {state.active=null;return false;}
      if(options.onChange)options.onChange('accepted',m);
      save();return true;
    }
    function completeIfReady(){
      const m=state.active&&def(state.active.id);if(!m)return false;
      const step=state.active.steps[state.active.stage];
      if(!step||step.done.length<step.targets.length)return false;
      state.active.stage++;
      if(state.active.stage<m.objectives.length){state.active.remaining=m.objectives[state.active.stage][4]||0;save();return false;}
      state.completed.push(m.id);state.xp+=m.xp||0;state.reputation+=m.rep||0;
      if(!state.achievements.includes(m.id))state.achievements.push(m.id);
      if(m.side)state.sideQuests=state.sideQuests.filter(q=>q.id!==m.id);
      unlockRewards();
      if(m.id==='logged-out'&&state.choices.identity==='preserve')state.reputation+=5;
      state.active=null;
      if(options.onChange)options.onChange('completed',m);
      save();return true;
    }
    function mark(index){
      const s=state.active&&state.active.steps[state.active.stage];if(!s||s.done.includes(index)||!s.targets[index])return false;
      s.done.push(index);completeIfReady();save();return true;
    }
    function unlockRewards(){
      const rewards=[[20,'anon-cap'],[55,'meme-sticker'],[100,'local-legend-jacket'],[160,'void-profile-frame']];
      for(const [threshold,id] of rewards)if(state.reputation>=threshold&&!state.unlockedCosmetics.includes(id))state.unlockedCosmetics.push(id);
    }
    function update(position,dt,hour){
      if(state.active){
        const step=state.active.steps[state.active.stage],obj=currentObjective();
        if(state.active.remaining>0){
          state.active.remaining-=Math.max(0,dt||0);
          if(state.active.remaining<=0){step.done=[];state.active.remaining=obj[4]||0;if(options.onChange)options.onChange('failed',def(state.active.id));save();}
        }
        if(step&&obj&&obj[0]==='visit')step.targets.forEach((p,i)=>{if(!step.done.includes(i)&&distance(position,p)<(p.radius||9))mark(i);});
      }
      let hourDelta=0;
      if(Number.isFinite(hour)&&state.lastHour!==null)hourDelta=(hour-state.lastHour+24)%24;
      if(Number.isFinite(hour))state.eventClock+=hourDelta;
      let spawnedEvent=false;
      if(!state.event&&state.eventClock>2){
        const p=options.resolveTarget&&options.resolveTarget('park',position,[]);
        if(p){state.event={id:'event-'+Math.floor(state.eventClock*100),title:['Pop-up LAN party','Fotópályázat','Mémgyűlés','Kézbesítési roham'][Math.floor(random()*4)],target:p,remaining:.75};state.eventClock=0;spawnedEvent=true;if(options.onChange)options.onChange('event',state.event);save();}
      }
      if(state.event&&Number.isFinite(hour)&&!spawnedEvent){
        state.event.remaining-=hourDelta;
        if(state.event.remaining<=0){state.event=null;save();}
      }
      if(Number.isFinite(hour))state.lastHour=hour;
    }
    function perform(action,choice){
      const m=state.active&&def(state.active.id),obj=currentObjective(),step=state.active&&state.active.steps[state.active.stage];
      if(!m||!obj||!step)return {ok:false,reason:'Nincs aktív feladat.'};
      const [kind,type,count]=obj,expected=kind==='photo'?'photo':kind==='collect'?'collect':kind==='choice'?'choice':kind==='visit'?'visit':kind;
      if(action!==expected)return {ok:false,reason:'Most nem ez a teendő.'};
      if(kind==='challenge'&&(!challengeQuestion()||choice!==challengeQuestion().a))return {ok:false,reason:'Nem sikerült a próba. Nézd át a nyomokat, és próbáld újra.'};
      const position=options.getPosition?options.getPosition():null;
      const index=step.targets.findIndex((p,i)=>!step.done.includes(i)&&(!position||distance(position,p)<(p.radius||12)));
      if(index<0)return {ok:false,reason:'Menj közelebb a kijelölt helyhez.'};
      if(kind==='choice'){
        const value=choice||'trust';state.choices[m.id]=value;
        if(m.id==='logged-out')state.choices.identity=value;
        if(m.id==='anonymous-war')state.factions[value]=(state.factions[value]||0)+1;
        if(m.id==='anon')state.relationships.anon=(state.relationships.anon||0)+(value==='trust'?1:-1);
      }
      if(kind==='collect'){
        const category=m.id==='rare-pepe'?'rare-meme':m.id==='logged-out'?'digital-archive':'forum-artifact';
        const item={id:m.id+'-'+state.active.stage+'-'+index,name:category==='rare-meme'?'Ritka mém':'VOID-adatdarab',rarity:index===0?'ritka':'közönséges',category};
        if(!state.collectibles.some(x=>x.id===item.id))state.collectibles.push(item);
        state.inventory.push(item.id);
      }
      if(kind==='photo'){
        const id='photo-'+m.id+'-'+index;if(!state.collectibles.some(x=>x.id===id))state.collectibles.push({id,name:'Virtuális fotó',rarity:'közönséges',category:'photo'});
        state.reputation+=1;
        unlockRewards();
      }
      if(kind==='talk')state.relationships[m.npc]=(state.relationships[m.npc]||0)+1;
      if(kind==='challenge'&&m.id==='get'&&!state.achievements.includes('legendary-get'))state.achievements.push('legendary-get');
      mark(index);return {ok:true,kind,mission:m,objective:obj,complete:!state.active};
    }
    function attendEvent(position){
      const event=state.event;if(!event||distance(position,event.target)>15)return false;
      state.event=null;state.xp+=20;state.reputation+=5;
      unlockRewards();
      if(!state.achievements.includes('community-event'))state.achievements.push('community-event');
      if(options.onChange)options.onChange('event-completed',event);
      save();return true;
    }
    function challengeQuestion(){
      const m=state.active&&def(state.active.id),obj=currentObjective();if(!m||!obj||obj[0]!=='challenge')return null;
      const list=QUIZZES[m.id]||[{q:'Melyik megoldás marad a játék világán belül?',a:'A virtuális, biztonságos megoldás',options:['A virtuális, biztonságos megoldás','Valódi utcai beavatkozás','Online szolgáltatás használata']}];
      return clone(list[Math.min(state.active.steps[state.active.stage].done.length,list.length-1)]);
    }
    function generateSideQuest(){
      const active=state.active&&def(state.active.id),used=state.sideQuests.map(q=>q.template).concat(active&&active.template||[]);
      const choices=SIDE_TEMPLATES.filter(t=>!used.includes(t.title));if(!choices.length)return null;
      const template=choices[Math.floor(random()*choices.length)];
      const id='side-'+state.nextSide++,obj=template.objectives.map(o=>o.slice());
      const quest={id,title:template.title,template:template.title,category:template.category,desc:'Egy helyi VOID-felhasználó új feladatot tett közzé.',requires:[],xp:25,rep:5,npc:'local-legend',objectives:obj,side:true};
      const targets=saveTargets(quest,options.getPosition?options.getPosition():null);
      if(targets.some((t,i)=>t.targets.length<obj[i][2]))return null;
      state.sideQuests.push(quest);save();return clone(quest);
    }
    function random(){state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;return state.rng/4294967296;}
    function posts(hour){
      state.forumReads++;
      const done=state.completed.length;
      const out=[
        {id:'thread-anon',title:'kint voltam a városban',author:'anon',text:done?'>be me\n>completed '+done+' campaign missions':'>be me\n>post a quest\n>wait for someone to touch grass',kind:'greentext'},
        {id:'thread-poll',title:'Mai városi mémverseny',author:'Meme Archaeologist',text:'A legjobb poszt az, amit senki nem ért.',kind:'poll'},
        {id:'thread-expert',title:'A titkos létesítmény',author:'FactGoblin',text:'A „titkos föld alatti bázis” továbbra is egy raktár. Szívesen.',kind:'reply'},
      ];
      if(state.active){const m=def(state.active.id);out.unshift({id:'thread-mission-'+m.id,title:m.title,author:NPC[m.npc]?.name||'anon',text:'Új feladat: '+m.title+' — '+m.desc,kind:'mission'});}
      if(state.sideQuests.length)out.push({id:'thread-side',title:'Nyitott mellékküldetések',author:'Local Legend',text:state.sideQuests.map(q=>q.title).join(', '),kind:'mission'});
      if(state.reputation>=80)out.push({id:'thread-faction',title:'Frakcióbeszélgetés',author:'VOID system',text:'Frakcióállapot: '+Object.keys(state.factions).join(', '),kind:'faction'});
      if(state.event)out.push({id:'thread-event',title:'Mai esemény',author:'VOID system',text:state.event.title+' · '+state.event.target.name,kind:'event'});
      state.completed.slice(-3).forEach(id=>{const m=CAMPAIGN.find(q=>q.id===id);if(m)out.push({id:'archive-'+id,title:'Archívum: '+m.title,author:'VOID archive',text:'Lezárt kampánythread · '+m.desc,kind:'archive'});});
      out.push({id:'thread-status',title:'Helyi státusz',author:'VOID system',text:'Helyi idő: '+String(Math.floor(hour||0)).padStart(2,'0')+':00 · Reputation: '+state.reputation+' · Rang: '+rank(),kind:'status'});
      return out;
    }
    function threadReplies(id){
      const base=[{author:'anon',text:'>itt voltam',kind:'reply'},{author:'FactGoblin',text:'Forrás: a térkép és a józan ész.',kind:'reply'}];
      return base.concat(state.forumReplies[id]||[]);
    }
    function addReply(id){
      const replies=state.forumReplies[id]||(state.forumReplies[id]=[]);
      if(replies.length>=12)return false;
      const names=Object.values(NPC),npc=names[Math.floor(random()*names.length)];
      const lines=['>be me','Ez most komoly vagy ironikus?','A térkép alapján ez tényleg közel van.','Mentve a helyi archívumba.','Egyetértek, de csak félig.'];
      replies.push({author:npc.name,text:lines[Math.floor(random()*lines.length)],kind:'reply'});
      save();return true;
    }
    function votePoll(value){
      if(!['exploration','memes','deliveries'].includes(value))return false;
      state.choices.communityPoll=value;save();return true;
    }
    function snapshot(){return clone(state);}
    const rank=()=>state.reputation>=160?'Internet Legend':state.reputation>=100?'Meme Lord':state.reputation>=55?'Local Legend':state.reputation>=20?'Shitposter':'Lurker';
    const ending=()=>state.completed.includes('logged-out')?(state.choices.identity==='preserve'?'Megőrzött identitás — '+rank()+' státusszal maradsz a VOID közösségében.':'Tiszta lap — az identitásod törlődött, a városi emlékek megmaradnak.'):'A történet még folytatódik.';
    return {campaign:CAMPAIGN,npcs:NPC,available,accept,acceptNext:()=>{const m=available()[0];return m?accept(m.id):false;},generateSideQuest,update,perform,challenge:challengeQuestion,attendEvent,event:()=>state.event&&clone(state.event),currentObjective,active:()=>state.active&&clone(state.active),getMission:id=>def(id)&&clone(def(id)),target:()=>{const s=state.active&&state.active.steps[state.active.stage];return s&&s.targets.find((_,i)=>!s.done.includes(i))||null;},posts,threadReplies,addReply,votePoll,snapshot,save,ending,dialogue:id=>{const npc=NPC[id]||NPC.anon;return (state.reputation>=55?'Most már hallgatnak rád. ':'')+npc.lines[Math.floor(random()*npc.lines.length)];},rank};
  }

  const api={CAMPAIGN,NPC,SIDE_TEMPLATES,distance,locationScore,findLocation,createLocationIndex,createOfflineMissionSystem};
  root.GtabbMissionSystem=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
