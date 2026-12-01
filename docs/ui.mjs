import {score} from './engine.mjs';
import {contrast,corpus} from './data.mjs';

const $=(s,r=document)=>r.querySelector(s);
const nf=(x,d=0)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const CUT=50;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Conteúdo. Traduções e marcações são editoriais; sinais e escores vêm de data.mjs.
   [p|texto] = só promessa, [e|texto] = dá para conferir, [x|nome] = nome oculto. */
const story={
  'GW-003':{
    text:'O ESG, e a sustentabilidade em seu sentido mais amplo, é [p|da maior importância] para a [x|DWS]. Isso decorre das obrigações fiduciárias centrais para nós como gestora de ativos. E a sustentabilidade é um dos nossos [p|quatro valores fundamentais] na [x|DWS]. Como empresa, colocamos o ESG [p|no centro de tudo o que fazemos]. Nosso objetivo é nos tornar [p|a principal gestora de ativos ESG] e referência de pensamento, aplicando princípios de [p|“ESG em primeiro lugar”] na atuação fiduciária e corporativa.',
    read:'Muita promessa, quase nenhum detalhe. Não há prazo, número ou meta para conferir.',
    name:'DWS',what:'Gestora de ativos',
    after:'Em 2023, a SEC, reguladora do mercado americano, anunciou uma penalidade de US$ 19 milhões à unidade americana da DWS por declarações enganosas sobre o uso de ESG nos investimentos.',
    link:['https://www.sec.gov/newsroom/press-releases/2023-194','Comunicado da SEC'],
    caveat:'A decisão trata da conduta da empresa, e não deste parágrafo isolado.',
    lesson:'Sem detalhe, não há como conferir.'},
  'RD-004':{
    text:'A [x|Ørsted] se comprometeu a reduzir a intensidade de emissões de gases de efeito estufa de sua produção de energia em [e|96% até 2023], tendo [e|2006 como ano-base]. Isso equivale a gerar eletricidade com intensidade de carbono de [e|20 gramas de CO₂ equivalente por quilowatt-hora] até 2023. A meta foi [e|aprovada oficialmente pela Science Based Targets initiative]. A [x|Ørsted] já reduziu a intensidade de suas emissões em [e|67% desde 2006]. Reduzimos o consumo de carvão em nossas usinas em [e|82% desde 2006] e devemos eliminá-lo por completo [e|até 2023].',
    read:'Também é uma promessa forte. Mas tem prazo, ponto de partida, número e validação externa.',
    name:'Ørsted',what:'Empresa de energia',
    after:'O trecho vem de um estudo de caso da Science Based Targets initiative. Na pesquisa, ele serve de referência de texto detalhado.',
    link:['https://sciencebasedtargets.org/companies-taking-action/case-studies/orsted','Estudo de caso da SBTi'],
    caveat:'O escore avalia o texto. Ele não confirma que a meta foi cumprida.',
    lesson:'Prometer alto não é o problema. O problema é prometer sem caminho.'},
  'GW-004':{
    text:'Nosso objetivo é ser a [p|principal empresa automotiva também em termos ecológicos] [e|até 2018]. Para isso, aprovamos no fim de [e|2013] a estratégia ambiental do Grupo, que abrange todas as nossas atividades de proteção ambiental. A estrutura modular dessa estratégia tem foco na cadeia de valor e envolve todas as áreas. Definimos [p|metas ambiciosas e mensuráveis] e as perseguimos de forma sistemática. Isso inclui reduzir as emissões de CO₂ da nossa frota europeia de carros novos para [e|95 g de CO₂/km até 2020] e projetar cada nova geração para ser [e|10 a 15% mais eficiente] que a anterior, para nos colocar [p|na vanguarda dos produtos ambientalmente corretos].',
    read:'Há promessas vagas, mas também datas e números. Para o GreenRisk, este trecho pode esperar.',
    name:'Volkswagen',what:'Montadora, relatório anual de 2014',
    after:'Em 2015, a EPA, agência ambiental americana, notificou a Volkswagen por carros a diesel com um dispositivo que burlava testes de emissões. O poluente em questão era o NOx.',
    link:['https://www.epa.gov/vw/learn-about-volkswagen-violations','Página da EPA sobre o caso'],
    caveat:'O parágrafo fala de CO₂ na Europa; a notificação, de NOx nos Estados Unidos. Ela não declarou falso este parágrafo.',
    lesson:'O texto não mostra o que ficou fora dele. Por isso, alguém precisa decidir.'},
};
const order=['GW-003','RD-004','GW-004'];
const byId=Object.fromEntries(contrast.map(c=>[c.id,{...c,...score(c.inputs)}]));
const state={picks:{},train:{i:0,ans:null},map:[byId['GW-003'].inputs[0],byId['GW-003'].inputs[1]],won:false,read:100,fid:'GW-003',ans:{},dec:'',role:0};

let mk=0;
const markup=(t,open)=>{mk=0;return t.replace(/\[([pex])\|([^\]]+)\]/g,(_,k,s)=>k==='x'?`<span class="redact" aria-hidden="true">${'x'.repeat(s.length)}</span><span class="vh">nome oculto</span>`:open?`<mark class="${k==='p'?'pm':'ev'}" style="--i:${mk++}">${s}</mark>`:s);};
const meter=(v,label,color)=>`<div><dt>${label}</dt><dd><i style="--v:${v*100}%;--c:${color}"></i></dd></div>`;
const track=v=>`<div><div class="track"><b style="--v:${v}%"></b></div><div class="ends"><span>Pode esperar</span><span>Olhar primeiro</span></div></div>`;
const said=id=>id in state.picks?(state.picks[id]?'Investigar primeiro':'Deixar para depois'):'Sem escolha';

/* Cenas */
const train=[
  ['Um futuro verde para todos.',false,'É só promessa.','Não há número, prazo ou responsável. O que você conferiria?'],
  ['Vamos cortar 45% das emissões até 2030, em relação a 2022.',true,'Dá para conferir.','Ainda é uma promessa, mas tem número, prazo e ponto de partida.'],
  ['Estamos comprometidos com as melhores práticas ambientais.',false,'É só promessa.','Parece sério, mas não diz qual prática, onde ou desde quando.'],
];
const roles=[
  ['Jornalista','Recebe um relatório de 200 páginas na véspera da matéria.','Começa pelos trechos com mais promessa e menos detalhe, e já chega à empresa com perguntas prontas.'],
  ['Pesquisa','Quer comparar a linguagem climática de muitas empresas.','Aplica sempre as mesmas regras abertas. Outra pessoa pode repetir a análise.'],
  ['Banco','Avalia um pedido de crédito verde.','Pede evidência dos trechos sinalizados antes de aprovar, e guarda o registro.'],
  ['Órgão público','Tem mais denúncias do que equipe.','Ordena a leitura inicial e registra por que um caso veio antes do outro.'],
];
const Q={
  spLow:'Há prazo, ano-base e escopo?',
  data:'Os dados estão disponíveis?',
  spHigh:'Alguém de fora verificou os números?',
  omit:'O relatório conta o que ficou fora?',
  commit:'Há responsável, orçamento e plano?',
};
const questions=c=>c.inputs[0]<.5?['spLow','data','commit']:['spHigh','omit','commit'];
const answers=['Sim','Não','Não sei'];
const decisions=['Aprofundar a investigação','Pedir evidências','Encerrar o caso'];

function recordText(){
  const c=byId[state.fid],a=state.ans[state.fid]??{};
  return `REGISTRO DE DECISÃO, ${new Date().toLocaleDateString('pt-BR')}\nTrecho: ${c.company} (${c.id})\nEscore de triagem: ${nf(c.value,1)} de 100\nRegras: ${c.trace.map(r=>r.id).join(', ')}\n${questions(c).map(q=>`${Q[q]} ${a[q]??'Sem resposta'}`).join('\n')}\nDecisão humana: ${state.dec||'Pendente'}\nInstrumento: rulebase-locked-v1, GreenRisk 333ad548`;
}

const scenes=[
  {id:'capa',ch:0,dark:1,next:'Começar',html:()=>`<div class="scene two cover"><div style="display:grid;gap:26px"><h1 tabindex="-1">Promessa<br>ou prova?</h1><p class="lead mute">Uma investigação curta sobre o que as empresas dizem do clima, e sobre como decidir o que checar primeiro.</p></div><div class="sheet"><p><mark class="pm">Vamos liderar a transição verde</mark> e construir <mark class="pm">um futuro sustentável</mark>.</p><p><mark class="ev">Até 2030</mark>, reduziremos <mark class="ev">45% das emissões</mark> em relação a <mark class="ev">2022</mark>.</p><p class="key">Exemplos fictícios</p></div></div>`},
  {id:'problema',ch:0,dark:1,html:()=>`<div class="scene two"><div style="display:grid;gap:20px"><h2 tabindex="-1">De cada 100 alegações ambientais, 53 são vagas, enganosas ou sem fundamento.</h2><p class="lead mute">É o que a Comissão Europeia encontrou na União Europeia. Consumo, investimento e política pública se apoiam nesses textos.</p><p class="small mute"><a href="https://environment.ec.europa.eu/topics/circular-economy/green-claims_en">Fonte</a></p></div><div class="hundred" role="img" aria-label="53 de 100 quadrados destacados">${Array.from({length:100},(_,i)=>`<i class="${i<53?'on':''}" style="--i:${i}"></i>`).join('')}</div></div>`},
  {id:'missao',ch:0,dark:1,next:'Aceitar a missão',html:()=>`<div class="scene" style="max-width:820px"><h2 tabindex="-1">São milhares de páginas. Ninguém consegue checar tudo.</h2><p class="lead" style="max-width:44ch">Hoje a investigação é sua. Três trechos reais chegaram à sua mesa, com o nome da empresa coberto.</p><p class="lead mute" style="max-width:44ch">Em cada um, você decide: investigar primeiro ou deixar para depois. Em seguida, o GreenRisk mostra a leitura dele.</p></div>`},

  {id:'treino',ch:1,ready:()=>state.train.i===train.length-1&&state.train.ans!==null,html:()=>{const {i,ans}=state.train,t=train[i];return `<div class="scene center"><h2 tabindex="-1">Aquecimento: dá para conferir?</h2><p class="mute">Frase fictícia ${i+1} de ${train.length}</p><div class="card"><p>${ans===null?t[0]:`<mark class="${t[1]?'ev':'pm'}">${t[0]}</mark>`}</p>${ans===null?'':`<p class="fb" role="status"><b>${ans===t[1]?'Isso.':'Olhe de novo.'} ${t[2]}</b> ${t[3]}</p>`}</div><div class="row">${ans===null?'<button type="button" data-t="0">É só promessa</button><button type="button" data-t="1">Dá para conferir</button>':i<train.length-1?'<button type="button" data-tn>Próxima frase</button>':'<p class="verdict">Pronto. Agora, os trechos reais.</p>'}</div></div>`;},
    click:b=>{if(b.dataset.t){state.train.ans=b.dataset.t==='1';return true;}if('tn' in b.dataset){state.train={i:state.train.i+1,ans:null};return true;}}},

  ...order.flatMap((id,n)=>[
    {id:`trecho-${n+1}`,ch:2,ready:()=>id in state.picks,html:()=>`<div class="scene" style="max-width:860px"><h2 tabindex="-1">Trecho ${n+1}: o que você faz?</h2><div class="sheet"><p>${markup(story[id].text,false)}</p></div><div class="row act"><button type="button" ${state.picks[id]===false?'class="alt"':''} data-p="1" aria-pressed="${state.picks[id]===true}">Investigar primeiro</button><button type="button" ${state.picks[id]===true?'class="alt"':''} data-p="0" aria-pressed="${state.picks[id]===false}">Deixar para depois</button></div></div>`,
      click:b=>{if(b.dataset.p){state.picks[id]=b.dataset.p==='1';go(1);}}},
    {id:`leitura-${n+1}`,ch:2,html:()=>{const c=byId[id],hi=c.value>=CUT,agree=id in state.picks?state.picks[id]===hi:null;return `<div class="scene"><h2 tabindex="-1">O que o GreenRisk percebe</h2><div class="two"><div class="sheet marked"><p>${markup(story[id].text,true)}</p><p class="key"><mark class="pm">só promessa</mark><mark class="ev">dá para conferir</mark><span>Tradução e marcas editoriais. Escore calculado no original em inglês.</span></p></div><div style="display:grid;gap:20px"><dl class="meter">${meter(c.inputs[1],'Força da promessa','var(--ink)')}${meter(c.inputs[0],'Nível de detalhe','var(--ev-deep)')}</dl><div><p class="score"><b data-count="${c.value}">${nf(c.value)}</b><span class="mute">de 100</span></p></div>${track(c.value)}<p>${story[id].read}</p><p class="verdict">${agree===null?'Você ainda não escolheu.':agree?'Você e o GreenRisk concordaram.':'Você e o GreenRisk discordaram.'}</p></div></div></div>`;}},
    {id:`revelacao-${n+1}`,ch:2,dark:1,html:()=>{const s=story[id];return `<div class="scene" style="max-width:940px"><p class="mute">Quem escreveu foi</p><h2 class="name" tabindex="-1">${s.name}</h2><p class="mute">${s.what}</p><p class="lead" style="max-width:56ch">${s.after} <a href="${s.link[0]}">${s.link[1]}</a></p><p class="small mute">${s.caveat}</p><p class="lesson">${s.lesson}</p></div>`;}},
  ]),

  {id:'desafio',ch:3,html:()=>`<div class="scene"><h2 tabindex="-1">Desafio: baixe o alerta sem prometer menos</h2><div class="two"><div><div class="map"><canvas id="heat" width="240" height="240" role="img" aria-label="Mapa: alerta alto quando a promessa é forte e o detalhe é baixo"></canvas><span style="left:14%;top:21%">DWS</span><span style="left:86%;top:21%">Ørsted</span><i id="dot"></i></div><p class="axis">Menos detalhe ↔ mais detalhe</p></div><div style="display:grid;gap:16px"><p class="mute">O ponto escuro começa onde estava o trecho da DWS. Arraste.</p><div class="sl"><label for="sc">Força da promessa</label><input id="sc" data-s="1" type="range" min="0" max="1" step=".01"></div><div class="sl"><label for="sd">Nível de detalhe</label><input id="sd" data-s="0" type="range" min="0" max="1" step=".01"></div><p class="score"><b id="mv"></b><span class="mute">de 100</span></p><p class="goal" id="goal" aria-live="polite"></p></div></div></div>`,mount:mountMap},
  {id:'escala',ch:3,dark:1,html:()=>`<div class="scene two escala"><div style="display:grid;gap:20px"><h2 tabindex="-1">Agora imagine 1.009 parágrafos</h2><p class="lead mute">São trechos reais de relatórios, já pontuados. Quantos sua equipe consegue ler?</p><div class="sl"><label for="rd"><span>Leituras possíveis</span><output id="rdv" for="rd"></output></label><input id="rd" type="range" min="20" max="400" step="10"></div><p id="rdt" aria-live="polite"></p></div><canvas class="grid" id="grid" width="700" height="700" role="img" aria-label="1.009 parágrafos; em rosa, os de maior escore; em verde, uma amostra dos demais"></canvas></div>`,mount:mountScale},

  {id:'perguntas',ch:4,html:()=>{const c=byId[state.fid],a=state.ans[state.fid]??{};return `<div class="scene"><h2 tabindex="-1">O alerta vira pergunta</h2><p class="lead mute" style="max-width:52ch">O GreenRisk não dá a sentença. Ele ajuda a perguntar. Escolha um trecho e responda com o que leu.</p><div class="chips" role="group" aria-label="Trecho">${order.map(id=>`<button type="button" data-f="${id}" aria-pressed="${id===state.fid}">${story[id].name}</button>`).join('')}</div><div class="qs">${questions(c).map(q=>`<div class="q"><span id="l-${q}">${Q[q]}</span><div class="chips" role="group" aria-labelledby="l-${q}">${answers.map(v=>`<button type="button" data-q="${q}" data-v="${v}" aria-pressed="${a[q]===v}">${v}</button>`).join('')}</div></div>`).join('')}</div></div>`;},
    click:b=>{if(b.dataset.f){state.fid=b.dataset.f;state.dec='';return true;}if(b.dataset.q){(state.ans[state.fid]??={})[b.dataset.q]=b.dataset.v;return true;}}},
  {id:'decisao',ch:4,dark:1,html:()=>{const c=byId[state.fid],a=state.ans[state.fid]??{};return `<div class="scene two"><div style="display:grid;gap:20px"><h2 tabindex="-1">A decisão é sua</h2><p class="lead mute">E fica registrada, com o motivo.</p><div class="chips" role="group" aria-label="Decisão" style="display:grid">${decisions.map(d=>`<button type="button" data-d="${d}" aria-pressed="${state.dec===d}">${d}</button>`).join('')}</div></div><div class="record"><h3>Registro de decisão</h3><dl><dt>Trecho</dt><dd>${story[state.fid].name}</dd><dt>Escore</dt><dd>${nf(c.value,1)} de 100</dd>${questions(c).map(q=>`<dt>${Q[q]}</dt><dd>${a[q]??'Sem resposta'}</dd>`).join('')}<dt>Decisão humana</dt><dd>${state.dec||'Pendente'}</dd></dl><p style="margin-top:18px"><button type="button" class="alt" data-copy style="--fg:var(--ink);--edge:var(--line);color:var(--ink);border-color:var(--ink)">Copiar registro</button></p></div></div>`;},
    click:b=>{if(b.dataset.d){state.dec=b.dataset.d;return true;}if('copy' in b.dataset)navigator.clipboard.writeText(recordText()).then(()=>b.textContent='Copiado',()=>b.textContent='Não foi possível copiar');}},
  {id:'caminho',ch:4,html:()=>{const r=roles[state.role];return `<div class="scene"><h2 tabindex="-1">O mesmo caminho serve a muita gente</h2><ol class="steps"><li>Sinalizar</li><li>Perguntar</li><li>Verificar</li><li>Decidir</li><li>Registrar</li></ol><div class="chips" role="group" aria-label="Quem usa">${roles.map((x,i)=>`<button type="button" data-r="${i}" aria-pressed="${i===state.role}">${x[0]}</button>`).join('')}</div><div class="sheet" style="font-family:var(--ui);min-height:190px;display:grid;gap:12px;align-content:center"><p class="mute">${r[1]}</p><p class="verdict">${r[2]}</p></div><p class="small mute">São usos propostos. O protocolo ainda não foi testado em campo.</p></div>`;},
    click:b=>{if(b.dataset.r){state.role=+b.dataset.r;return true;}}},
  {id:'fim',ch:4,dark:1,next:'Jogar de novo',html:()=>`<div class="scene"><h2 tabindex="-1" style="max-width:20ch">O GreenRisk mostra por onde começar. Pessoas decidem.</h2><div class="scroll"><table><thead><tr><th scope="col">Trecho</th><th scope="col">Você</th><th scope="col">GreenRisk</th></tr></thead><tbody>${order.map(id=>`<tr><th scope="row">${story[id].name}</th><td>${said(id)}</td><td>${byId[id].value>=CUT?'Olhar primeiro':'Pode esperar'} (${nf(byId[id].value)})</td></tr>`).join('')}</tbody></table></div><p class="lead mute" style="max-width:60ch">Ele não verifica fatos, não detecta omissões e só foi avaliado em inglês. Não prova fraude. Apoia quem pesquisa e fiscaliza o que se diz do clima.</p><p class="links"><a href="https://github.com/idcesares/greenrisk-hackbrasil#use-no-seu-documento">Use no seu documento (Python)</a><a href="./exemplo/relatorio.html">Veja um relatório gerado</a><a href="https://github.com/idcesares/greenrisk-hackbrasil">Código da demo</a><a href="https://github.com/idcesares/GreenRisk">Projeto de pesquisa</a><a href="https://doi.org/10.5281/zenodo.21122389">DOI</a></p></div>`},
];
const chapters=['Contexto','Aquecimento','Investigação','Descoberta','Decisão'];

/* Navegação */
const stage=$('#stage');
let at=Math.max(0,scenes.findIndex(s=>'#'+s.id===location.hash));
$('#chapters').innerHTML=chapters.map((c,i)=>`<button type="button" data-go="${scenes.find(s=>s.ch===i).id}" aria-label="${c}">${c}</button>`).join('');
function draw(focus){
  const s=scenes[at];
  document.body.classList.toggle('dark',!!s.dark);
  stage.innerHTML=s.html();
  s.mount?.();
  [...$('#chapters').children].forEach((b,i)=>{
    const idx=scenes.map((x,k)=>x.ch===i?k:-1).filter(k=>k>=0);
    b.style.setProperty('--p',Math.max(0,Math.min(1,(at-idx[0]+1)/idx.length)));
    i===s.ch?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');
  });
  $('#prev').style.visibility=at?'visible':'hidden';
  $('#next').textContent=s.next??'Continuar';
  $('#next').disabled=!!s.ready&&!s.ready();
  $('#count').textContent=`${at+1} de ${scenes.length}`;
  if(focus){stage.scrollTop=0;$('h1,h2',stage)?.focus({preventScroll:true});countUp();}
}
function show(i){document.body.classList.toggle('back',i<at);at=i;history.replaceState(null,'','#'+scenes[at].id);draw(true);}
function go(d){
  if(d>0&&scenes[at].ready&&!scenes[at].ready())return;
  if(at+d>=scenes.length){Object.assign(state,{picks:{},train:{i:0,ans:null},map:byId['GW-003'].inputs.slice(0,2),won:false,ans:{},dec:'',fid:'GW-003'});return show(0);}
  if(at+d>=0)show(at+d);
}
function countUp(){
  const el=$('[data-count]');if(!el||reduced)return;
  const end=+el.dataset.count,t0=performance.now();
  const f=t=>{if(!el.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0-400)/900));el.textContent=nf(end*(1-(1-k)**3));if(k<1)requestAnimationFrame(f);};
  requestAnimationFrame(f);
}
$('#prev').onclick=()=>go(-1);
$('#next').onclick=()=>go(1);
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)show(scenes.findIndex(s=>s.id===b.dataset.go));});
stage.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const key=Object.entries(b.dataset).map(([k,v])=>`[data-${k}="${v}"]`).join('');
  if(scenes[at].click?.(b)===true){
    const top=stage.scrollTop;draw(false);stage.querySelector('.scene').style.animation='none';stage.scrollTop=top;
    ($(`button${key}`,stage)??$('.row button',stage)??$('h2',stage)).focus({preventScroll:true});
  }
});
addEventListener('keydown',e=>{
  if($('#inside').open||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);
});
addEventListener('hashchange',()=>{const i=scenes.findIndex(s=>'#'+s.id===location.hash);if(i>=0&&i!==at)show(i);});

/* Mapa do desafio: os outros dois sinais ficam como no trecho da DWS. */
const rest=byId['GW-003'].inputs.slice(2);
let heatImg;
function mountMap(){
  const canvas=$('#heat'),ctx=canvas.getContext('2d'),N=24;
  if(!heatImg){
    heatImg=Object.assign(document.createElement('canvas'),{width:N,height:N});
    const s=heatImg.getContext('2d'),img=s.createImageData(N,N),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    const LO=[140,232,198],MID=[250,246,236],HI=[255,120,148];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const t=Math.max(0,Math.min(1,(score([x/(N-1),1-y/(N-1),...rest]).value-10)/80));
      img.data.set([...(t<.5?mix(LO,MID,t*2):mix(MID,HI,t*2-1)),255],(y*N+x)*4);
    }
    s.putImageData(img,0,0);
  }
  ctx.imageSmoothingQuality='high';ctx.drawImage(heatImg,0,0,240,240);
  const upd=()=>{
    const [d,p]=state.map,v=score([d,p,...rest]).value;
    if(v<CUT&&p>=.8)state.won=true;
    $('#dot').style.left=d*100+'%';$('#dot').style.top=(1-p)*100+'%';
    $('#sd').value=d;$('#sc').value=p;$('#mv').textContent=nf(v);
    const g=$('#goal'),t=state.won?'Conseguiu. A promessa continua forte; o que mudou foi o detalhe. E detalhe pode ser conferido.':v<CUT?'O alerta caiu, mas a promessa enfraqueceu. Tente mantê-la acima de 80%.':'Meta: alerta abaixo de 50, com a promessa acima de 80%.';
    if(g.textContent!==t)g.textContent=t;
    g.classList.toggle('ok',state.won);
  };
  stage.querySelectorAll('[data-s]').forEach(i=>i.oninput=()=>{state.map[+i.dataset.s]=+i.value;upd();});
  const from=e=>{const b=canvas.getBoundingClientRect(),cl=v=>Math.max(0,Math.min(1,v));state.map=[cl((e.clientX-b.left)/b.width),cl(1-(e.clientY-b.top)/b.height)];upd();};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);from(e);};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))from(e);};
  upd();
}

/* 1.009 parágrafos, do maior escore para o menor */
const risks=corpus.map(r=>r[4]).sort((a,b)=>b-a);
function mountScale(){
  const c=$('#grid'),x=c.getContext('2d'),cols=32,cell=c.width/cols;
  const upd=()=>{
    const n=state.read,first=Math.round(n*.9),sample=n-first,low=risks.length-first;
    const picked=new Set(Array.from({length:sample},(_,i)=>first+Math.floor((i+.5)*low/sample)));
    x.clearRect(0,0,c.width,c.height);
    risks.forEach((_,i)=>{x.fillStyle=i<first?'#ff9db0':picked.has(i)?'#8ce8c6':'#ffffff26';x.fillRect((i%cols)*cell+2,Math.floor(i/cols)*cell+2,cell-4,cell-4);});
    $('#rd').value=n;$('#rdv').textContent=n;
    $('#rdt').innerHTML=`<mark class="pm">${first}</mark> &nbsp;de maior escore, e uma amostra de &nbsp;<mark class="ev">${sample}</mark>&nbsp; entre os demais, porque escore baixo também pode esconder problema.`;
  };
  $('#rd').oninput=e=>{state.read=+e.target.value;upd();};
  upd();
}

/* Por dentro */
const sig={specificity:['especificidade',1],commitment:['compromisso'],sentiment_asymmetry:['tom de oportunidade'],netzero:['net zero']};
const word={Low:['baixo','baixa'],Medium:['médio','média'],Moderate:['moderado'],Elevated:['elevado'],High:['alto','alta']};
const ruleText=r=>r.terms.map(([k,t])=>`${sig[k][0]} ${word[t][sig[k][1]??0]}`).join(' e ')+`: risco ${word[r.risk][0]}`;
$('#in-rules').innerHTML=order.map(id=>`<div class="rl"><b>${story[id].name}, escore ${nf(byId[id].value,1)}</b>${byId[id].trace.map(r=>`<span>${r.id}. Se ${ruleText(r)}</span><span title="força de ativação">${nf(r.fire*100)}%</span>`).join('')}</div>`).join('')+'<p class="small" style="color:var(--soft);margin-top:8px">A porcentagem é a força de ativação da regra, e não uma probabilidade de fraude.</p>';
(()=>{
  const x=v=>20+v/100*960;let last=-99,lane=0;
  $('#strip').innerHTML=`<svg viewBox="0 0 1000 268" role="img" aria-label="Escores dos 15 casos em duas linhas, com corte em 50"><line x1="${x(50)}" x2="${x(50)}" y1="34" y2="230" stroke="#0c2f27" stroke-width="2" stroke-dasharray="5 4"/>${[['greenwashing','Grupo ligado a controvérsias climáticas',80],['rigorous','Grupo de referência',205]].map(([g,l,y])=>`<text x="20" y="${y-60}" style="font-weight:650;fill:#0c2f27">${l}</text><line x1="20" x2="980" y1="${y+6}" y2="${y+6}" stroke="#bfd0c9"/>${contrast.filter(c=>c.group===g).sort((a,b)=>a.risk-b.risk).map(c=>{lane=c.risk-last<2.2&&c.risk>=last?lane+1:0;last=c.risk;const err=g==='rigorous'?c.risk>=CUT:c.risk<CUT;return `<circle cx="${x(c.risk)}" cy="${y+6-lane*13}" r="9" fill="${err?'#fff':'#0c2f27'}" stroke="${err?'#a3123a':'#0c2f27'}" stroke-width="3"><title>${c.id}, ${c.company}: ${nf(c.risk,1)}</title></circle>`;}).join('')}`).join('')}${[0,50,100].map(v=>`<text x="${x(v)}" y="260" text-anchor="middle">${v}</text>`).join('')}</svg><p class="small" style="color:var(--soft)">Pontos vazados: o escore não acompanhou o grupo do trecho. Inclui 4 trechos fora do escopo principal do artigo.</p>`;
})();
const dlg=$('#inside');
$('#open-inside').onclick=()=>dlg.showModal();
$('#close-inside').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});

draw(false);countUp();
