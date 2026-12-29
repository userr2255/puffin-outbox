// Free picture queue with reference pictures (higgsfield.ai/ai/image, Nano Banana Pro, Unlimited switched ON by hand first).
// Paste after every page load. LQ(sha,'file.json') queues {name:{refs:[..],p}} from puffin-outbox@sha/a/ ; LS() shows status and ids.
// Presses the button only when it reads UNLIMITED.
(()=>{const W=window;W.sl=ms=>new Promise(r=>setTimeout(r,ms));W.Q=W.Q||[];W.ST=W.ST||{};W.pumping=0;
W.btn=()=>[...document.querySelectorAll('button')].find(b=>/^(UNLIMITED|GENERATE)/i.test(b.innerText.trim())&&b.offsetWidth>60);
W.free=()=>{const b=btn();return !!b&&/^UNLIMITED/i.test(b.innerText.trim())&&!b.disabled};
W.tiles=()=>[...document.querySelectorAll('[data-slot=composer-media-tile]')];
W.ed=()=>document.querySelector('[contenteditable=true][data-lexical-editor]');
W.pics=()=>[...document.querySelectorAll('img')].map(x=>((x.src?decodeURIComponent(x.src):'').match(/hf_\d{8}_\d{6}_[0-9a-f-]{36}/)||[])[0]).filter(Boolean);
if(!W.F0){W.F0=W.fetch;W.CAP=[];W.fetch=async function(u,o){const r=await F0.apply(this,arguments);try{const url=String(u&&u.url||u);if(W.ARMED&&((o&&o.method)||(u&&u.method)||'GET').toUpperCase()=='POST'&&/job|generat/i.test(url)){CAP.push({s:r.status,t:await r.clone().text(),u:url.split('?')[0]})}}catch(e){}return r}}
const U=(s,f)=>`https://cdn.jsdelivr.net/gh/userr2255/puffin-outbox@${s}/a/${f}`;
W.addRef=async(s,f)=>{const b=await(await F0(U(s,f))).blob();const d=new DataTransfer();d.items.add(new File([b],f,{type:'image/jpeg'}));const i=document.querySelector('input[type=file]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))};
W.job=async(name,sha,refs,p)=>{const S=ST[name]={s:'start'};
 while(tiles().length){tiles()[0].querySelector('button[aria-label^=Remove]').click();await sl(500)}
 for(const f of refs){const k=tiles().length;await addRef(sha,f);for(let i=0;i<60;i++){await sl(500);const t=tiles();if(t.length>k&&t.every(x=>x.dataset.status=='ready'))break}}
 if(tiles().length!=refs.length||!tiles().every(x=>x.dataset.status=='ready')){S.s='refs fail '+tiles().length;return}
 const e=ed();e.focus();getSelection().selectAllChildren(e);await sl(300);document.execCommand('insertText',false,p);await sl(1200);
 if(Math.abs(e.innerText.length-p.length)>12||!e.innerText.includes(p.slice(-50))){S.s='prompt mismatch '+e.innerText.length+'/'+p.length;return}
 for(let a=0;a<40;a++){for(let i=0;i<60&&!free();i++)await sl(1000);if(!free()){S.s='NOT UNLIMITED '+(btn()&&btn().innerText);Q.length=0;return}
  CAP.length=0;W.ARMED=1;btn().click();for(let k=0;k<50&&!CAP.length;k++)await sl(400);W.ARMED=0;const c=CAP[0];S.c=c&&c.s;
  if(c&&c.s<400){S.ids=[...new Set(c.t.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g)||[])];break}
  S.s='retry '+a;await sl(5000)}
 if(!S.ids)return;S.s='wait';
 for(let i=0;i<200;i++){await sl(2000);const h=pics().find(x=>S.ids.includes(x.slice(-36)));if(h){S.id=h.slice(3);S.s='done';return}}S.s='timeout'};
W.pump=async()=>{if(pumping)return;pumping=1;while(Q.length){const j=Q.shift();try{await job(...j)}catch(e){ST[j[0]]={s:'err '+e.message.slice(0,60)}}await sl(800)}pumping=0};
W.LQ=async(sha,f)=>{const J=await(await F0(U(sha,f))).json();for(const k in J)Q.push([k,sha,J[k].refs||[],J[k].p]);pump();return Object.keys(J).join(' ')};
W.LS=()=>Object.entries(ST).map(([k,s])=>k+' '+(s.id||s.s)).join('\n')+'\nleft '+Q.map(q=>q[0]).join(' ')+' pump '+pumping;
})();
