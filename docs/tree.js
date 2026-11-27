import { prophets, byProphet } from './prophets.js';
import { women } from './content.js';
import { personById, familyEdges, muttalibChildren, muttalibMothers } from './family.js';
import { t,tr,esc,icon,anchor,refs,route,record } from './ui.js';

const chart = { width:2320, height:1260 };
const posAll = record([
 ['adam',170,145],['hawwa',355,145],['idris',245,338],['nuh',230,520],['nuh-wife',410,520],['nuh-son',237,655],['hud',174,895],['salih',380,895],
 ['azar',630,103],['ibrahim',850,226],['hajar',645,226],['sara',1060,226],['ismail',655,404],['ishaq',1035,404],['yaqub',1035,580],['yusuf',1035,757],['yusuf-brother',833,757],['yusuf-brothers',1220,757],['lut',655,582],['lut-wife',476,584],['lut-daughters',655,700],['ayyub',700,958],['shuayb',925,958],
 ['musa-mother',1550,96],['musa',1550,244],['harun',1740,244],['musa-sister',1715,96],['musa-wife',1370,248],['madyan-father',1370,96],['pharaoh',1710,410],['asiya',1510,410],
 ['dawud',1490,530],['sulayman',1490,687],['ilyas',1825,523],['alyasa',2050,523],['dhul-kifl',1540,925],['yunus',1770,987],
 ['imran',2000,140],['imran-wife',2180,140],['maryam',2090,290],['isa',2090,430],['zakariya',2150,683],['zakariya-wife',1965,683],['yahya',2070,823],['muhammad',1148,1100]
].map(([id,x,y])=>[id,{x,y}]));
const posMuh = record([
 ['hashim',830,70],['salma',1040,70],['muttalib-uncle',620,70],['muttalib',1020,214],
 ...muttalibMothers.map((p,i)=>[p.id, 1400+i*172, 211]),
 ...muttalibChildren.filter(p=>p.gender==='son').map((p,i)=>[p.id,220+i*183,418]),
 ...muttalibChildren.filter(p=>p.gender==='daughter').map((p,i)=>[p.id,520+i*170,601]),
 ['amina',505,665],['ali',580,812],['jaafar',345,685],['zubayr-awwam',970,760],['ibn-abbas',1500,780],
 ['muhammad',802,834],['khadija',1083,837],['mariya',255,837],['aisha',1340,850],['abu-bakr',1530,865],['asma',1740,935],
 ['ibrahim-son',190,1020],['qasim',370,1020],['abdullah-son',550,1020],['zaynab',730,1020],['ruqayya',910,1020],['umm-kulthum',1090,1020],['fatima',1270,1020],['hasan',1080,1170],['husayn',1280,1170]
].map(([id,x,y])=>[id,{x,y}]));
const bounds = id => posMuh[id] && id !== 'muhammad' ? 'muhammad' : 'prophets';
const labels = {
  prophets: [[190,55,['Ранние пророки','Early prophets']],[845,62,['Дом Ибрахима','The family of Ibrahim']],[1530,44,['Муса и Харун','Musa and Harun']],[2050,65,['Семья Марьям','Maryam’s family']],[1030,1050,['Род Мухаммада ﷺ','Muhammad’s family']]],
  muhammad: [[790,25,['Родители Шейбы','Shayba’s parents']],[1375,160,['Матери детей Абдуль-Мутталиба','Mothers of Abd al-Muttalib’s children']],[220,372,['10 сыновей','10 sons']],[520,555,['6 дочерей','6 daughters']],[610,956,['Дети Мухаммада ﷺ','Muhammad’s children']]]
};
const femaleIds = new Set(women.map(p=>p.id));
const positions = scope => scope === 'muhammad' ? posMuh : posAll;
const navLinks = [
 ['prophets','yaqub','Пророки','Prophets'],
 ['muhammad','muttalib','Род Мухаммада ﷺ','Muhammad’s family']
];

export function treePage(id, forceScope) {
  const scope = forceScope === 'muhammad' || (!forceScope && bounds(id) === 'muhammad') ? 'muhammad' : 'prophets';
  const selected = positions(scope)[id] ? id : scope === 'muhammad' ? 'muttalib' : 'yaqub';
  return '<section class="atlas" data-tree data-person="'+esc(selected)+'" data-scope="'+scope+'">'+
    '<div class="atlas-sky"></div><div class="atlas-top"><div><div class="atlas-kicker">'+t('ПРОРОКИ И ИХ СЕМЬИ','PROPHETS AND THEIR FAMILIES')+'</div><h1>'+t('Семейное древо','Family tree')+'</h1></div>'+
    '<div class="atlas-tools"><div class="atlas-tabs">'+navLinks.map(([path,node,ru,en])=>'<a href="'+route('tree',node,path)+'" '+(scope===path?'aria-current="page"':'')+'>'+t(ru,en)+'</a>').join('')+'</div>'+
    '<label class="atlas-search">'+icon('search',18)+'<input type="search" data-tree-search aria-label="'+t('Найти человека','Find a person')+'" placeholder="'+t('Найти имя','Search names')+'" autocomplete="off"></label><div class="atlas-results" hidden></div></div></div>'+
    '<div class="atlas-viewport" tabindex="0" aria-label="'+t('Схема родства. Стрелки перемещают схему, плюс и минус меняют масштаб.','Family graph. Arrow keys pan, plus and minus zoom.')+'"><div class="atlas-world"></div></div>'+
    '<div class="atlas-controls" aria-label="'+t('Управление масштабом','Zoom controls')+'">'+[['minus','zoom-out','Отдалить','Zoom out'],['focus','center','К выбранному человеку','Center selected'],['plus','zoom-in','Приблизить','Zoom in']].map(([symbol,key,ru,en])=>'<button type="button" data-graph="'+key+'" aria-label="'+t(ru,en)+'" title="'+t(ru,en)+'">'+icon(symbol,19)+'</button>').join('')+'</div>'+
    '<div class="atlas-legend"><span><i></i>'+t('Ветвь выбранного пророка','Selected prophetic line')+'</span><span><i></i>'+t('Семья и соседние ветви','Family and other branches')+'</span><span><i></i>'+t('Связь без указания поколения','Relation without a generation link')+'</span></div>'+
    '<aside class="atlas-inspector" aria-label="'+t('Сведения о человеке','Person details')+'"></aside>'+
    '<details class="atlas-index"><summary>'+t('Все 25 пророков','All 25 prophets')+'</summary><div>'+prophets.map(p=>'<a href="'+route('tree',p.id,'prophets')+'">'+esc(tr(p.name))+'</a>').join('')+'</div></details></section>';
}

function relations(selected, edges) {
  const ancestry = new Set([selected]);
  for (const direction of ['from','to']) {
    const next = direction === 'from' ? 'to' : 'from';
    const queue = [selected];
    const visited = new Set(queue);
    while (queue.length) {
      const id = queue.shift();
      for (const edge of edges) {
        if (edge.kind === 'parent' && edge[direction] === id && !visited.has(edge[next])) {
          visited.add(edge[next]); ancestry.add(edge[next]); queue.push(edge[next]);
        }
      }
    }
  }
  return ancestry;
}
function pathData(edge, pos) {
  const a = pos[edge.from], b = pos[edge.to];
  if (edge.kind === 'side' || Math.abs(b.y-a.y)<40) {
    const s = b.x>a.x ? 1 : -1;
    const x1 = a.x + s * 72, x2 = b.x - s * 72, y1 = a.y+22, y2=b.y+22;
    return 'M'+x1+' '+y1+' C'+((x1+x2)/2)+' '+y1+' '+((x1+x2)/2)+' '+y2+' '+x2+' '+y2;
  }
  const asc = b.y>a.y;
  const y1 = a.y+(asc?48:0), y2 = b.y+(asc?-4:52);
  const pivot = Math.round(y1 + (y2-y1)*.49);
  return 'M'+a.x+' '+y1+' C'+a.x+' '+pivot+' '+b.x+' '+pivot+' '+b.x+' '+y2;
}
const nodeButton = (id, place) => {
  const p = personById[id];
  return '<button type="button" class="atlas-node '+(byProphet[id]?'prophet':'relative')+'" data-node="'+id+'" style="--nx:'+place.x+'px;--ny:'+place.y+'px">'+
    (byProphet[id] ? '<span class="node-dot"></span>' : '')+'<strong>'+esc(tr(p.name))+'</strong>'+
    (p.ar?'<span class="node-ar" lang="ar">'+esc(p.ar)+'</span>':'')+'</button>';
};
export function mountTree(root) {
  const scene = root.querySelector('.atlas-viewport');
  const world = root.querySelector('.atlas-world');
  const scope = root.dataset.scope;
  const pos = positions(scope);
  const edges = familyEdges.filter(e=>pos[e.from] && pos[e.to]);
  let selected = root.dataset.person, scale = 1, x=0, y=0, gesture = null, dragged=false;
  const build = () => {
    world.style.width=chart.width+'px'; world.style.height=chart.height+'px';
    world.innerHTML = '<svg class="atlas-edges" viewBox="0 0 '+chart.width+' '+chart.height+'" aria-hidden="true"><defs><marker id="arrow-hot" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7z" fill="#ebc594"/></marker><marker id="arrow-cool" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6z" fill="#78958e"/></marker></defs>'+
      edges.map(e=>'<path class="atlas-edge '+e.kind+'" data-from="'+e.from+'" data-to="'+e.to+'" d="'+pathData(e,pos)+'"/>').join('')+'</svg>'+
      labels[scope].map(([lx,ly,label])=>'<span class="atlas-caption" style="left:'+lx+'px;top:'+ly+'px">'+esc(tr(label))+'</span>').join('')+
      Object.entries(pos).map(([id,place])=>nodeButton(id,place)).join('');
  };
  const paint = (animated = true) => {
    world.classList.toggle('animate',animated);
    world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
  };
  const placeFocus = (initial=false) => {
    if (initial) scale = scope === 'muhammad'
      ? (scene.clientWidth > 900 ? Math.min(.78,(scene.clientWidth-115)/1790) : .65)
      : (scene.clientWidth > 900 ? .82 : .72);
    const point = pos[selected];
    const h = scene.clientHeight;
    x=scene.clientWidth*(scene.clientWidth>850?.48:.5)-point.x*scale;
    y=h*(scene.clientWidth>700?.49:.43)-(point.y+23)*scale;
    if(initial && scope==='muhammad' && selected==='muttalib' && scene.clientWidth>850) y=107;
    paint(!initial);
  };
  function mark() {
    const ids=new Set(Object.keys(pos));
    const line=relations(selected,edges);
    for (const b of world.querySelectorAll('.atlas-node')) {
      const id=b.dataset.node;
      b.classList.toggle('active',id===selected);
      b.classList.toggle('lineage',line.has(id));
      b.setAttribute('aria-pressed',String(id===selected));
    }
    for (const edge of world.querySelectorAll('.atlas-edge')) {
      const related = line.has(edge.dataset.from) && line.has(edge.dataset.to);
      const isDirect = edge.classList.contains('parent') && related;
      edge.classList.toggle('lit',isDirect);
      if(edge.classList.contains('parent')) edge.setAttribute('marker-end',isDirect?'url(#arrow-hot)':'url(#arrow-cool)');
    }
    const person=personById[selected];
    const toSources = edges.filter(e=>e.from===selected||e.to===selected).map(e=>e.ref);
    const rel = [...new Set(edges.flatMap(e=>e.from===selected?[e.to]:e.to===selected?[e.from]:[]))].filter(id=>ids.has(id));
    const mother=person.mother ? personById[person.mother] : null;
    const showProfile = byProphet[selected] ? route('prophet',selected) : femaleIds.has(selected) ? route('person',selected) : '';
    const specific=person.refs?.length ? person.refs : [...new Map(toSources.map(source=>[source.url,source])).values()].slice(0,4);
    root.querySelector('.atlas-inspector').innerHTML = '<span class="atlas-kicker">'+(byProphet[selected]?t('ПРОРОК','PROPHET'):t('РОДСТВО','FAMILY'))+'</span>'+
      '<h2>'+esc(tr(person.name))+'</h2>'+
      (person.detail || person.role ? '<p>'+esc(tr(person.detail || person.role))+'</p>' : '')+
      (mother ? '<p>'+t('Мать','Mother')+' · '+esc(tr(mother.name))+'</p>':'')+
      (person.aliases?.length && selected!=='muttalib' ? '<p>'+esc(t(person.aliases[0],person.aliases.at(-1)))+'</p>':'')+
      (selected==='muttalib'?'<p>'+t('10 сыновей и 6 дочерей в списке Ибн Хишама.','10 sons and 6 daughters in Ibn Hisham’s list.')+'</p>':'')+
      '<div class="atlas-inspector-actions">'+(showProfile?anchor(t('Читать историю','Read the story'),showProfile,'compact'):'')+
      (selected==='muhammad' && scope!=='muhammad'?anchor(t('Открыть род','Open the family'),route('tree','muttalib','muhammad'),'compact'):'')+'</div>'+
      '<details><summary>'+t('Родные и источники','Relatives and sources')+'</summary><div class="atlas-relations">'+
      rel.map(id=>'<button type="button" data-node="'+id+'">'+esc(tr(personById[id].name))+'</button>').join('')+'</div><div class="cite-row">'+refs(specific)+'</div></details>';
  }
  function select(id, center=true) {
    if(!pos[id]) { location.hash=route('tree',id,bounds(id)); return; }
    selected=id;
    history.replaceState(null,'',route('tree',id,scope));
    mark(); if(center)placeFocus();
  }
  function zoom(mult, cx=scene.clientWidth/2, cy=scene.clientHeight/2) {
    const newScale=Math.max(.33,Math.min(1.85,scale*mult));
    x=cx-(cx-x)*(newScale/scale); y=cy-(cy-y)*(newScale/scale); scale=newScale; paint();
  }
  build(); mark(); placeFocus(true);
  root.addEventListener('click', e=>{
    const focus=e.target.closest('[data-node]')?.dataset.node;
    if(focus && !dragged) { select(focus); root.querySelector('.atlas-results').hidden=true; root.querySelector('[data-tree-search]').value=''; }
    const graph=e.target.closest('[data-graph]')?.dataset.graph;
    if(graph==='center')placeFocus();
    if(graph==='zoom-in')zoom(1.18);
    if(graph==='zoom-out')zoom(1/1.18);
  });
  scene.addEventListener('pointerdown', e=>{
    if(e.button!==0 || e.target.closest('button'))return;
    dragged=false; gesture=[e.clientX,e.clientY,x,y,e.pointerId];
    scene.setPointerCapture(e.pointerId);
  });
  scene.addEventListener('pointermove', e=>{
    if(!gesture || gesture[4]!==e.pointerId)return;
    const dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];
    if(Math.abs(dx)+Math.abs(dy)>3){dragged=true; x=gesture[2]+dx;y=gesture[3]+dy;paint(false);}
  });
  const release=()=>{gesture=null;setTimeout(()=>{dragged=false;},20);};
  scene.addEventListener('pointerup',release); scene.addEventListener('pointercancel',release);
  scene.addEventListener('wheel',e=>{
    const r=scene.getBoundingClientRect(); e.preventDefault();
    zoom(e.deltaY<0?1.09:1/1.09,e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
  scene.addEventListener('keydown',e=>{
    if(e.key==='+'||e.key==='=') {e.preventDefault();zoom(1.18);}
    if(e.key==='-') {e.preventDefault();zoom(1/1.18);}
    const p={ArrowUp:[0,42],ArrowDown:[0,-42],ArrowLeft:[42,0],ArrowRight:[-42,0]}[e.key];
    if(p){e.preventDefault();x+=p[0];y+=p[1];paint();}
  });
  root.querySelector('[data-tree-search]').addEventListener('input',e=>{
    const term=e.target.value.trim().toLocaleLowerCase();
    const results=root.querySelector('.atlas-results');
    const found=Object.values(personById).filter(p=>(posAll[p.id]||posMuh[p.id])&&[...p.name,p.ar,...(p.aliases||[])].some(n=>n?.toLocaleLowerCase().includes(term))).slice(0,12);
    results.hidden=!term;
    results.innerHTML=found.length ? found.map(p=>'<button type="button" data-node="'+p.id+'">'+esc(tr(p.name))+'</button>').join('') : '<p>'+t('Нет совпадений','No matches')+'</p>';
  });
}

