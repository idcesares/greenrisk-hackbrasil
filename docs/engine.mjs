// Browser port of GreenRisk's frozen Mamdani layer; Apache-2.0 upstream.
import rules from './rules.mjs';
export const keys=['specificity','commitment','sentiment_asymmetry','netzero'];
const inMF={Low:[0,0,.4],Medium:[.2,.5,.8],High:[.6,1,1]};
const outMF={Low:[0,0,30],Moderate:[15,35,55],Elevated:[45,65,85],High:[70,100,100]};
const base=Array.from({length:1001},(_,i)=>i/10);
function tri(x,[a,b,c]) {
  if(x===b)return 1;
  if(x<=a||x>=c)return 0;
  return x<b?(x-a)/(b-a):(c-x)/(c-b);
}
export function score(inputs){
  if(!Array.isArray(inputs)||inputs.length!==4||inputs.some(v=>!Number.isFinite(v)||v<0||v>1))throw new TypeError('Quatro sinais numéricos entre 0 e 1.');
  const trace=rules.map(([id,terms,risk,note])=>({
    id,terms,risk,note,fire:Math.min(...terms.map(([key,l])=>tri(inputs[keys.indexOf(key)],inMF[l])))
  })).filter(x=>x.fire>1e-6).sort((a,b)=>b.fire-a.fire);
  const heights=Object.fromEntries(Object.keys(outMF).map(k=>[k,0]));
  for(const r of trace)heights[r.risk]=Math.max(heights[r.risk],r.fire);
  const xs=[...base];
  for(const [k,[a,b,c]] of Object.entries(outMF)){
    const h=heights[k];if(h>0){xs.push(a+h*(b-a),c-h*(c-b));}
  }
  xs.sort((a,b)=>a-b);
  const y=x=>Math.max(...Object.entries(outMF).map(([k,m])=>Math.min(heights[k],tri(x,m))));
  let area=0,moment=0,l=0,yl=y(l);
  for(const x of xs.slice(1)){
    const yr=y(x), d=x-l;
    area+=d*(yl+yr)/2;
    moment+=l*d*(yl+yr)/2+d*d*(yl+2*yr)/6;
    l=x;yl=yr;
  }
  return {value:Math.round(moment/area*100)/100,trace};
}
export const cases=[
  {title:'Promessa vaga',quote:'Vamos zerar nossas emissões e liderar a transição verde.',inputs:[.08,.93,.76,.95],review:'Peça ano-base, prazo, escopos cobertos e plano de redução.'},
  {title:'Meta com referência',quote:'Até 2030, reduziremos em 45% as emissões dos escopos 1 e 2 ante 2022. A série comparável consta na Tabela 4 do inventário.',inputs:[.95,.93,.22,.13],review:'Confira se a referência existe, quais escopos foram excluídos e se a série é comparável.'}
];
