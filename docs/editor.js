import { books,chapters,ay,verseList } from './content.js';
import { questions } from './questions.js';
import { page,heading,pagesLabel } from './pages.js';
import { drafts,writeQuiz,validateQuiz,coverageFor,poolFor,encodeShare,cleanQuiz } from './quiz-core.js';
import { t,tr,esc,route,anchor,button,setNotice } from './ui.js';

let current,selected=0,coverageBook='ismail',coverageChapter='hijra',dirty=false;
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const blank=()=>({id:'q-'+uid(),prompt:['',''],options:Array.from({length:4},()=>['','']),review:['',''],tip:['',''],correct:0,refs:[],pages:{ismail:[],aivally:[]},verse:''});
const newQuiz=()=>({id:'quiz-'+uid(),title:['',''],questions:[blank()]});
const install=(quiz,changed=false)=>{current=structuredClone(quiz);selected=0;dirty=changed;};
const pairLabel=(ru,en)=>t(ru,en);
const editable=(name,value,multiline=false,required=false)=>{
  const text=esc(value);
  if(multiline)return '<textarea name="'+name+'" rows="2" '+(required?'required':'')+'>'+text+'</textarea>';
  return '<input class="input" name="'+name+'" value="'+text+'" '+(required?'required':'')+'>';
};
function localized(name, pair, ru,en, multiline=false,required=false) {
  return '<div class="pair">'+[0,1].map(i=>'<label class="field">'+esc(pairLabel(ru,en))+' · '+(i?'EN':'RU')+editable(name+i,pair?.[i],multiline,required&&i===0)+'</label>').join('')+'</div>';
}
function helpUrls(field,item) {
  const selectedRef=item.refs.map(ref=>ref.url).join('\n');
  return '<label class="field">'+t('Источники','Sources')+
    '<textarea name="'+field+'" rows="3" placeholder="https://quran.com/9/40&#10;https://sunnah.com/bukhari:3905">'+esc(selectedRef)+'</textarea>'+
    '<small>'+t('По одной ссылке на строку. Для хадисов — аль-Бухари и Муслим.','One link per line. For hadith, use Al-Bukhari and Muslim.')+'</small></label>';
}
function getRefs(raw) {
  return [...new Set(raw.split(/\s+/).filter(Boolean))].map(url=>{
    const a=url.match(/^https:\/\/quran\.com\/(\d+)\/(\d+(?:-\d+)?)$/);
    const b=url.match(/^https:\/\/sunnah\.com\/(bukhari|muslim):(\d+[a-z]?)$/);
    if(a)return ay(a[1]+':'+a[2],a[1]+'/'+a[2]);
    const label=b?[b[1]==='bukhari'?'Аль-Бухари':'Муслим',b[1]==='bukhari'?'Al-Bukhari':'Muslim'].map(x=>x+' '+b[2]):[url,url];
    return {url,label};
  });
}
export function editorPage(id) {
  const saved=drafts();
  if(!current || (id&&id!==current.id)) {
    const found=saved.find(q=>q.id===id);
    if(found)install(found);
    else if(!current)install(newQuiz());
  }
  const item=current.questions[selected]||current.questions[0];
  selected=current.questions.indexOf(item);
  const book=books.find(b=>b.id===coverageBook);
  const ch=chapters.find(c=>c.id===coverageChapter);
  const range=ch?ch.pages[book.id]:book.range;
  const scope=coverageFor(book.id,range,[...questions,...current.questions]);
  const isSaved=saved.some(q=>q.id===current.id);
  const headingHtml=heading(t('Мои квизы','My quizzes'),t('Собери свой набор или открой копию квиза по главе.','Build a quiz or open a copy of a chapter quiz.'));
  const form='<form class="editor-fields" data-form="editor">'+localized('title',current.title,'Название квиза','Quiz title',false,true)+
    localized('prompt',item.prompt,'Вопрос','Question',true,true)+
    '<fieldset><legend>'+t('Варианты ответа · отметь правильный','Options · mark the correct answer')+'</legend>'+
    item.options.map((pair,i)=>'<div class="edit-option"><input type="radio" aria-label="'+t('Вариант ','Option ')+(i+1)+'" name="correct" value="'+i+'" '+(item.correct===i?'checked':'')+'>'+
      editable('answer'+i+'0',pair[0],false,true)+editable('answer'+i+'1',pair[1])+'</div>').join('')+'</fieldset>'+
    localized('tip',item.tip,'Подсказка','Hint')+localized('review',item.review,'Разбор ответа','Answer explanation',true)+
    '<div class="pair"><label class="field">'+t('Аль-Исмаил · печ. страницы','Al-Ismail · print pages')+editable('ismail',item.pages.ismail.join(', '))+'</label>'+
    '<label class="field">'+t('Айваллы · печ. страницы','Ayvallı · print pages')+editable('aivally',item.pages.aivally.join(', '))+'</label></div>'+
    '<label class="field">'+t('Аят рядом с ответом','Verse beside the answer')+'<select name="verse" class="select"><option value="">'+t('Выбрать аят','Choose a verse')+'</option>'+
    Object.keys(verseList).map(v=>'<option '+(item.verse===v?'selected ':'')+'value="'+v+'">'+v+'</option>').join('')+'</select></label>'+
    helpUrls('refs',item)+'<div class="actions"><button type="submit" class="button primary">'+t('Сохранить квиз','Save quiz')+'</button>'+
    button(t('Удалить вопрос','Remove question'),'delete-question','compact',current.questions.length===1?'disabled':'')+'</div></form>';
  return page(headingHtml+'<div class="actions section-panel">'+button(t('Новый квиз','New quiz'),'new-quiz','soft')+
    button(t('Импорт JSON','Import JSON'),'import-quiz')+'<input type="file" accept=".json,application/json" data-quiz-file hidden>'+
    (isSaved?anchor(t('Сыграть','Play'),route('play','custom',current.id),'')+anchor(t('Открыть комнату','Open a room'),route('room','custom',current.id),'')+
      button(t('Ссылка для друзей','Share link'),'share-quiz')+button(t('Скачать JSON','Download JSON'),'export-quiz'):'')+'</div>'+
    '<div class="editor-grid section-panel"><aside class="stack editor-sidebar"><div class="panel stack"><h3>'+t('Наборы','Sets')+'</h3>'+
    (saved.length?'<label class="field">'+t('Сохранённые','Saved')+'<select class="select" data-change="edit-quiz"><option value="">'+t('Выбрать','Select')+'</option>'+
      saved.map(q=>'<option '+(q.id===current.id?'selected ':'')+'value="'+q.id+'">'+esc(tr(q.title))+'</option>').join('')+'</select></label>':'')+
    '<label class="field">'+t('Копировать готовый квиз','Copy a built-in quiz')+'<select class="select" data-change="copy-chapter"><option value="">'+t('Глава','Chapter')+'</option>'+
    chapters.map(c=>'<option value="'+c.id+'">'+esc(tr(c.title))+'</option>').join('')+'</select></label></div>'+
    '<div class="panel stack"><h3>'+t('Вопросы','Questions')+'</h3><div class="editor-list">'+current.questions.map((q,i)=>'<button type="button" data-action="edit-question" data-key="'+i+'" aria-current="'+String(i===selected)+'">'+
       (i+1)+'. '+esc(tr(q.prompt)||t('Новый вопрос','New question'))+'</button>').join('')+'</div>'+
    button(t('Добавить вопрос','Add question'),'add-question','full')+'</div></aside>'+
    '<article class="panel"><div class="eyebrow">'+t('ВОПРОС ','QUESTION ')+(selected+1)+'</div>'+form+'</article>'+
    '<aside class="panel coverage-panel stack"><h3>'+t('Покрытие страниц','Page coverage')+'</h3>'+
    '<label class="field">'+t('Издание','Edition')+'<select class="select" data-change="coverage-book">'+books.map(b=>'<option '+(book.id===b.id?'selected ':'')+'value="'+b.id+'">'+esc(tr(b.author))+'</option>').join('')+'</select></label>'+
    '<label class="field">'+t('Диапазон','Range')+'<select class="select" data-change="coverage-chapter"><option value="all" '+(!ch?'selected':'')+'>'+t('Вся книга','Whole book')+'</option>'+
    chapters.map(c=>'<option '+(c.id===ch?.id?'selected ':'')+'value="'+c.id+'">'+esc(tr(c.title))+'</option>').join('')+'</select></label>'+
    '<p class="muted">'+esc(pagesLabel(range))+' · '+scope.filter(row=>row.count>=2).length+' / '+scope.length+' '+t('страниц покрыто','pages covered')+'</p>'+
    '<div class="coverage">'+scope.map(row=>'<div><span>'+t('Страница ','Page ')+row.page+'</span><span class="'+(row.count>=2?'met':'missing')+'">'+row.count+' / 2</span></div>').join('')+'</div>'+
    '</aside></div><div id="share-result"></div>');
}
function snapshot(form) {
  const f=new FormData(form), q=current.questions[selected];
  const val=name=>String(f.get(name)||'').trim();
  const pair=name=>[val(name+'0'),val(name+'1')];
  current.title=pair('title');
  q.prompt=pair('prompt'); q.tip=pair('tip');q.review=pair('review');
  q.options=q.options.map((_,i)=>pair('answer'+i));q.correct=Number(val('correct'));
  q.pages=Object.fromEntries(['ismail','aivally'].map(book=>[book,val(book).split(/[,\s]+/).filter(Boolean).map(Number)]));
  q.verse=val('verse');q.refs=getRefs(val('refs'));
}
export function editorInput(form) {snapshot(form);dirty=true;}
export function editorSave(form) {
  snapshot(form);
  if(!validateQuiz(current)) {
    setNotice(t('Проверь названия, четыре разных ответа, страницы и ссылки во всех вопросах.','Check titles, four distinct options, pages, and sources in all questions.'));
    return '';
  }
  if(!writeQuiz(current)){setNotice(t('Браузер не сохранил квиз.','Your browser could not save the quiz.'));return '';}
  dirty=false;
  setNotice(t('Квиз сохранён.','Quiz saved.'));
  return current.id;
}
const canSwap=()=>!dirty||confirm(t('Открыть другой квиз? Несохранённые правки будут сброшены.','Open another quiz? Unsaved changes will be discarded.'));
export function editorChange(kind,value) {
  if(kind==='coverage-book')coverageBook=value;
  if(kind==='coverage-chapter')coverageChapter=value;
  if(kind==='edit-quiz'&&value&&canSwap())return value;
  if(kind==='copy-chapter'&&value&&canSwap()) {
    const chapter=chapters.find(c=>c.id===value);
    if(chapter)install({id:'quiz-'+uid(),title:chapter.title,questions:poolFor(['chapter','ismail',value],[])},true);
  }
  return '';
}
function outputFile(quiz) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(cleanQuiz(quiz),null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=quiz.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function editorClick(action,el,rerender) {
  if(action==='edit-question')selected=Number(el.dataset.key);
  else if(action==='add-question') {if(current.questions.length>=70)return;current.questions.push(blank());selected=current.questions.length-1;dirty=true;}
  else if(action==='delete-question') {if(current.questions.length===1)return;current.questions.splice(selected,1);selected=Math.max(0,selected-1);dirty=true;}
  else if(action==='new-quiz') { if(!canSwap())return;install(newQuiz());history.replaceState(null,'',route('editor')); }
  else if(action==='import-quiz') {document.querySelector('[data-quiz-file]').click();return;}
  else if(action==='export-quiz') {const found=drafts().find(q=>q.id===current.id);if(found)outputFile(found);return;}
  else if(action==='share-quiz') {
    const found=drafts().find(q=>q.id===current.id);
    if(!found)return;
    try {
      const token=await encodeShare(found);
      const url=new URL(location.href);url.hash=route('shared',token);
      const box=document.querySelector('#share-result');
      if(box) {
        box.innerHTML='<div class="panel section-panel stack"><label class="field">'+t('Ссылка на квиз','Quiz link')+
          '<input class="input" readOnly value="'+esc(url.href)+'"></label>'+button(t('Скопировать','Copy'),'copy-url','primary','data-url="'+esc(url.href)+'"')+'</div>';
        box.scrollIntoView({block:'nearest'});
      }
    }catch {setNotice(t('Набор слишком большой для ссылки. Поделись JSON.','This set is too large for a link. Share the JSON file.'));}
    return;
  } else return;
  rerender();
}
export async function editorImport(file) {
  if(!file||!canSwap())return false;
  try {
    if(file.size>430000)throw Error();
    const payload=JSON.parse(await file.text());
    if(!validateQuiz(payload))throw Error();
    install({...payload,id:'quiz-'+uid()},true);history.replaceState(null,'',route('editor'));return true;
  } catch {
    setNotice(t('Этот JSON не похож на набор квиза «Сира».','This JSON is not a valid Sira quiz set.'));return false;
  }
}

