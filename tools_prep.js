const sl=ms=>new Promise(r=>setTimeout(r,ms));
let ed=null; for(let i=0;i<40&&!ed;i++){await sl(500); ed=document.querySelector('ytcp-video-thumbnail-editor');}
ed.scrollIntoView({block:'center'}); await sl(1000);
if(!window.__origClick) window.__origClick=HTMLInputElement.prototype.click;
window.__capInp=null; HTMLInputElement.prototype.click=function(){ if(this.type==='file'){window.__capInp=this; return;} return window.__origClick.call(this);};
function deepAll(sel,root,out=[]){root.querySelectorAll(sel).forEach(e=>out.push(e)); root.querySelectorAll('*').forEach(e=>{if(e.shadowRoot) deepAll(sel,e.shadowRoot,out)}); return out;}
const vis=e=>{const q=e.getBoundingClientRect(); return q.width>0&&q.height>0;};
window.__step2=async(C)=>{
 const mi=deepAll('[role=menuitem],tp-yt-paper-item',document).filter(e=>vis(e)&&(e.innerText||'').trim()==='Last opp en fil').pop(); if(!mi){HTMLInputElement.prototype.click=window.__origClick; return C+' noitem';} mi.click(); await sl(1500);
 const f=deepAll('button,ytcp-button',document).filter(e=>vis(e)&&(e.innerText||'').trim()==='Fortsett').pop(); if(f){f.click(); await sl(1500);}
 HTMLInputElement.prototype.click=window.__origClick; const inp=window.__capInp; if(!inp) return C+' nocap';
 const b=await (await fetch('https://raw.githubusercontent.com/userr2255/puffin-outbox/main/longthumbs/'+C+'.jpg?x='+Date.now())).blob();
 const dt=new DataTransfer(); dt.items.add(new File([b],'case'+C+'.jpg',{type:'image/jpeg'})); inp.files=dt.files; inp.dispatchEvent(new Event('change',{bubbles:true}));
 await sl(6000); if(document.body.innerText.includes('daglige grensen')) return C+' LIMIT';
 const sv=document.querySelector('ytcp-button#save'); sv.click(); let ok=false; for(let i=0;i<40&&!ok;i++){await sl(700); ok=sv.getAttribute('aria-disabled')==='true';} await sl(2000);
 return C+' '+(ok&&!document.body.innerText.includes('kunne ikke lagre')?'ok':'fail')+(f?'':' nofortsett');};
const t=deepAll('button',ed).find(b=>b.getAttribute('aria-label')==='Eksperimenter'||b.getAttribute('aria-label')==='Opplastet miniatyrbilde'); const r=t?t.getBoundingClientRect():{x:0,y:0};
return 'rect '+Math.round(r.x)+','+Math.round(r.y)
