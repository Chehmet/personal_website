import * as cloud from './cloud.js';
import { captchaField,captchaToken,captchaError,resetCaptcha } from './captcha.js';
import { books,chapters } from './content.js';
import { questions } from './questions.js';
import { page,heading,links,verseBlock,empty } from './pages.js';
import { drafts,poolFor,randomRounds } from './quiz-core.js';
import { option } from './quiz.js';
import { esc,t,tr,route,anchor,button,setNotice } from './ui.js';

let game=null, pollTimer, pollSequence=0, managedCode='', waitingEmail='', inFlight=false, aids={};
const address = hash => {const url=new URL(location.href);url.hash=hash;url.search='';return url.href;};
const errorText = error => {
  const map={
    sign_in_required:['Ведущей нужно войти по почте.','The host must sign in by email.'],
    no_players:['Подожди, пока кто-нибудь присоединится.','Wait for someone to join.'],
    nickname_taken:['Такой ник уже используется.','That nickname is already in use.'],
    game_started:['Игра уже началась.','The game has already started.'],
    room_unavailable:['Комната недоступна. Проверь код или попроси новую ссылку.','This room is unavailable. Check the code or ask for a new link.'],
    round_closed:['Этот вопрос уже закрыт.','This question has closed.'],
    room_full:['В комнате больше нет мест.','This room is full.'],
    room_limit:['Слишком много открытых комнат.','Too many rooms are open.'],
    invalid_questions:['Проверь формулировки, варианты и источники в квизе.','Check the quiz questions, options, and sources.']
  };
  const code=Object.keys(map).find(x=>error?.message?.includes(x));
  return code?tr(map[code]):t('Действие не выполнено. Проверь подключение и попробуй ещё раз.','That action did not finish. Check your connection and try again.');
};
const input=(name,placeholder,type='text',extra='')=>'<input class="input" type="'+type+'" name="'+name+'" placeholder="'+esc(placeholder)+'" required '+extra+'>';
const submit=(name)=>'<button class="button primary" type="submit">'+esc(name)+'</button>';
const selections = () => [
  ...books.flatMap(book=>chapters.map(ch=>({parts:['chapter',book.id,ch.id],name:ch.title.map((title,i)=>title+' · '+book.author[i])}))),
  {parts:['theme','women'],name:['Женщины Корана и сиры','Women in the Quran and Sira']},
  {parts:['theme','prophets'],name:['Пророки в Коране','Prophets in the Quran']},
  ...drafts().map(x=>({parts:['custom',x.id],name:x.title}))
];
const roomTitle = parts=> {
  const [kind,x,y]=parts;
  if(kind==='custom')return drafts().find(q=>q.id===x)?.title;
  if(kind==='chapter')return chapters.find(ch=>ch.id===y)?.title;
  return x==='women'?['Женщины Корана и сиры','Women in the Quran and Sira']:['Пророки в Коране','Prophets in the Quran'];
};
const invite=(url,code='')=>'<div class="qr-layout"><canvas class="qr-canvas" data-qr="'+esc(url)+'" aria-label="'+t('QR-код квиза','Quiz QR code')+'"></canvas><div>'+
  (code?'<div class="room-code">'+esc(code)+'</div>':'')+
  '<div class="actions">'+button(t('Скопировать ссылку','Copy link'),'copy-url','compact','data-url="'+esc(url)+'"')+'</div></div></div>';
export function roomPage(parts) {
  const code=parts[0]==='join'?String(parts[1]||'').toUpperCase():'';
  if(game&&game.code===code)return page(renderGame(game));
  const offer=parts.length&&!code?parts:['chapter','ismail','hijra'];
  const solo=address(route('play',...offer));
  const options=selections();
  return page(heading(t('Квиз с друзьями','Quiz with friends'))+
    (!cloud.enabled?'<div class="room-grid"><div class="panel tinted"><h2>'+t('QR для самостоятельной игры','QR for individual play')+'</h2><p class="section-panel">'+
      t('Каждый проходит этот квиз в своём темпе.','Everyone takes this quiz at their own pace.')+'</p>'+
      '<label class="field section-panel">'+t('Квиз','Quiz')+'<select class="select" data-change="offline-qr">'+options.filter(o=>o.parts[0]!=='custom').map(o=>'<option value="'+o.parts.join('/')+'" '+(o.parts.join('/')===offer.join('/')?'selected':'')+'>'+esc(tr(o.name))+'</option>').join('')+'</select></label>'+
      (offer[0]==='custom'?'<p class="section-panel">'+anchor(t('Поделиться своим квизом','Share a custom quiz'),route('editor',offer[1]),'compact')+'</p>':invite(solo))+'</div>'+
      '<div class="panel"><h2>'+t('Комната с ведущей','Hosted room')+'</h2><p class="section-panel">'+
      t('Совместная игра, ники и общий результат появятся после подключения Supabase владельцем сайта.','Live play, nicknames, and a shared score appear after the site owner connects Supabase.')+'</p></div></div>':
      '<div class="room-grid">'+(cloud.account()?hostCard(options,offer):loginCard())+joinCard(code)+'</div>'));
}
const hostCard=(options,offer)=>'<div class="panel tinted stack"><h2>'+t('Открыть комнату','Open a room')+'</h2><p class="muted">'+esc(cloud.account()?.email)+'</p>'+
  '<form class="room-form" data-form="room-create"><label class="field">'+t('Квиз','Quiz')+'<select class="select" name="quiz">'+
  options.map(o=>'<option value="'+esc(o.parts.join('/'))+'" '+(o.parts.join('/')===offer.join('/')?'selected':'')+'>'+esc(tr(o.name))+'</option>').join('')+
  '</select></label>'+submit(t('Создать комнату','Create room'))+'</form>'+button(t('Выйти','Sign out'),'room-signout','compact')+'</div>';
const loginCard=()=>'<div class="panel tinted stack"><h2>'+t('Я ведущая','I’m the host')+'</h2>'+
  '<form class="room-form" data-form="room-email"><label class="field">'+t('Почта','Email')+
  input('email','you@example.com','email','autocomplete="email" value="'+esc(waitingEmail)+'"')+'</label>'+captchaField()+submit(t('Получить ссылку','Send sign-in link'))+'</form>'+
  (waitingEmail?'<form class="room-form" data-form="room-code"><label class="field">'+t('Код из письма','Code from email')+
    input('token','123456','text','inputmode="numeric" maxlength="10"')+'</label>'+submit(t('Войти по коду','Sign in with code'))+'</form>':'')+'</div>';
const joinCard=(code)=>'<div class="panel stack"><h2>'+t('Я игрок','I’m a player')+'</h2><form class="room-form" data-form="room-join">'+
  '<label class="field">'+t('Код комнаты','Room code')+input('code','40A48F12','text','pattern="[a-fA-F0-9]{8}" maxlength="8" value="'+esc(code)+'"')+'</label>'+
  '<label class="field">'+t('Ник','Nickname')+input('nick',t('Например, Марьям','For example, Maryam'),'text','maxlength="24"')+'</label>'+
  captchaField(!cloud.identity())+submit(t('Присоединиться','Join room'))+'</form></div>';
function renderGame(g) {
  const title=tr(g.title), code=g.code;
  const bar=heading(title,t('Комната ','Room ')+code);
  const exit=anchor(t('К списку квизов','All quizzes'),route('quizzes'),'compact');
  if(g.phase==='lobby') {
    return bar+'<div class="room-grid"><div class="panel tinted"><h2>'+t('Пригласи друзей','Invite friends')+'</h2>'+invite(address(route('room','join',code)),code)+'</div>'+
      '<div class="panel stack"><h2>'+t('Игроки','Players')+'</h2>'+
      (g.players.length?'<ul>'+g.players.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>':empty(t('Ждём игроков.','Waiting for players.')))+
      (g.host?button(t('Начать игру','Start the game'),'room-next','primary',g.players.length?'':'disabled'):'<p>'+t('Ведущая скоро начнёт игру.','The host will start the game shortly.')+'</p>')+exit+'</div></div>';
  }
  if(g.phase==='finished') {
    return bar+'<div class="room-grid"><div class="panel"><h2>'+t('Результаты','Results')+'</h2>'+
      '<ol class="people-list">'+g.leaderboard.map(p=>'<li><strong>'+esc(p.nickname)+'</strong><p>'+p.score+' / '+g.total+'</p></li>').join('')+'</ol>'+exit+'</div>'+
      '<div class="panel"><h2>'+t('Разбор','Review')+'</h2>'+g.results.map(r=>'<details class="reveal item-row"><summary>'+esc(tr(r.prompt))+'</summary><p>'+esc(tr(r.review))+'</p>'+links(r.refs)+'</details>').join('')+'</div></div>';
  }
  const r=g.phase==='question'?g.question:g.distribution;
  const show=g.phase==='reveal';
  const aid=aids.key===g.code+'-'+g.round?aids:{};
  const needsAid=!show&&!g.host&&g.pick===null;
  const removed=aid.removed||[];
  return bar+'<div class="quiz-grid"><div class="panel quiz-main"><div class="quiz-head"><span>'+t('Вопрос ','Question ')+(g.round+1)+' / '+g.total+'</span>'+
    '<span>'+g.answered+' / '+g.players.length+' '+t('ответили','answered')+'</span></div><h2 class="quiz-question">'+esc(tr(r.prompt))+'</h2>'+
    '<div class="options">'+r.options.map((val,i)=>option(tr(show?val.label:val),i,show&&r.answer===i?'right':g.pick===i?'selected':needsAid&&removed.includes(i)?'removed':'',
      'data-room-choice="" '+(g.host||show||g.pick!==null||removed.includes(i)?'disabled':'')+' aria-pressed="'+(g.pick===i)+'"')).join('')+'</div>'+
    (show?'<div class="quiz-review"><p>'+esc(tr(r.review))+'</p>'+links(r.refs)+'</div>':'')+
    '<div class="quiz-actions">'+exit+(needsAid?'<div class="actions">'+button(t('Подсказка','Hint'),'room-hint','soft',aid.tip||aid.letter?'disabled':'')+button('50/50','room-half','',removed.length?'disabled':'')+'</div>':'')+(g.host?button(show?(g.round+1===g.total?t('Завершить игру','Finish game'):t('Следующий вопрос','Next question')):t('Показать ответы','Reveal answers'),'room-next','primary'):'')+
    (!g.host&&!show&&g.pick!==null?'<p>'+t('Ответ отправлен.','Answer submitted.')+'</p>':'')+'</div></div>'+
    '<aside class="stack">'+(show?(r.verse?verseBlock(r.verse):'')+'<div class="panel"><h3>'+t('Как ответили','Answer breakdown')+'</h3><ul>'+
      r.options.map(o=>'<li>'+esc(tr(o.label))+' · '+o.count+'</li>').join('')+'</ul></div>':needsAid&&(aid.tip||aid.letter)?'<div class="panel tinted"><h3>'+t('Подсказка','Hint')+'</h3><p class="section-panel">'+esc(aid.tip?tr(aid.tip):t('Верный вариант начинается на «'+tr(aid.letter)+'».','The correct option starts with “'+tr(aid.letter)+'”.'))+'</p></div>':'')+'</aside></div>';
}
function resetRoom(code='') {
  clearTimeout(pollTimer);pollSequence++;game=null;managedCode=code;
}
export function stopRoom() {resetRoom();}
export function monitorRoom(parts,rerender) {
  const code=parts[0]==='join' ? String(parts[1]||'').toUpperCase() : '';
  if(!cloud.enabled||!cloud.identity()||!/^([A-F0-9]{8})$/.test(code)){if(managedCode)resetRoom();return;}
  if(code===managedCode)return;
  resetRoom(code);
  const serial=pollSequence;
  async function poll() {
    try {
      const updated=await cloud.rpc('room_state',{p_code:code});
      if(serial!==pollSequence)return;
      if(JSON.stringify(game)!==JSON.stringify(updated)){game=updated;rerender();}
    } catch(error) {
      if(serial!==pollSequence)return;
      if(error?.message?.includes('room_unavailable')){
        if(game){game=null;rerender();setNotice(errorText(error));}
        return;
      }
    }
    if(serial===pollSequence)pollTimer=setTimeout(poll,1600);
  }
  void poll();
}
async function updateGame() {if(game)game=await cloud.rpc('room_state',{p_code:game.code});}
export async function roomForm(form, rerender, navigate) {
  if (inFlight)return;
  inFlight=true;const f=new FormData(form);const val=k=>String(f.get(k)||'').trim(); const kind=form.dataset.form;
  const target=form.querySelector('button[type=submit]'); if(target)target.disabled=true;
  try {
    if(kind==='room-join'){
      const code=val('code').toUpperCase();
      await cloud.guest(captchaToken(form));
      await cloud.rpc('join_room',{p_code:code,p_nickname:val('nick')});
      game=await cloud.rpc('room_state',{p_code:code});
      navigate(route('room','join',code));
      if(managedCode===code){managedCode='';monitorRoom(['join',code],rerender);}
    } else if(kind==='room-email'){
      waitingEmail=val('email');
      const url=new URL(location.href);url.search='';url.hash=route('room');
      await cloud.sendSignInEmail(waitingEmail,url.href,captchaToken(form));
      setNotice(t('Открой письмо в этом браузере.','Open the email in this browser.'));rerender();
    } else if(kind==='room-code'){
      await cloud.verifyCode(waitingEmail,val('token'));waitingEmail='';rerender();
    } else if(kind==='room-create'){
      const parts=val('quiz').split('/');
      const pool=poolFor(parts,drafts(),questions);
      if(!pool.length)throw new Error('invalid_questions');
      const packed=randomRounds(pool).map(({q,choices})=>({
        prompt:q.prompt,options:choices.map(i=>q.options[i]),answer:choices.indexOf(q.correct),review:q.review,refs:q.refs,verse:q.verse,tip:q.tip
      }));
      const code=await cloud.rpc('create_room',{p_title:roomTitle(parts),p_questions:packed});
      game=await cloud.rpc('room_state',{p_code:code});
      navigate(route('room','join',code));
    }
  }catch(error) {
    setNotice(captchaError(error)||errorText(error));resetCaptcha(form);
  }finally {inFlight=false;if(target?.isConnected)target.disabled=false;}
}
export async function roomClick(action,el,rerender) {
  if(inFlight)return;
  inFlight=true;
  try {
    if(action==='room-signout') {await cloud.signout();resetRoom();}
    else if(action==='room-next'&&game){
      await cloud.rpc('advance_room',{p_code:game.code,p_phase:game.phase,p_round:game.round});
      await updateGame();
    } else if((action==='room-half'||action==='room-hint')&&game){
      const key=game.code+'-'+game.round;
      const values=await cloud.rpc('room_assist',{p_code:game.code,p_round:game.round,p_kind:action==='room-half'?'half':'hint'});
      aids={...(aids.key===key?aids:{}),...values,key};
    } else if(action==='choose'&&game&&el.dataset.roomChoice!==undefined){
      await cloud.rpc('answer',{p_code:game.code,p_round:game.round,p_choice:Number(el.dataset.choice)});
      await updateGame();
    }
    rerender();
  }catch(error){setNotice(errorText(error));}
  finally {inFlight=false;}
}
export async function consumeEmail() {
  if(!cloud.enabled)return false;
  const found=cloud.emailLink(location.href);
  if(!found)return false;
  history.replaceState(null,'',found.address);
  try {await cloud.signInFromLink(found.code);return true;}
  catch(error){setNotice(errorText(error));return false;}
}

