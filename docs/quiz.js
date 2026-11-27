import { questions } from './questions.js';
import { bookById, chapterById, page, heading, section, crumbs, links, empty, verseBlock, questionCount } from './pages.js';
import { randomRounds, poolFor, drafts, shuffle } from './quiz-core.js';
import { esc, t, tr, route, anchor, button } from './ui.js';
import { drawQR } from './qr.js';

export const themeName = id => id==='women'?t('Женщины Корана и сиры','Women in the Quran and Sira'):t('Пророки в Коране','Prophets in the Quran');
export function quizName(parts) {
  const [kind,x,y]=parts;
  if(kind==='chapter')return tr(chapterById[y]?.title)||t('Квиз по главе','Chapter quiz');
  if(kind==='theme')return themeName(x);
  if(kind==='custom')return tr(drafts().find(q=>q.id===x)?.title)||t('Мой квиз','My quiz');
  return t('Квиз','Quiz');
}
let state;
export function startSolo(key, pool, title, limit=pool.length) {
  state={key,pool,title,index:0,rounds:randomRounds(pool).slice(0,limit),marked:null,hide:[],hint:false,reveal:false,results:[]};
  return state;
}
const letters=()=>t(['А','Б','В','Г'],['A','B','C','D']);
const flag=(c,yes)=>yes?' '+c:'';
export function option(label,i,stateClass='',extra='',abstractIndex=i) {
  return '<button type="button" class="option '+stateClass+'" data-action="choose" data-choice="'+i+'" '+extra+'>'+
    '<span class="option-letter">'+letters()[abstractIndex]+'</span><span>'+esc(label)+'</span></button>';
}
function hints(q,hide) {
  if(q.tip) return tr(q.tip);
  const unshown=q.options.filter((_,i)=>!hide.includes(i));
  const answer=tr(q.options[q.correct]);
  const clean=answer.replace(/^[«“"'‘]+/,'');
  const first=Array.from(clean)[0]||'';
  return unshown.length>2
    ? t('Верный вариант начинается на «'+first+'».','The correct option starts with “'+first+'”.')
    : t('Сверь формулировку вопроса с двумя оставшимися вариантами.','Match the question against the two remaining options.');
}
export function quizCatalog(bank=questions) {
  return page(heading(t('Квизы','Quizzes'),t('Выбери главу или сыграй по теме.','Choose a chapter or play a themed quiz.'))+
    '<div class="chapters">'+Object.values(chapterById).map(ch=>'<a class="chapter-card" href="'+route('play','chapter','ismail',ch.id)+'"><h3>'+esc(tr(ch.title))+'</h3><p>'+esc(tr(ch.detail))+'</p><small>'+
      questionCount(poolFor(['chapter','ismail',ch.id],[],bank).length)+'</small></a>').join('')+'</div>'+
    section(t('Темы','Themes'))+'<div class="book-grid">'+['women','prophets'].map(theme=>'<a class="chapter-card" href="'+route('play','theme',theme)+'"><h3>'+esc(themeName(theme))+'</h3></a>').join('')+'</div>'+
    '<div class="actions section-panel">'+anchor(t('Мои квизы','My quizzes'),route('editor'),'primary')+anchor(t('Квиз с друзьями','Quiz with friends'),route('room'))+'</div>');
}
export function soloPage(parts, share,bank=questions) {
  const key=parts.join('/');
  const title=share?tr(share.title):quizName(parts);
  const pool=share?share.questions:poolFor(parts,drafts(),bank);
  if(!pool.length)return page(heading(title)+empty(t('В этом наборе пока нет вопросов.','There are no questions in this set yet.'))+
    '<div class="actions section-panel">'+anchor(t('Все квизы','All quizzes'),route('quizzes'),'primary')+'</div>');
  if(state?.key!==key)startSolo(key,pool,title);
  if(state.index>=state.rounds.length)return summary(parts,share,title);
  const {q,choices}=state.rounds[state.index];
  const total=state.rounds.length, num=state.index+1;
  const isCorrect=state.marked===q.correct;
  const book=parts[0]==='chapter'?bookById[parts[1]]:null;
  const pageNums=book?q.pages[book.id]:[];
  const related = state.reveal
    ? (q.verse?verseBlock(q.verse):'')+'<div class="panel"><h3>'+t('Источники','Sources')+'</h3>'+links(q.refs)+
      (pageNums.length?'<p class="muted">'+esc(tr(book.author))+' · '+t('печ. с. ','print pp. ')+pageNums.join(', ')+'</p>':'')+'</div>'
    : (state.hint?'<div class="panel tinted"><h3>'+t('Подсказка','Hint')+'</h3><p class="section-panel">'+esc(hints(q,state.hide))+'</p></div>':'')+
      (book?'<div class="panel"><h3>'+esc(tr(book.author))+'</h3><p>'+esc(tr(chapterById[q.chapter]?.title))+'</p>'+
        (pageNums.length?'<p class="muted">'+t('Печ. с. ','Print pp. ')+pageNums.join(', ')+'</p>':'')+'</div>':'');
  return page(crumbs([t('Квизы','Quizzes'),route('quizzes')],[title,''])+
    '<div class="quiz-grid"><article class="panel quiz-main"><div class="quiz-head"><h2>'+esc(title)+'</h2><span>'+t('Вопрос '+num+' из '+total,'Question '+num+' of '+total)+'</span></div>'+
    '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+num+'"><span style="width:'+(num/total*100)+'%"></span></div>'+
    '<h1 class="quiz-question">'+esc(tr(q.prompt))+'</h1>'+
    '<div class="options" role="group" aria-label="'+t('Варианты ответа','Answer options')+'">'+choices.map((i,j)=>{
      const removed=state.hide.includes(i);
      const css=state.reveal?(i===q.correct?'right':state.marked===i?'wrong':''):(state.marked===i?'selected':'');
      return option(tr(q.options[i]),i,css+flag('removed',removed),
        (removed||state.reveal?'disabled ':'')+'aria-pressed="'+String(state.marked===i)+'"',j);
    }).join('')+'</div>'+
    (state.reveal?'<div class="quiz-review" aria-live="polite"><span class="tag '+(isCorrect?'good':'bad')+'">'+
      (isCorrect?t('Верно','Correct'):t('Правильный ответ · ','Correct answer · ')+esc(tr(q.options[q.correct])))+'</span>'+
      '<p>'+esc(tr(q.review))+'</p></div>':'')+
    '<div class="quiz-actions"><div class="actions">'+(state.reveal?'':button(t('Подсказка','Hint'),'hint','soft','aria-pressed="'+state.hint+'"')+
      button(t('50/50','50/50'),'half','',state.hide.length?'disabled':''))+'</div>'+
    (state.reveal?button(num===total?t('Результаты','Results'):t('Следующий вопрос','Next question'),'next-question','primary'):
        button(t('Проверить ответ','Check answer'),'check-answer','primary',state.marked===null?'disabled':''))+'</div>'+
    '</article><aside class="stack">'+related+'</aside></div>');
}
function summary(parts, share,title) {
  const missed=state.results.filter(r=>!r.correct);
  const score=state.results.length-missed.length;
  return page(crumbs([t('Квизы','Quizzes'),route('quizzes')],[title,''])+heading(t('Результат','Result'))+
    '<div class="columns"><div class="panel tinted"><div class="score">'+score+' / '+state.results.length+'</div>'+
    '<p>'+t('Правильных ответов','Correct answers')+'</p><div class="actions section-panel">'+button(t('Сыграть ещё','Play again'),'repeat','primary')+
    (missed.length?button(t('Повторить ошибки','Retry missed questions'),'retry',''):'')+'</div></div>'+
    '<div class="panel body-copy"><h2>'+t('Разбор','Review')+'</h2>'+
    (missed.length?missed.map(r=>'<details class="reveal item-row"><summary>'+esc(tr(r.q.prompt))+'</summary><p>'+esc(tr(r.q.review))+'</p>'+links(r.q.refs)+'</details>').join(''):
      '<p class="section-panel">'+t('Все ответы верны.','All answers were correct.')+'</p>')+'</div></div>');
}
export function soloEvent(action,el) {
  if(!state)return false;
  if(action==='repeat') { startSolo(state.key,state.pool,state.title);return true; }
  if(action==='retry') { const misses=state.results.filter(r=>!r.correct).map(r=>r.q);if(misses.length){const all=state.pool;startSolo(state.key,misses,state.title);state.pool=all;}return true; }
  const round=state.rounds[state.index];
  if(!round)return false;
  if(action==='choose'&&!state.reveal) {
    const value=Number(el.dataset.choice);
    if(round.choices.includes(value)&&!state.hide.includes(value))state.marked=value;
  } else if(action==='hint'&&!state.reveal)state.hint=!state.hint;
  else if(action==='half'&&!state.reveal&&!state.hide.length) {
    state.hide=shuffle(round.choices.filter(i=>i!==round.q.correct)).slice(0,2);
    if(state.hide.includes(state.marked))state.marked=null;
  } else if(action==='check-answer'&&!state.reveal&&state.marked!==null) {
    state.results.push({q:round.q,correct:state.marked===round.q.correct});
    state.reveal=true;
  } else if(action==='next-question'&&state.reveal) {
    state.index++;state.reveal=false;state.marked=null;state.hint=false;state.hide=[];
  } else return false;
  return true;
}
export function decorateQR(root) {
  for(const canvas of root.querySelectorAll('canvas[data-qr]')) {
    try {drawQR(canvas,canvas.dataset.qr);}
    catch {canvas.hidden=true;}
  }
}

