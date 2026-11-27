import { books,chapters,episodes,glossary,verseList,women } from './content.js';
import { prophets,byProphet } from './prophets.js';
import { personById } from './family.js';
import { poolFor } from './quiz-core.js';
import { esc,t,tr,route,anchor,icon,refs,record } from './ui.js';

export const bookById = record(books.map(book=>[book.id,book]));
export const chapterById = record(chapters.map(chapter=>[chapter.id,chapter]));
export const womenById = record(women.map(p=>[p.id,p]));
export const asset = name => './assets/'+name+'.webp';
export const pic = (name, alt, lazy=false) => '<img src="'+asset(name)+'" alt="'+esc(alt)+'" '+(lazy?'loading="lazy"':'')+'>';
export const page = (inner, cls='') => '<section class="container page '+cls+'">'+inner+'</section>';
export const heading = (title,subtitle = '') => '<div class="page-heading"><h1>'+esc(title)+'</h1>'+(subtitle?'<p>'+esc(subtitle)+'</p>':'')+'</div>';
export const crumbs = (...items) => '<nav aria-label="'+t('Путь к странице','Breadcrumb')+'" class="breadcrumbs">'+items.map(([label,url])=>url?'<a href="'+esc(url)+'">'+esc(label)+'</a>':'<span aria-current="page">'+esc(label)+'</span>').join('<span aria-hidden="true">/</span>')+'</nav>';
export const section = (title, aside='') => '<div class="section-title"><h2>'+esc(title)+'</h2>'+aside+'</div>';
export const links = value => '<div class="cite-row">'+refs(value)+'</div>';
export const numberRange = ([start,end])=>start===end?String(start):start+'–'+end;
export const pagesLabel = range => t('Печ. с. ','Print pp. ')+numberRange(range);
export const empty = text => '<div class="empty"><p>'+esc(text)+'</p></div>';
export const questionCount = n => n+' '+t(n%100>=11&&n%100<=14?'вопросов':n%10===1?'вопрос':n%10>=2&&n%10<=4?'вопроса':'вопросов',n===1?'question':'questions');
export function verseBlock(code) {
  const v=verseList[code];
  if(!v)return '';
  return '<article class="verse"><p class="label">'+esc(tr(v.ref.label))+' · '+t('фрагмент','excerpt')+'</p>'+
    '<p class="arabic" lang="ar" dir="rtl">'+esc(v.ar)+'</p><p class="translation">'+esc(tr(v.text))+'</p>'+links([v.ref])+'</article>';
}
const cover = book => '<span class="book-cover '+book.shade+'" aria-hidden="true">'+icon('book',26)+'</span>';
const chaptersView = (book, all, questions) => '<div class="chapters">'+chapters.slice(0,all?chapters.length:6).map(ch=>{
  const size=poolFor(['chapter',book.id,ch.id],[],questions).length;
  return '<a class="chapter-card" href="'+route('chapter',book.id,ch.id)+'"><h3>'+esc(tr(ch.title))+'</h3><p>'+esc(tr(ch.detail))+'</p>'+
    '<small>'+esc(pagesLabel(ch.pages[book.id]))+' · '+questionCount(size)+'</small></a>';
}).join('')+'</div>';
const bookPicker = active => '<div class="book-grid">'+books.map(book=>'<a class="book-card" href="'+route('books',book.id)+'" '+(book.id===active?'aria-current="true"':'')+'>'+
  cover(book)+'<div><h3>'+esc(tr(book.author))+'</h3><p>'+esc(tr(book.title))+'</p><small class="muted">'+esc(tr(book.edition))+'</small></div>'+
  '<span class="tag">'+t('К главам','Chapters')+'</span></a>').join('')+'</div>';
export function home(book, questions) {
  const bookChosen=bookById[book]||books[0];
  return page('<div class="hero"><div class="hero-copy"><div class="eyebrow">'+t('ЖИЗНЬ ПРОРОКА МУХАММАДА ﷺ','THE LIFE OF PROPHET MUHAMMAD ﷺ')+'</div>'+
    '<h1>'+t('Сира','Sira')+'</h1><h2>'+t('События и люди','Stories and people')+'</h2>'+
    '<p>'+t('Выбери книгу, вспомни главу и проверь себя. Или собери друзей на квиз по QR.','Choose a book, revisit a chapter and test your memory. Or invite friends to a quiz by QR code.')+'</p>'+
    '<div class="actions">'+anchor(t('Выбрать книгу','Choose a book'),route('books',bookChosen.id),'primary')+
    anchor(t('Сравнить книги','Compare books'),route('compare','cave'),'ghost')+'</div></div>'+
    '<div class="hero-art">'+pic('road',t('Горная долина и тропа на закате','A mountain valley and trail at sunset'))+'</div></div>'+
    section(t('Выбери книгу','Choose a book'))+bookPicker(bookChosen.id)+
    section(t('Главы','Chapters'),anchor(t('Все главы','All chapters'),route('books',bookChosen.id),'compact'))+
    chaptersView(bookChosen,false,questions)+
    '<div class="pathways">'+[
      ['tree',t('Семейное древо','Family tree'),route('tree','yaqub','prophets')],
      ['spark',t('Женщины Корана и сиры','Women in the Quran and Sira'),route('women')],
      ['qr',t('Квиз с друзьями','Quiz with friends'),route('room')]
    ].map(([key,label,url])=>'<a class="pathway" href="'+url+'">'+icon(key)+esc(label)+'</a>').join('')+'</div>');
}
export function library(id, questions) {
  const book=bookById[id]||books[0];
  return page(heading(t('Книги','Books'))+bookPicker(book.id)+section(tr(book.author))+chaptersView(book,true,questions));
}
const paragraphs = copy => copy.map(p=>'<p>'+esc(tr(p))+'</p>').join('');
export function chapterPage(bookId, chapterId, questions) {
  const book=bookById[bookId], ch=chapterById[chapterId];
  if(!book||!ch)return library(bookId,questions);
  const available=poolFor(['chapter',book.id,ch.id],[],questions);
  const relevant=episodes.filter(e=>e.chapter===ch.id);
  return page(crumbs([t('Книги','Books'),route('books',book.id)],[tr(book.author),route('books',book.id)],[tr(ch.title),''])+
    heading(tr(ch.title),tr(ch.detail))+'<div class="columns"><div class="stack"><div class="panel body-copy">'+
    '<div class="eyebrow">'+esc(pagesLabel(ch.pages[book.id]))+'</div>'+
    (relevant.length?relevant.map(e=>'<article class="section-panel"><h3>'+esc(tr(e.title))+'</h3>'+
      (glossary[e.id]?'<div class="callout section-panel"><details><summary>'+t('Что такое Акаба?','What is Aqaba?')+'</summary><p>'+esc(tr(glossary[e.id].text))+'</p>'+links(glossary[e.id].refs)+'</details></div>':'')+
      paragraphs(e.entries[book.id].body)+'<small class="muted">'+esc(pagesLabel(e.entries[book.id].pages))+'</small>'+links(e.refs)+
      anchor(t('Этот эпизод в обеих книгах','This episode in both books'),route('compare',e.id),'compact')+'</article>').join(''):
      '<div class="section-panel">'+chapterNotes(ch.id)+links(ch.refs)+'</div>')+'</div>'+
    (ch.id==='roots'?'<div class="callout body-copy"><h3>'+t('Са‘й в ханафитском мазхабе','Sa‘i in the Hanafi school')+'</h3>'+
      '<p>'+t('Са‘й — семь переходов между Сафой и Марвой, начиная с Сафы. Ханафитские правоведы относят его к ваджибам хаджа. Путь между холмами напоминает историю Хаджар.','Sa‘i consists of seven crossings between Safa and Marwa, beginning at Safa. Hanafi jurists classify it as a wajib of Hajj. The route between the hills recalls Hajar’s story.')+'</p>'+
      '<a class="cite" target="_blank" rel="noopener" href="https://islamweb.net/ar/library/content/23/1194/">'+t('Ибн аль-Хумам · «Фатх аль-Кадир», книга хаджа','Ibn al-Humam · Fath al-Qadir, Book of Hajj')+'</a></div>':'')+'</div>'+
    '<aside class="stack"><div class="panel tinted"><h2>'+t('Квиз по главе','Chapter quiz')+'</h2>'+
    '<p>'+questionCount(available.length)+'</p><div class="actions section-panel">'+
    anchor(t('Начать квиз','Start quiz'),route('play','chapter',book.id,ch.id),'primary')+
    anchor(t('Играть вместе','Play together'),route('room','chapter',book.id,ch.id),'')+'</div></div>'+
    (ch.id==='hijra'?verseBlock('9:40'):ch.id==='revelation'?verseBlock('96:1'):ch.id==='badr'?verseBlock('3:123'):'')+
    '</aside></div>');
}
function chapterNotes(id) {
  const notes={
    roots:[['Хаджар ищет воду между Сафой и Марвой, пока маленький Исмаил остаётся в долине. Позже Ибрахим и Исмаил вместе поднимают основания Каабы.','Hajar searches for water between Safa and Marwa while the infant Ismail stays in the valley. Later Ibrahim and Ismail raise the foundations of the Kaaba together.'],
      ['Шейба ибн Хашим известен как Абдуль-Мутталиб. Его сын Абдуллах — отец Мухаммада ﷺ, а сын Абу Талиб — дядя, который заботился о Мухаммаде ﷺ после смерти деда.','Shayba ibn Hashim is known as Abd al-Muttalib. His son Abdullah is Muhammad’s father. His son Abu Talib is the uncle who cared for Muhammad ﷺ after his grandfather died.']],
    revelation:[['Мухаммад ﷺ уединяется в Хире. Ангел приносит первые аяты «Аль-Аляк». После возвращения Хадиджа выслушивает его и ведёт к Вараке ибн Науфалю.','Muhammad ﷺ retreats to Hira. The angel brings the first verses of Al-Alaq. After Muhammad ﷺ returns, Khadijah listens and takes him to Waraqa ibn Nawfal.']],
    mecca:[['Часть мусульман переселяется в Абиссинию. Позже, когда люди Таифа отвергают призыв, Пророк ﷺ надеется, что их потомки будут поклоняться одному Аллаху.','Some Muslims migrate to Abyssinia. Later, when the people of Ta’if reject the call, the Prophet ﷺ hopes their descendants will worship Allah alone.']],
    journey:[['Коран упоминает ночное путешествие из Заповедной мечети в Аль-Аксу. В хадисе о вознесении описаны встречи с пророками, разговор с Мусой и установление пяти ежедневных молитв.','The Quran mentions the Night Journey from the Sacred Mosque to Al-Aqsa. The hadith of the ascent describes meetings with prophets, the conversation with Musa and the establishment of five daily prayers.']],
    badr:[['Пророк ﷺ просит Аллаха исполнить обещание о помощи. Абу Бакр остаётся рядом. Коран напоминает о помощи при Бадре и упоминает ангелов.','The Prophet ﷺ asks Allah to fulfill His promise of help. Abu Bakr stays nearby. The Quran recalls the help at Badr and mentions angels.']],
    uhud:[['Лучники под командованием Абдуллаха ибн Джубайра получают приказ удерживать позицию. Некоторые покидают её, увидев, как противник отступает. В битве погибает Хамза.','Archers led by Abdullah ibn Jubayr are ordered to hold their position. Some leave after seeing the opposing side retreat. Hamza is killed in the battle.']],
    trench:[['Союзники осаждают Медину. Мусульмане роют ров. Джабир видит голод Пророка ﷺ и готовит еду, которой в итоге накормили большую группу людей.','The Confederates besiege Medina. The Muslims dig a trench. Jabir notices the Prophet’s hunger and prepares food, which ends up feeding a large group.']],
    treaty:[['Паломников на пути к Мекке останавливают. После переговоров заключают договор, и мусульмане возвращаются в Медину. Умм Саляма советует Пророку ﷺ показать людям на собственном примере, что делать с жертвенными животными и волосами.','Pilgrims heading to Mecca are stopped. Negotiations lead to a treaty, and the Muslims return to Medina. Umm Salama advises the Prophet ﷺ to show by his own example what to do with the sacrificial animals and their hair.']],
    opening:[['Мухаммад ﷺ входит в Мекку, и идолов вокруг Каабы убирают. При Хунайне мусульмане поначалу рассеиваются, и аль-Аббас созывает их обратно.','Muhammad ﷺ enters Mecca and the idols around the Kaaba are removed. At Hunayn the Muslims initially scatter, and Al-Abbas calls them back.']],
    last:[['В прощальном хадже Пророк ﷺ напоминает о неприкосновенности жизни и имущества. Во время последней болезни он поручает Абу Бакру вести молитву.','At the Farewell Hajj the Prophet ﷺ reminds people of the sanctity of life and property. During his final illness he asks Abu Bakr to lead the prayer.']]
  };
  return paragraphs(notes[id]||[]);
}
export function comparePage(id) {
  const ep=episodes.find(x=>x.id===id)||episodes[1];
  return page(heading(t('Сравнить книги','Compare books'),t('Тот же эпизод в двух изданиях.','The same episode in two editions.'))+
    '<div class="toolbar"><label class="field">'+t('Эпизод','Episode')+'<select class="select" data-change="episode">'+episodes.map(e=>'<option value="'+e.id+'" '+(e.id===ep.id?'selected':'')+'>'+esc(tr(e.title))+'</option>').join('')+'</select></label>'+
    anchor(t('Квиз по главе','Chapter quiz'),route('play','chapter','ismail',ep.chapter),'primary')+'</div>'+
    (glossary[ep.id]?'<div class="callout section-panel"><details><summary>'+t('Что такое Акаба?','What is Aqaba?')+'</summary><p>'+esc(tr(glossary[ep.id].text))+'</p></details></div>':'')+
    '<div class="comparison section-panel">'+books.map(book=>{
      const record=ep.entries[book.id];
      return '<article class="card body-copy"><div class="byline">'+cover(book)+'<div><h2>'+esc(tr(book.author))+'</h2><small class="muted">'+esc(pagesLabel(record.pages))+'</small></div></div>'+paragraphs(record.body)+'</article>';
    }).join('')+'</div><div class="panel section-panel"><h3>'+t('Коран и хадисы','Quran and hadith')+'</h3>'+links(ep.refs)+'</div>'+
    (ep.id==='cave'?'<div class="section-panel">'+verseBlock('9:40')+'</div>':''));
}

const prophetTitle = () => t('Пророки в Коране','Prophets in the Quran');
export function prophetIndex() {
  return page(heading(prophetTitle())+'<div class="actions section-panel">'+anchor(t('Семейное древо','Family tree'),route('tree','yaqub','prophets'),'primary')+
    anchor(t('Квиз о пророках','Prophets quiz'),route('play','theme','prophets'))+'</div>'+
    '<div class="profile-grid section-panel">'+prophets.map(p=>'<a class="card" href="'+route('prophet',p.id)+'"><span class="ar-name" lang="ar">'+esc(p.ar)+'</span><h3>'+esc(tr(p.name))+'</h3></a>').join('')+'</div>');
}
function peopleLink(p) {
  if(byProphet[p.id])return '<a href="'+route('prophet',p.id)+'">'+esc(tr(p.name))+'</a>';
  if(womenById[p.id])return '<a href="'+route('person',p.id)+'">'+esc(tr(p.name))+'</a>';
  return '<strong>'+esc(tr(p.name))+'</strong>';
}
const distinctRefs = items => [...new Map(items.map(x=>[x.url,x])).values()];
function musaMemory() {
  const steps=[
    [t('Река','River'),t('Младенец возвращается к матери.','The infant is returned to his mother.'),'28:7–13'],
    [t('Колодец','Well'),t('В Мадьяне Муса помогает двум женщинам.','In Madyan Musa helps two women.'),'28:23–28'],
    [t('Море','Sea'),t('Муса и его народ спасаются от Фараона.','Musa and his people escape Pharaoh.'),'26:60–68']
  ];
  return '<div class="panel tinted body-copy"><h3>'+t('Три места с водой','Three stories by water')+'</h3>'+
    '<div class="memory-map">'+steps.map(([title,desc,ref])=>'<div class="memory-step"><strong>'+esc(title)+'</strong><p>'+esc(desc)+'</p><small class="muted">'+ref+'</small></div>').join('')+'</div>'+
    '<p class="section-panel">'+t('В начале вода спасает самого Мусу. В конце — его народ. Колодец между ними напоминает о времени, когда Муса сам помогает другим.','At the beginning, water saves Musa himself. Later it offers his people a passage to safety. The well in between recalls a moment when Musa helps others.')+'</p></div>'+
    '<div class="comparison section-panel">'+verseBlock('26:62')+verseBlock('9:40')+'</div>'+
    '<p class="section-panel muted">'+t('Оба аята легко перепутать по смыслу. «Укажет мне путь» звучит у моря, а «Аллах с нами» — в пещере Саур.','The two verses are easy to mix up. “He will guide me” belongs to the scene at the sea. “Allah is with us” belongs to the cave of Thawr.')+'</p>';
}
export function prophetPage(id) {
  const p=byProphet[id]; if(!p)return prophetIndex();
  const people=[...new Set([...p.people,...(id==='musa'?['musa-wife','madyan-father']:[])])].map(id=>personById[id]).filter(Boolean);
  return page(crumbs([prophetTitle(),route('prophets')],[tr(p.name),''])+
    '<div class="profile-hero"><div><div class="eyebrow">'+t('ПРОРОК В КОРАНЕ','PROPHET IN THE QURAN')+'</div>'+
    '<h1>'+esc(tr(p.name))+'</h1><div class="ar-name" lang="ar">'+esc(p.ar)+'</div><p>'+esc(tr(p.cue))+'</p>'+
    anchor(t('Открыть древо','Open family tree'),route('tree',p.id,'prophets'),'primary')+'</div>'+
    pic(p.image,t('Пейзаж как ассоциация с историей','Landscape associated with the story'))+'</div>'+
    (id==='musa'?section(t('Как запомнить историю Мусы','How to remember Musa’s story'))+musaMemory():'')+
    '<div class="columns profile-content"><div>'+section(t('История','Life and events'))+
    '<div class="timeline">'+p.events.map((e,i)=>'<article id="prophet-event-'+i+'"><h3>'+esc(tr(e.title))+'</h3><p>'+esc(tr(e.body))+'</p>'+links(e.refs)+'</article>').join('')+'</div></div>'+
    '<aside>'+section(t('Люди этой истории','People in this story'))+
    (people.length?'<div class="panel people-list">'+people.map(person=>'<div>'+peopleLink(person)+
      ((person.detail||person.role)?'<p>'+esc(tr(person.detail||person.role))+'</p>':'')+'</div>').join('')+'</div>':
      empty(t('В этих источниках рядом с ним по имени никого не названо.','These sources do not name anyone alongside him.')))+
    '<div class="panel section-panel"><h3>'+t('Эпизоды','Episodes')+'</h3><ol>'+p.events.map((e,i)=>'<li><button class="plain-link" type="button" data-action="jump" data-key="prophet-event-'+i+'">'+esc(tr(e.title))+'</button></li>').join('')+'</ol></div></aside></div>'+
    '<div class="panel section-panel"><h3>'+t('Источники','Sources')+'</h3>'+links(distinctRefs(p.events.flatMap(e=>e.refs)))+'</div>');
}
export function womenPage(filter) {
  const active=['sira','quran'].includes(filter)?filter:'all';
  const featured=women[0];
  return page(heading(t('Женщины Корана и сиры','Women in the Quran and Sira'))+
    '<div class="filters segmented" aria-label="'+t('Показать','Show')+'">'+[
      ['all',t('Все','All')],['sira',t('Сподвижницы','Companions')],['quran',t('Женщины в Коране','Women in the Quran')]
    ].map(([id,label])=>'<a class="button '+(active===id?'soft':'')+'" href="'+route('women',id)+'" '+(active===id?'aria-current="page"':'')+'>'+esc(label)+'</a>').join('')+'</div>'+
    (active!=='quran'?'<div class="featured"><div><h2>'+esc(tr(featured.name))+'</h2><p>'+esc(tr(featured.headline))+'</p>'+
      anchor(t('Читать историю','Read story'),route('person',featured.id),'primary')+'</div>'+pic('hira',t('Вид на горы из тени скал','Mountains seen from the shade of rocks'))+'</div>':'')+
    '<div class="chapters section-panel">'+women.filter(p=>(active==='all'||active===p.group)&&!(p.id==='khadija'&&active!=='quran')).map(p=>'<a class="chapter-card" href="'+route('person',p.id)+'"><h3>'+esc(tr(p.name))+'</h3><p>'+esc(tr(p.role))+'</p><small>'+esc(tr(p.headline))+'</small></a>').join('')+'</div>'+
    '<div class="panel tinted section-panel toolbar"><div><h2>'+t('Кто изменил ход событий?','Who changed the course of events?')+'</h2></div>'+
    anchor(t('Начать тематический квиз','Start themed quiz'),route('play','theme','women'),'primary')+'</div>');
}
export function womanPage(id) {
  const p=womenById[id];
  if(!p)return womenPage();
  return page(crumbs([t('Женщины Корана и сиры','Women in the Quran and Sira'),route('women')],[tr(p.name),''])+
    '<div class="profile-hero"><div><div class="eyebrow">'+esc(tr(p.role))+'</div><h1>'+esc(tr(p.name))+'</h1><p>'+esc(tr(p.headline))+'</p></div>'+
    pic(p.image||'hira',t('Горный пейзаж','A mountain landscape'))+'</div>'+
    '<div class="columns profile-content"><article class="panel body-copy">'+paragraphs(p.body)+
      '<div class="section-panel"><h3>'+t('Источники','Sources')+'</h3>'+links(p.refs)+'</div></article><aside class="stack">'+
      (id==='asiya'?verseBlock('66:11'):'')+anchor(t('Тематический квиз','Themed quiz'),route('play','theme','women'),'primary')+'</aside></div>');
}

