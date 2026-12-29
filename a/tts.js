// Fast TTS capture for long parts (SLEEP.md "Voice", 2026-12-08): no waiting for the (throttled) playback.
// STEP A — paste BEFORE clicking Run (after the page has loaded; re-paste after every navigate):
//   hooks XMLHttpRequest responseText/response getters and keeps the longest GenerateContent response in window.__cap.rt
//   (a plain open()/loadend hook does NOT see the request: the page keeps its own reference to open()).
if (!window.__cap) {
  window.__cap = { rt: '' };
  const P = XMLHttpRequest.prototype;
  for (const k of ['responseText', 'response']) {
    const d = Object.getOwnPropertyDescriptor(P, k);
    Object.defineProperty(P, k, { configurable: true, get() { const v = d.get.call(this); try { if (/GenerateContent/.test(this.responseURL) && typeof v === 'string' && v.length > window.__cap.rt.length) window.__cap.rt = v; } catch (e) {} return v; } });
  }
}

if(!window.__mutePatch){const oc=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode){const g=this.context.createGain();g.gain.value=0;oc.call(g,d);return oc.call(this,g,...a)}return oc.call(this,d,...a)};const op=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.muted=true;return op.apply(this,arguments)};window.__mutePatch=1}
// Paste into the AI Studio tab (Claude in Chrome) AFTER tools/tts_capture.js STEP A (XHR hook) + the PIPELINE.md §4 mute patch.
// __encode(): l16 PCM from window.__cap.rt -> WebCodecs Opus 24 kHz mono 32 kb/s -> own packet format 'OPK1'
//   (u16 desc len, OpusHead desc, then u16 len + packet ...) -> 14 bits per char packed into CJK U+4E00..U+8DFF (window.__enc.str).
// __encInfo() -> {b: bytes, s: seconds, n: chunks}. Transfer: window.__pre='VC<k>_'; window.__ni=0; then SEQUENTIAL
//   browser_batch calls of 12 x [javascript_tool "__nx()", get_page_text] (dots first so previews are cheap; whole batch output is
//   saved under /tmp/claude-tool-results). Then: python3 collect.py <pre> <n> out.bin <bytes>; python3 mkogg.py out.bin part.opus <bytes>.
window.__encode=()=>{window.__enc=null;window.__err=null;(async()=>{try{
const rt = window.__cap.rt, re = /"audio\/l16; rate=24000; channels=1","([A-Za-z0-9+\/=]+)"/g;
const segs = []; let m, tot = 0; while ((m = re.exec(rt))) { const b = atob(m[1]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); segs.push(u); tot += u.length; }
const pcm = new Uint8Array(tot); { let o = 0; for (const s of segs) { pcm.set(s, o); o += s.length; } }
const dv = new DataView(pcm.buffer), n = Math.floor(tot / 2), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = dv.getInt16(i * 2, true) / 32768;
const pk=[]; let desc=null;
const enc = new AudioEncoder({ output:(c,md)=>{ const b=new Uint8Array(c.byteLength); c.copyTo(b); pk.push(b); if(md&&md.decoderConfig&&md.decoderConfig.description&&!desc){const d=md.decoderConfig.description; desc=new Uint8Array(d.buffer?d.buffer.slice(d.byteOffset||0,(d.byteOffset||0)+d.byteLength):d);} }, error:e=>{window.__err=String(e);} });
enc.configure({ codec:'opus', sampleRate:24000, numberOfChannels:1, bitrate:32000 });
for (let i = 0; i < n; i += 480) { const f = new Float32Array(x.subarray(i, Math.min(n, i + 480))); enc.encode(new AudioData({ format:'f32', sampleRate:24000, numberOfFrames:f.length, numberOfChannels:1, timestamp:Math.round(i/24000*1e6), data:f })); }
await enc.flush();
let L=4; pk.forEach(p=>L+=2+p.length); const dlen=desc?desc.length:0; L+=2+dlen;
const out=new Uint8Array(L); let o=0; const w16=v=>{out[o++]=v&255;out[o++]=v>>8;};
out.set([79,80,75,49],0);o=4; w16(dlen); if(desc){out.set(desc,o);o+=dlen;} for(const p of pk){w16(p.length);out.set(p,o);o+=p.length;}
let s=[],acc=0,bits=0; for(let i=0;i<out.length;i++){acc=(acc<<8)|out[i];bits+=8; while(bits>=14){bits-=14; s.push(0x4E00+((acc>>bits)&16383));} acc&=(1<<bits)-1;}
if(bits>0) s.push(0x4E00+((acc<<(14-bits))&16383));
let str=''; for(let i=0;i<s.length;i+=8192) str+=String.fromCharCode.apply(null,s.slice(i,i+8192));
window.__enc={str,bytes:out.length,secs:+(n/24000).toFixed(1),pk:pk.length,segs:segs.length,n:Math.ceil(str.length/47500)};
}catch(e){window.__err=String(e);}})();return 'started'};
window.__encInfo=()=>window.__err||(window.__enc?JSON.stringify({b:__enc.bytes,s:__enc.secs,sg:__enc.segs,n:__enc.n}):'pending');
{const d=document.createElement('article');d.id='__ck';document.body.appendChild(d);const st=document.createElement('style');st.textContent='body.__ckm > *:not(#__ck){display:none!important} #__ck{white-space:normal;word-break:break-all;font-size:4px}';document.head.appendChild(st);}
// total page text must stay just under 50,000 chars (get_page_text limit) and above ~49,500 (else it is NOT saved to a file and floods the context)
window.__show=(pre,i)=>{const d=document.getElementById('__ck');document.body.classList.add('__ckm');const t=pre+i+'<'+__enc.str.slice(i*47500,(i+1)*47500)+'>END';d.textContent='.'.repeat(49850-t.length)+' '+t;return 1};
window.__hide=()=>{document.body.classList.remove('__ckm');document.getElementById('__ck').textContent='';};
window.__nx=()=>{window.__ni=(window.__ni||0); if(__ni>=__enc.n){document.getElementById('__ck').textContent='DONE';return 'done'} __show(window.__pre,__ni++); return __ni};
