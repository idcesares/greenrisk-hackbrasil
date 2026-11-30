import {cases,score,keys} from './engine.mjs';
const $=s=>document.querySelector(s), fmt=(x,d)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const labels={specificity:'Especificidade',commitment:'Compromisso',sentiment_asymmetry:'Assimetria de tom',netzero:'Sinal de net zero'};
const terms={Low:'Baixo',Medium:'Médio',Moderate:'Moderado',Elevated:'Elevado',High:'Alto'};
const all=cases.map(c=>({ ...c, ...score(c.inputs) }));
const boxes=$('#cases');
boxes.innerHTML=all.map((c,i)=>`<article><div class="eyebrow">CASO 0${i+1}</div><h2>${c.title}</h2><blockquote>“${c.quote}”</blockquote><div class="big"><strong>${fmt(c.value,2)}</strong><span> / 100</span></div><div class="bar" aria-hidden="true"><i style="width:${c.value}%"></i></div><button type="button" data-i="${i}" aria-controls="trace" aria-pressed="false">Ver regras</button></article>`).join('');
$('.result').id='trace';
let active=0;
function select(i,announce=false){
  active=i;
  const c=all[i];
  for(const b of boxes.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.i===i));
  $('#title').textContent=c.title;
  $('#review').textContent=c.review;
  $('#specificity').value=c.inputs[0];
  render(c);
  if(announce){$('#title').tabIndex=-1;$('#title').focus();}
}
function render(c){
  $('#live-score').textContent=fmt(c.value,2)+' / 100';
  $('#signals').innerHTML='<h3>Sinais de entrada <small>(0 a 1)</small></h3><dl>'+keys.map((k,j)=>`<div><dt>${labels[k]}</dt><dd>${fmt(c.inputs[j],2)}</dd></div>`).join('')+'</dl>';
  $('#rules').innerHTML='<h3>Regras acionadas</h3><ul>'+c.trace.map(r=>`<li><b>${r.id}</b><span>${r.terms.map(([k,t])=>labels[k]+' '+terms[t].toLowerCase()).join(' + ')} → risco ${terms[r.risk].toLowerCase()}</span><strong>${fmt(r.fire*100,0)}%</strong></li>`).join('')+'</ul><p class="fine">% indica força de ativação da regra, não probabilidade de fraude.</p>';
}
$('#specificity').addEventListener('input',e=>{
  const inputs=[...cases[active].inputs];inputs[0]=Number(e.target.value);
  render({inputs,...score(inputs)});
});
boxes.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.i,true)});
select(0);
