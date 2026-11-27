import { questions,thematicIds } from './questions.js';
import { read,save } from './ui.js';

export const contains = (array, id) => array.find(q=>q.id===id);
export function shuffle(items,random=Math.random) {
  const output=[...items];
  for(let i=output.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [output[i],output[j]]=[output[j],output[i]];
  }
  return output;
}
export const randomRounds = qs => shuffle(qs).map(q=>({q,choices:shuffle(q.options.map((_,i)=>i))}));
export const cleanQuiz = q => ({
  id:String(q.id), title:[...(q.title||[])], questions:(q.questions||[]).map(x=>({...x}))
});
const approvedSource=url=>/^https:\/\/(?:quran\.com\/[0-9]+(?:\/[0-9]+(?:-[0-9]+)?)?|sunnah\.com\/(?:bukhari|muslim):[0-9]+[a-z]?|hadithunlocked\.com\/ibnhisham:[0-9]+)$/.test(url);
function validPair(x,max,required=true) {
  return Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string'&&y.length<=max)&&(!required||x[0].trim().length>0);
}
export function validateQuiz(quiz) {
  if(!quiz || typeof quiz.id!=='string'||!/^[-a-z0-9]{1,80}$/.test(quiz.id)||!validPair(quiz.title,150)||
    !Array.isArray(quiz.questions)||quiz.questions.length<1||quiz.questions.length>70)return false;
  const used = new Set();
  return quiz.questions.every(q=>{
    if(!q||typeof q.id!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(q.id)||used.has(q.id)||!validPair(q.prompt,500)||
      !validPair(q.review,2000,false)||q.tip&&!validPair(q.tip,700,false)||
      !Array.isArray(q.options)||q.options.length!==4||!q.options.every(v=>validPair(v,280))||
      new Set(q.options.map(v=>v[0].trim().toLocaleLowerCase())).size!==4||
      !Number.isInteger(q.correct)||q.correct<0||q.correct>=4||
      !Array.isArray(q.refs)||q.refs.length>8||!q.refs.every(ref=>ref&&typeof ref.url==='string'&&approvedSource(ref.url)&&validPair(ref.label,120))||
      !q.pages||typeof q.pages!=='object'||!['ismail','aivally'].every(book=>Array.isArray(q.pages[book])&&q.pages[book].length<=12&&q.pages[book].every(p=>Number.isInteger(p)&&p>0&&p<=400))) return false;
    if(q.verse&& (typeof q.verse!=='string'||!(/^\d{1,3}:\d{1,3}$/.test(q.verse))))return false;
    used.add(q.id);return true;
  });
}
export const drafts = () => {
  const data=read('drafts',[]);
  return Array.isArray(data)?data.filter(validateQuiz):[];
};
export function writeQuiz(quiz) {
  if(!validateQuiz(quiz))return false;
  return save('drafts',[cleanQuiz(quiz),...drafts().filter(x=>x.id!==quiz.id)]);
}
export function poolFor(parts,custom=drafts(),bank=questions) {
  const [kind,x,y]=parts;
  if(kind==='chapter') {
    const topical=bank.filter(q=>q.chapter===y);
    const sourced=topical.filter(q=>q.pages?.[x]?.length);
    return sourced.length>=2?sourced:topical;
  }
  if(kind==='theme')return (Object.hasOwn(thematicIds,x)?thematicIds[x]:[]).map(id=>contains(bank,id)).filter(Boolean);
  if(kind==='custom')return (custom.find(quiz=>quiz.id===x)?.questions||[]);
  return [];
}
export function coverageFor(book,range,items) {
  const counts=new Map();
  const distinct=new Map(items.map(q=>[q.id||Symbol(),q]));
  for(const q of distinct.values())for(const p of new Set(q.pages?.[book]||[]))counts.set(p,(counts.get(p)||0)+1);
  return Array.from({length:range[1]-range[0]+1},(_,i)=>({page:i+range[0],count:counts.get(i+range[0])||0}));
}
const b64 = bytes => {
  let text='';
  for(let i=0;i<bytes.length;i+=8000)text+=String.fromCharCode(...bytes.slice(i,i+8000));
  return btoa(text).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
};
export async function encodeShare(quiz) {
  if(!validateQuiz(quiz))throw new Error('invalid_quiz');
  const json=JSON.stringify(cleanQuiz(quiz));
  const stream=new Blob([json]).stream();
  if(typeof CompressionStream==='undefined') {
    const token='u'+b64(new TextEncoder().encode(json));
    if(token.length>26000)throw new Error('link_too_long');
    return token;
  }
  const token='z'+b64(new Uint8Array(await new Response(stream.pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  if(token.length>26000)throw new Error('link_too_long');
  return token;
}
export async function decodeShare(token) {
  if(typeof token!=='string'||token.length>26000||!(/^[uz][-\w]+$/.test(token)))throw new Error('invalid_link');
  const bytes=Uint8Array.from(atob(token.slice(1).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream();
  const decoded=token[0]==='z'?stream.pipeThrough(new DecompressionStream('gzip')):stream;
  const reader=decoded.getReader();
  const decoder=new TextDecoder();
  let json='', consumed=0;
  try {
    for(;;) {
      const {done,value}=await reader.read();
      if(done) break;
      consumed+=value.length;
      if(consumed>430000)throw new Error('invalid_link');
      json+=decoder.decode(value,{stream:true});
    }
    json+=decoder.decode();
  } catch(error) {
    await reader.cancel().catch(()=>{}); throw error;
  }
  const quiz=JSON.parse(json);
  if(!validateQuiz(quiz))throw new Error('invalid_quiz');
  return cleanQuiz(quiz);
}

