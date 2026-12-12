function jalankan(){const s=document.createElement('script');s.src='js/app.js';document.body.append(s)}
const SESI='petaMitraSMKBM-sesi';
const KUNCI_LAMA='petaMitraSMKBM-v1', KUNCI='petaMitraSMKBM-v2';
const dariB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const keB64=b=>{let s='';new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return btoa(s)};
const buka=async(k,o)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:dariB64(o.iv)},k,dariB64(o.data))));
let antre=Promise.resolve();
async function masuk(){
 const u=document.getElementById('user').value.trim().toLowerCase(), p=document.getElementById('pass').value;
 const info=document.getElementById('pesan'), tombol=document.getElementById('masuk');
 if(tombol.disabled)return;
 if(!u||!p){info.textContent='Isi username dan password.';return}
 if(!window.crypto?.subtle){info.textContent='Browser ini tidak mendukung login. Buka dengan Chrome atau Edge terbaru (alamat https atau file di komputer).';return}
 tombol.disabled=true;info.textContent='Memeriksa…';
 try{
  const bahan=await crypto.subtle.importKey('raw',new TextEncoder().encode(u+'\n'+p),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:dariB64(BRANKAS.salt),iterations:BRANKAS.iter},bahan,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);
  let awal;
  try{awal=await buka(k,BRANKAS)}catch(e){info.textContent='Username atau password salah.';document.getElementById('pass').value='';await new Promise(r=>setTimeout(r,1000));tombol.disabled=false;return}
  try{sessionStorage.setItem(SESI,keB64(await crypto.subtle.exportKey('raw',k)))}catch(e){}
  await lanjut(k,awal);
 }catch(e){info.textContent='Gagal membuka data: '+e.message;tombol.disabled=false}
}
async function lanjut(k,awal){
  const simpan=data=>{const teks=new TextEncoder().encode(JSON.stringify(data));
   return antre=antre.catch(()=>{}).then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12));
    const isi=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,teks);
    localStorage.setItem(KUNCI,JSON.stringify({iv:keB64(iv),data:keB64(isi)}))})};
  let tersimpan=null;
  try{
   const baru=localStorage.getItem(KUNCI), lama=localStorage.getItem(KUNCI_LAMA);
   if(baru)tersimpan=await buka(k,JSON.parse(baru));
   else if(lama){tersimpan=JSON.parse(lama);await simpan(tersimpan)}
   if(localStorage.getItem(KUNCI))localStorage.removeItem(KUNCI_LAMA);
  }catch(e){console.warn('Data tersimpan tidak bisa dibaca',e)}
  window.AWAL=awal;window.BUKA={tersimpan,simpan};
  document.getElementById('pass').value='';document.getElementById('login').remove();document.body.classList.remove('terkunci');
  jalankan();
}
// sesi tetap masuk selama tab belum ditutup
(async()=>{try{
 const s=sessionStorage.getItem(SESI);if(!s)return;
 document.getElementById('login').style.visibility='hidden';
 const k=await crypto.subtle.importKey('raw',dariB64(s),{name:'AES-GCM'},true,['encrypt','decrypt']);
 await lanjut(k,await buka(k,BRANKAS));
}catch(e){try{sessionStorage.removeItem(SESI)}catch(x){}const l=document.getElementById('login');if(l)l.style.visibility=''}})();
document.getElementById('masuk').onclick=masuk;
(function(){const c=document.getElementById('jaring');if(!c)return;const x=c.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,dpr=Math.min(devicePixelRatio||1,2),L=150;
let W=0,H=0,N=[],pk=[];
function ukur(){W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);
 const n=Math.round(Math.min(70,Math.max(24,W*H/20000)));
 N=Array.from({length:n},(_,i)=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,r:1.4+Math.random()*1.8,g:i%9===0}));
 if(reduce)gambar(0)}
function gambar(t){
 x.clearRect(0,0,W,H);
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d<L){x.strokeStyle='rgba(160,190,255,'+(.3*(1-d/L)).toFixed(3)+')';x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
 for(const a of N){x.fillStyle=a.g?'#ffc933':'rgba(205,222,255,.85)';x.beginPath();x.arc(a.x,a.y,a.g?a.r+1.3:a.r,0,7);x.fill();
  if(a.g){x.strokeStyle='rgba(255,201,51,.35)';x.beginPath();x.arc(a.x,a.y,a.r+4+Math.sin(t/500+a.x)*2.5,0,7);x.stroke()}}
 for(const q of pk){x.fillStyle='#ffd966';x.beginPath();x.arc(q.a.x+(q.b.x-q.a.x)*q.p,q.a.y+(q.b.y-q.a.y)*q.p,2.6,0,7);x.fill()}}
function langkah(t){
 if(!document.body.contains(c))return;
 for(const a of N){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1}
 if(Math.random()<.05&&pk.length<8&&N.length){const a=N[Math.random()*N.length|0];let best=null,bd=L;
  for(const b of N){if(b===a)continue;const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<bd){bd=d;best=b}}if(best)pk.push({a,b:best,p:0})}
 pk=pk.filter(q=>(q.p+=.02)<1);
 gambar(t);requestAnimationFrame(langkah)}
ukur();addEventListener('resize',ukur);if(!reduce)requestAnimationFrame(langkah)})();

document.getElementById('login').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();masuk()}};
document.getElementById('lihat').onchange=e=>document.getElementById('pass').type=e.target.checked?'text':'password';
document.getElementById('keluar').onclick=()=>antre.catch(()=>{}).then(()=>{try{sessionStorage.removeItem(SESI);sessionStorage.removeItem(SESI+'-tab')}catch(e){}location.reload()});
