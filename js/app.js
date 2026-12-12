const KEY='petaMitraSMKBM-v2';
const KOTA=[['Kota Bandung',-6.917,107.619],['Kab. Bandung',-7.02,107.62],['Kota Cimahi',-6.88,107.54],['Kab. Bandung Barat',-6.85,107.45],['Kab. Sumedang',-6.86,107.92],['Kab. Bekasi',-6.3,107.15],['Kota Bekasi',-6.24,106.99],['Kab. Karawang',-6.32,107.3],['Kab. Purwakarta',-6.55,107.44],['Kab. Subang',-6.57,107.76],['Kab. Bogor',-6.5,106.82],['Kota Bogor',-6.595,106.8],['Kota Depok',-6.4,106.82],['Kota Tangerang',-6.18,106.63],['Kab. Tangerang',-6.2,106.5],['Kota Tangerang Selatan',-6.29,106.7],['Jakarta Utara',-6.13,106.88],['Jakarta Timur',-6.23,106.9],['Jakarta Selatan',-6.27,106.81],['Jakarta Barat',-6.17,106.75],['Jakarta Pusat',-6.18,106.83],['Kota Cirebon',-6.72,108.55],['Kab. Cirebon',-6.75,108.5],['Kab. Majalengka',-6.8,108.2],['Kota Semarang',-7.0,110.42],['Kab. Semarang',-7.15,110.45],['Kota Yogyakarta',-7.8,110.37],['Kota Surabaya',-7.26,112.75],['Kota Medan',3.59,98.67],['Kota Palembang',-2.99,104.76],['Kota Makassar',-5.14,119.41]];
const huruf=s=>s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
function namaWilayah(al,la,lo){
 const t=(al||'').replace(/\s+/g,' ');let m;
 if(m=/(South|North|East|West|Central) Jakarta/i.exec(t))return 'Jakarta '+({south:'Selatan',north:'Utara',east:'Timur',west:'Barat',central:'Pusat'})[m[1].toLowerCase()];
 if(m=/Jakarta\s+(Utara|Selatan|Timur|Barat|Pusat)/i.exec(t))return 'Jakarta '+huruf(m[1]);
 if(m=/\b(Kota|Kabupaten|Kab)\.?\s+(?!Adm)([A-Za-z]+(?: (?!(?:Jawa|Banten|Jakarta|DKI|Daerah|Provinsi|Jabar|Indonesia)\b)[A-Za-z]+)?)/i.exec(t))return (/^kota/i.test(m[1])?'Kota ':'Kab. ')+huruf(m[2]);
 if(m=/([A-Z][a-z]+(?: [A-Z][a-z]+)?) Regency/.exec(t))return 'Kab. '+m[1];
 if(m=/([A-Z][a-z]+(?: [A-Z][a-z]+)?) City/.exec(t))return 'Kota '+m[1];
 if(la==null||lo==null)return 'Tanpa lokasi';
 let best=null,bd=.2;for(const k of KOTA){const d=Math.hypot(k[1]-la,k[2]-lo);if(d<bd){bd=d;best=k[0]}}
 return best||'Lainnya'}
const geoCache=new Map();
async function geoWilayah(la,lo){
 const key=la.toFixed(4)+','+lo.toFixed(4);
 if(geoCache.has(key))return geoCache.get(key);
 try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),7000);
  const res=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&addressdetails=1&accept-language=id&lat='+la+'&lon='+lo,{signal:c.signal});clearTimeout(tm);
  if(!res.ok)return null;const a=(await res.json()).address||{};
  const src=['city','municipality','town','county','regency','state_district'].find(k=>a[k]);if(!src)return null;
  let n=String(a[src]).replace(/^Kota Administrasi\s+/i,'').trim();
  if(/^Kabupaten /i.test(n))n='Kab. '+n.slice(10);
  else if(!/^(Kota |Kab\. |Jakarta )/i.test(n))n=(['city','municipality','town'].includes(src)?'Kota ':'Kab. ')+n;
  geoCache.set(key,n);return n}catch(e){return null}}
async function cariWilayah(r){
 if(r.la==null||r.wx||r.wg)return;const la=r.la,lo=r.lo;
 const n=await geoWilayah(la,lo);
 if(!n||!D.includes(r)||r.wg||r.la!==la||r.lo!==lo)return;
 const lama=r.w;r.wg=n;hitungW(r);save();table();chips();if(!$('mapmain').hidden){panel();draw()}
 toast('📍 Wilayah dari peta: '+r.w+(r.w!==lama?' (sebelumnya '+lama+')':''))}
function hitungW(r){r.w=(r.wx||'').trim()||r.wg||namaWilayah(r.al,r.la,r.lo);return r}
let D=load();
function clean(a){if(!Array.isArray(a))return null;const seen=new Set();const out=[];
 for(const r of a){const n=Number(r?.n);if(!Number.isInteger(n)||n<1||seen.has(n)||typeof r.nm!=='string')return null;seen.add(n);
  const str=v=>typeof v==='string'?v:'', num=v=>typeof v==='number'&&isFinite(v)?v:null;
  const la=num(r.la),lo=num(r.lo);
  out.push({n,nm:r.nm,kontak:str(r.kontak),hp:str(r.hp),al:str(r.al),s:'ABCDEFG'.includes(r.s)&&r.s?.length===1?r.s:'G',mou:str(r.mou),ks:[...'KPIMR'].filter(k=>str(r.ks).includes(k)).join(''),wx:str(r.wx),wg:str(r.wg),w:'',la:lo===null?null:la,lo:la===null?null:lo})}
 out.forEach(hitungW);return out.sort((a,b)=>a.n-b.n)}
function urut(a){a.sort((x,y)=>x.n-y.n);a.forEach((r,i)=>r.n=i+1);return a}
function load(){return urut(clean(BUKA.tersimpan)||clean(AWAL))}
function save(){urut(D);BUKA.simpan(D).catch(()=>toast('Perubahan TIDAK tersimpan di browser ini. Klik "Simpan cadangan".'));stats()}
const ST={A:['Strategic Industry Partner','#15803d'],B:['PKL Placement Confirmed','#1d4ed8'],C:['Audiensi','#7e22ce'],D:['Sudah Dihubungi','#0e7490'],E:['Menunggu Respons','#b45309'],F:['Kuota Penuh/Ditolak','#be123c'],G:['Belum Ada Status','#6b7280']};
const KS={K:'Penyelarasan Kurikulum',P:'PKL',I:'Kunjungan Industri',M:'Magang Guru/Murid',R:'Rekrutmen Tenaga Kerja'};
// [barat, timur, selatan, utara]
const REG={all:['Semua wilayah',106.4,110.7,-7.4,-6.0],bd:['Bandung Raya',107.52,107.83,-6.99,-6.85],bk:['Bekasi–Karawang–Purwakarta',107.02,107.56,-6.53,-6.25],jk:['Jakarta',106.76,106.98,-6.33,-6.11],bg:['Bogor',106.64,106.93,-6.55,-6.34],tg:['Tangerang',106.50,106.65,-6.24,-6.15],cr:['Cirebon–Majalengka',108.13,108.65,-6.82,-6.65],sm:['Semarang',110.22,110.54,-7.22,-6.96]};
const SCHOOL={la:-6.906,lo:107.797};
const K=1, X=lo=>lo, Y=la=>-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI;
const toLat=y=>(2*Math.atan(Math.exp(-y*Math.PI/180))-Math.PI/2)*180/Math.PI;
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/';
const MODE={sat:{layers:['World_Imagery','Reference/World_Transportation','Reference/World_Boundaries_and_Places'],attr:'Citra © Esri, Maxar, Earthstar Geographics, dan komunitas pengguna GIS'},
 jalan:{layers:['World_Street_Map'],attr:'Peta © Esri, HERE, Garmin, kontributor OpenStreetMap, dan komunitas pengguna GIS'},simpel:{layers:[],attr:''}};
let mode='sat', okTile=0, badTile=0, placing=null;
const cache=new Map();
function tiles(){
 const box=$('tiles'),m=MODE[mode],[w,h]=size(),s=view.s;
 box.classList.toggle('off',!m.layers.length);$('attr').textContent=m.attr;$('attr').hidden=!m.attr;
 const z=Math.max(3,Math.min(18,Math.round(Math.log2(s*360/256)))),n=2**z,u=360/n,px=u*s;
 const x0=view.cx-w/2/s,y0=view.cy-h/2/s,need=new Set();
 m.layers.forEach((layer,li)=>{
  for(let i=Math.floor((x0+180)/u);i<=Math.floor((x0+w/s+180)/u);i++)
  for(let j=Math.floor((y0+180)/u);j<=Math.floor((y0+h/s+180)/u);j++){
   if(i<0||j<0||i>=n||j>=n)continue;
   const key=`${layer}/${z}/${j}/${i}`;need.add(key);let im=cache.get(key);
   if(!im){im=new Image();im.alt='';im.draggable=false;im.style.zIndex=li+1;
    im.onload=()=>{okTile++};
    im.onerror=()=>{im.style.visibility='hidden';if(++badTile>5&&!okTile&&mode!=='simpel'){setMode('simpel');toast('Citra peta tidak bisa dimuat (cek internet). Menampilkan peta sederhana.')}};
    im.src=`${ESRI}${layer}/MapServer/tile/${z}/${j}/${i}`;cache.set(key,im);box.append(im)}
   const l=Math.floor((-180+i*u-x0)*s),t=Math.floor((-180+j*u-y0)*s);
   Object.assign(im.style,{left:l+'px',top:t+'px',width:Math.ceil(px)+1+'px',height:Math.ceil(px)+1+'px'})}
 });
 for(const[k,im]of cache)if(!need.has(k)){im.onload=im.onerror=null;im.remove();cache.delete(k)}
}
function setMode(m){mode=m;badTile=0;okTile=0;for(const im of cache.values()){im.onload=im.onerror=null;im.remove()}cache.clear();
 $('modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));draw()}
const wilayah=(la,lo)=>namaWilayah('',la,lo);
const svg=document.getElementById('map'), $=id=>document.getElementById(id);
const on=new Set(['A']); let region='all', sel=null, view={cx:0,cy:0,s:1};
const size=()=>[svg.clientWidth||800,svg.clientHeight||500];
const shown=()=>D.filter(r=>region==='all'||r.w===region);
function fit(a,b,c,d){const[w,h]=size();go({cx:(X(a)+X(b))/2,cy:(Y(c)+Y(d))/2,s:Math.min((w-90)/(X(b)-X(a)),(h-110)/(Y(c)-Y(d)))})}
let anim=0,ready=false;
function go(to){cancelAnimationFrame(anim);
 if(!ready||matchMedia('(prefers-reduced-motion:reduce)').matches){ready=true;view=to;draw();return}
 const from={...view},t0=performance.now();
 const f=now=>{const k=Math.min(1,Math.max(0,(now-t0)/600)),e=1-Math.pow(1-k,3);view={cx:from.cx+(to.cx-from.cx)*e,cy:from.cy+(to.cy-from.cy)*e,s:from.s*Math.pow(to.s/from.s,e)};draw();if(k<1)anim=requestAnimationFrame(f)};
 anim=requestAnimationFrame(f)}
function fitTitik(L){const P=L.filter(r=>r.la!=null);
 if(!P.length)return fit(106.4,110.7,-7.4,-6.0);
 let a=Math.min(...P.map(r=>r.lo)),b=Math.max(...P.map(r=>r.lo)),c=Math.min(...P.map(r=>r.la)),d=Math.max(...P.map(r=>r.la));
 if(b-a<.1){const m=(a+b)/2;a=m-.05;b=m+.05}
 if(d-c<.08){const m=(c+d)/2;c=m-.04;d=m+.04}
 fit(a-.03,b+.03,c-.03,d+.03)}
function fitRegion(){fitTitik(shown())}
const P=(la,lo)=>{const[w,h]=size();return[(X(lo)-view.cx)*view.s+w/2,(Y(la)-view.cy)*view.s+h/2]};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MQ=matchMedia('(max-width:760px), (max-height:500px) and (pointer:coarse)');
function draw(){
 const hp=MQ.matches, J=hp?30:40;
 const[w,h]=size(), s=view.s;
 tiles();
 const simple=mode==='simpel';
 svg.style.background=simple?'':'transparent';
 let o='';
 if(simple){
  o=`<defs><filter id="sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#1c3a94" flood-opacity=".22"/></filter></defs><g filter="url(#sh)"><g transform="translate(${w/2-view.cx*s},${h/2-view.cy*s}) scale(${s*K},${-s})">`+PROV.map(p=>`<path d="${p}" fill="var(--land)" stroke="var(--edge)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')+'</g></g>';
 }
 const txt=(la,lo,t,sz,extra='')=>{const[x,y]=P(la,lo);return`<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" fill="#5d6879" stroke="#fbfaf5" stroke-width="3" paint-order="stroke" ${extra}>${t}</text>`};
 if(simple&&!hp&&s<1500){o+=txt(-7.05,107.2,'JAWA BARAT',17,'letter-spacing="4"')+txt(-7.3,109.8,'JAWA TENGAH',17,'letter-spacing="4"')+txt(-6.5,106.15,'BANTEN',14,'letter-spacing="3"')}
 if(simple&&s<1500)[['Jakarta',-6.10,106.83],['Bogor',-6.62,106.80],['Karawang',-6.24,107.30],['Bandung',-7.01,107.61],['Cirebon',-6.66,108.55],['Semarang',-6.95,110.42]].forEach(c=>o+=txt(c[1],c[2],c[0],13,'font-weight="600"'));
 if(simple&&s>=1500)[['Cimahi',-6.872,107.535],['Kota Bandung',-6.925,107.615],['Gedebage',-6.97,107.695],['Cileunyi',-6.925,107.74],['Rancaekek',-6.98,107.775],['Tanjungsari',-6.893,107.797],['Cikarang Barat',-6.27,107.09],['Cikarang Selatan',-6.375,107.14],['Karawang',-6.30,107.30],['Ciampel',-6.41,107.34],['Purwakarta',-6.53,107.44],['Jakarta Utara',-6.13,106.89],['Jakarta Timur',-6.22,106.90],['Jakarta Selatan',-6.27,106.81],['Citeureup',-6.47,106.89],['Gunung Sindur',-6.36,106.70],['Sentul',-6.53,106.85],['Jatiuwung',-6.18,106.57],['Palimanan',-6.69,108.43],['Majalengka',-6.80,108.20],['Mundu',-6.77,108.60],['Mijen',-7.06,110.32],['Ungaran',-7.13,110.41],['Bergas',-7.19,110.44]].forEach(c=>o+=txt(c[1],c[2],c[0],14,'opacity=".85"'));
 const[sx,sy]=P(SCHOOL.la,SCHOOL.lo);
 const pts=shown().filter(r=>r.la!=null).map(r=>{const[x,y]=P(r.la,r.lo);return{r,ax:x,ay:y,x,y:y-28}});
 // geser pin yang bertumpuk agar semua nomor terbaca
 for(let i=0;i<200;i++)for(let a=0;a<pts.length;a++){const p=pts[a];
  for(let b=a+1;b<pts.length;b++){const q=pts[b];let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d<J){if(d<.1){dx=Math.cos(b);dy=Math.sin(b);d=1}const m=(J-d)/2/d;p.x-=dx*m;p.y-=dy*m;q.x+=dx*m;q.y+=dy*m}}
  let dx=p.x-sx,dy=p.y-sy,d=Math.hypot(dx,dy)||1;if(d<48){p.x+=dx/d*(48-d);p.y+=dy/d*(48-d)}}
 pts.filter(p=>p.r.s==='A'||p.r.n===sel).forEach(p=>{const mx=(sx+p.x)/2,my=(sy+p.y)/2-Math.hypot(p.x-sx,p.y-sy)*.18;o+=`<path class="flow" d="M${sx} ${sy}Q${mx} ${my} ${p.x} ${p.y}" fill="none" stroke="${p.r.n===sel?'#ffc933':simple?'#15803d':'#fff'}" stroke-width="${p.r.n===sel?3.5:2}" opacity=".9"/>`});
 pts.forEach(p=>{if(Math.hypot(p.x-p.ax,p.y-(p.ay-28))>6)o+=`<line x1="${p.ax}" y1="${p.ay}" x2="${p.x}" y2="${p.y}" stroke="#fff" stroke-width="2"/><circle cx="${p.ax}" cy="${p.ay}" r="2.5" fill="#17202e"/>`});
 o+=`<g><title>SMK Budi Mandiri Tanjungsari</title><circle cx="${sx}" cy="${sy}" r="4" fill="#17202e" stroke="#fff" stroke-width="2"/><image href="${$('logo').src}" x="${sx-(hp?15:23)}" y="${sy-(hp?20:31)}" width="${hp?30:46}" height="${hp?40:62}"/><text x="${sx}" y="${sy+(hp?32:46)}" text-anchor="middle" font-size="13" font-weight="700" fill="#17202e" stroke="#fff" stroke-width="4" paint-order="stroke">SMK Budi Mandiri</text></g>`;
 pts.sort((a,b)=>(a.r.n===sel)-(b.r.n===sel)||a.y-b.y).forEach(p=>{const big=p.r.n===sel,c='#e8590c',k=(big?1.35:1)*(hp?.76:1);o+=`<g class="pin" data-n="${p.r.n}" style="cursor:pointer"><title>${esc(p.r.nm)}</title>${big?`<circle class="pulse" cx="${p.x}" cy="${p.y}" r="30" fill="none" stroke="#ffc933" stroke-width="4"/>`:''}<ellipse cx="${p.x}" cy="${p.y+28}" rx="${8*k}" ry="3" fill="#000" opacity=".35"/><g transform="translate(${p.x} ${p.y}) scale(${k})"><path d="M-9 15L0 28L9 15Z" fill="${c}"/><circle r="19" fill="${c}" stroke="${big?'#ffc933':'#fff'}" stroke-width="2"/><use href="#hs" x="-15" y="-15" width="30" height="30"/><circle cx="15" cy="-13" r="9.5" fill="${c}" stroke="#fff" stroke-width="1.5"/><text x="15" y="-9.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${p.r.n}</text></g></g>`});
 const p=pts.find(p=>p.r.n===sel);
 if(p)o+=`<text x="${Math.min(Math.max(p.x,150),w-150)}" y="${p.y-40}" text-anchor="middle" font-size="16" font-weight="700" fill="#17202e" stroke="#fff" stroke-width="5" paint-order="stroke">${esc(p.r.nm)}</text>`;
 svg.innerHTML=o;
}
function panel(){
 const r=D.find(r=>r.n===sel), L=shown();
 let o;
 if(!r)o=`<h2>${L.length} perusahaan ditampilkan</h2><div class="al">Klik nomor di peta atau nama di daftar. Saat presentasi, tombol panah ← → berpindah antar perusahaan.</div>`;
 else o=`<h2>${r.n}. ${esc(r.nm)}</h2><div class="al">${r.al?esc(r.al):'Alamat belum tersedia (tidak tampil di peta)'}</div>${r.la!=null?`<div><span class="tag">📍 ${esc(r.w)}</span></div>`:''}`

  +`<div style="margin-top:6px">${r.ks?[...r.ks].map(k=>`<span class="tag">✓ ${KS[k]}</span>`).join(''):'<span class="al">Belum ada jenis kerja sama tercatat</span>'}</div>`
  +(r.al?`<div><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.nm+', '+r.al)}">Buka di Google Maps</a></div>`:'');
 $('detail').style.setProperty('--accent','#e8590c');
 $('detail').innerHTML=o+`<div class="nav"><button id="pv">← Sebelumnya</button><button id="nx">Berikutnya →</button>${r?'<button id="cl">Tutup</button><button id="ed">✏️ Edit data</button><button id="mv">📍 Atur titik</button>':''}</div>`;
 if(r){$('ed').onclick=()=>openForm(r);$('mv').onclick=()=>{placing=r;$('mapbox').classList.add('placing');toast(`Perbesar peta, lalu klik lokasi ${r.nm}.`,()=>stopPlacing())}}
 $('pv').onclick=()=>step(-1);$('nx').onclick=()=>step(1);if(r)$('cl').onclick=()=>{sel=null;panel();fitRegion()};
 $('list').innerHTML=L.map(r=>`<li><button data-n="${r.n}" class="${r.n===sel?'on':''}"><span class="num" style="background:#e8590c">${r.n}</span><span>${esc(r.nm)}${r.la==null?' <em>(tanpa alamat)</em>':''}</span></button></li>`).join('');
 if(!MQ.matches)$('list').querySelector('.on')?.scrollIntoView({block:'nearest'});
}
function stopPlacing(){placing=null;$('mapbox').classList.remove('placing')}
function pick(n){stopPlacing();sel=n;const r=D.find(r=>r.n===n);panel();
 if(r.la==null)fitRegion();else fitTitik(D.filter(x=>x.w===r.w))}
function step(d){const L=shown();if(!L.length)return;let i=L.findIndex(r=>r.n===sel);i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;pick(L[i].n)}
function chips(){
 $('filters').innerHTML=Object.entries(ST).map(([k,v])=>`<button data-s="${k}" aria-pressed="${on.has(k)}"><span class="dot" style="background:${v[1]}"></span>${v[0]} (${D.filter(r=>r.s===k).length})</button>`).join('')+`<button data-s="*" aria-pressed="${on.size===7}">Tampilkan semua (${D.length})</button>`;
 const cnt={};D.forEach(r=>{if(r.la!=null)cnt[r.w]=(cnt[r.w]||0)+1});
 if(region!=='all'&&!cnt[region])region='all';
 const ks=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b));
 $('regions').innerHTML=`<button data-r="all" aria-pressed="${region==='all'}">Semua wilayah (${ks.reduce((s,k)=>s+cnt[k],0)})</button>`+ks.map(k=>`<button data-r="${esc(k)}" aria-pressed="${region===k}">${esc(k)} (${cnt[k]})</button>`).join('');
}
function refresh(){sel=null;chips();panel();fitRegion()}
$('filters').onclick=e=>{const s=e.target.closest('button')?.dataset.s;if(!s)return;
 if(s==='*'){const all=on.size===7;on.clear();(all?['A']:Object.keys(ST)).forEach(k=>on.add(k))}else on.has(s)?on.delete(s):on.add(s);refresh()};
$('regions').onclick=e=>{const r=e.target.closest('button')?.dataset.r;if(r){region=r;refresh()}};
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;pick(+b.dataset.n);if(MQ.matches)$('mapbox').scrollIntoView({behavior:'smooth'})};
const zoom=f=>{cancelAnimationFrame(anim);view.s=Math.max(30,Math.min(256*2**18/360,view.s*f));draw()};
$('zi').onclick=()=>zoom(1.4);$('zo').onclick=()=>zoom(1/1.4);
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)},{passive:false});
let drag=null;
const jari=new Map();let cubit=0;
const lepas=e=>{jari.delete(e.pointerId);if(jari.size<2)cubit=0};
svg.addEventListener('pointerdown',e=>{jari.set(e.pointerId,[e.clientX,e.clientY]);if(jari.size===2){drag=null;cancelAnimationFrame(anim)}});
svg.addEventListener('pointermove',e=>{if(!jari.has(e.pointerId))return;jari.set(e.pointerId,[e.clientX,e.clientY]);if(jari.size!==2)return;
 const[a,b]=[...jari.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=svg.getBoundingClientRect(),[w,h]=size();
 const mx=(a[0]+b[0])/2-r.left-w/2,my=(a[1]+b[1])/2-r.top-h/2;
 if(cubit){const s=Math.max(30,Math.min(256*2**18/360,view.s*d/cubit.d));
  view.cx+=cubit.mx/view.s-mx/s;view.cy+=cubit.my/view.s-my/s;view.s=s;draw()}
 cubit={d:d||1,mx,my}});
svg.addEventListener('pointerup',lepas);svg.addEventListener('pointercancel',lepas);
svg.onpointerdown=e=>{if(!e.isPrimary)return;cancelAnimationFrame(anim);drag={x:e.clientX,y:e.clientY,moved:false,n:e.target.closest('.pin')?.dataset.n};svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{if(!drag||!e.isPrimary||jari.size>1)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;view.cx-=dx/view.s;view.cy-=dy/view.s;drag.x=e.clientX;drag.y=e.clientY;draw()};
svg.onpointerup=e=>{if(drag&&!drag.moved){
  if(placing){const b=svg.getBoundingClientRect(),[w,h]=size();
   const lo=+(view.cx+(e.clientX-b.left-w/2)/view.s).toFixed(6),la=+toLat(view.cy+(e.clientY-b.top-h/2)/view.s).toFixed(6);
   const r=placing,old={la:r.la,lo:r.lo,w:r.w};stopPlacing();Object.assign(r,{la,lo,wg:''});hitungW(r);save();chips();panel();draw();cariWilayah(r);
   toast('Titik lokasi disimpan',()=>{Object.assign(r,old);save();panel();draw()})}
  else if(drag.n)pick(+drag.n)}drag=null};
$('modes').onclick=e=>{const m=e.target.closest('button')?.dataset.m;if(m)setMode(m)};
svg.onpointercancel=()=>drag=null;
addEventListener('keydown',e=>{if($('mapmain').hidden||$('dlg').open)return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
let lebar=innerWidth;
addEventListener('resize',()=>{if(innerWidth!==lebar){lebar=innerWidth;fitRegion()}else draw()});

const elPenuh=document.documentElement,adaFS=()=>document.fullscreenElement||document.webkitFullscreenElement;
function setPenuh(on){document.body.classList.toggle('penuh',on);$('keluarPenuh').hidden=!on;$('full').textContent=on?'⛶ Keluar layar penuh':'⛶ Layar penuh';setTimeout(draw,150)}
async function layarPenuh(){
 if(adaFS()||document.body.classList.contains('penuh')){try{if(adaFS())await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}setPenuh(false);return}
 const req=elPenuh.requestFullscreen||elPenuh.webkitRequestFullscreen;
 try{if(req)await req.call(elPenuh)}catch(e){}
 setPenuh(true);
 if(!adaFS())toast('Layar penuh browser diblokir di sini, jadi halaman diperbesar di dalam jendela. Tekan F11 untuk layar penuh. Tekan Esc untuk keluar.')}
$('full').onclick=layarPenuh;$('keluarPenuh').onclick=layarPenuh;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('penuh'))setPenuh(false);else setTimeout(draw,150)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('penuh')&&!adaFS())setPenuh(false)});

function stats(){$('stats').innerHTML=[[D.filter(r=>r.s==='A').length,'Strategic Industry Partner'],[D.filter(r=>r.s==='B').length,'PKL Placement Confirmed'],[D.length,'Registered Industry Partners']].map(x=>`<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');}
const FULL={A:'Strategic Industry Partner',B:'PKL Placement Confirmed',C:'Proses Audiensi - Penjajakan',D:'Sudah Dihubungi - Komunikasi Awal',E:'Menunggu Respons - Follow-up',F:'Belum Tersedia - Kouta Penuh atau Ditolak',G:'(Belum ada status)'};
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const toISO=t=>{const m=/^(\d{1,2}) (\S+) (\d{4})$/.exec(t);const i=m?BLN.indexOf(m[2]):-1;return i<0?'':`${m[3]}-${String(i+1).padStart(2,'0')}-${m[1].padStart(2,'0')}`};
const fromISO=v=>{const[y,m,d]=v.split('-').map(Number);return`${d} ${BLN[m-1]} ${y}`};
const opts=sel=>Object.entries(FULL).map(([k,v])=>`<option value="${k}" ${k===sel?'selected':''}>${v}</option>`).join('');
let tm;
function toast(msg,undo){const el=$('toast');el.textContent=msg;el.hidden=false;
 if(undo){const b=document.createElement('button');b.textContent='Urungkan';b.onclick=()=>{el.hidden=true;undo()};el.append(b)}
 clearTimeout(tm);tm=setTimeout(()=>el.hidden=true,undo?10000:4000)}
function table(){
 const q=$('q').value.trim().toLowerCase(),f=$('fs').value;
 {const fwEl=$('fw'),ws=[...new Set(D.map(r=>r.w).filter(x=>x&&x!=='Tanpa lokasi'))].sort(),cur=ws.includes(fwEl.value)?fwEl.value:'';
  fwEl.innerHTML='<option value="">Semua wilayah</option>'+ws.map(w=>`<option value="${esc(w)}"${w===cur?' selected':''}>${esc(w)}</option>`).join('');fwEl.value=cur}
 const fw=$('fw').value;
 const L=D.filter(r=>(!f||r.s===f)&&(!fw||r.w===fw)&&(!q||[r.nm,r.kontak,r.hp,r.al].join(' ').toLowerCase().includes(q)));
 $('count').textContent=`${L.length} dari ${D.length} data`;
 const teks=v=>v?esc(v):'<span class="kosong">–</span>';
 $('rows').innerHTML=L.map(r=>`<tr data-n="${r.n}"><td class="c">${r.n}</td>
 <td><div class="nama">${esc(r.nm)}</div><div class="aksi"><button type="button" data-a="edit" aria-label="Edit ${esc(r.nm)}">✏️ Edit</button><button type="button" class="del" data-a="del" aria-label="Hapus ${esc(r.nm)}">🗑 Hapus</button></div></td>
 <td data-l="PIC">${teks(r.kontak)}</td><td data-l="No HP">${teks(r.hp)}</td><td data-l="Alamat" class="alamat">${teks(r.al)}</td><td data-l="Wilayah" class="wil">${r.w&&r.w!=='Tanpa lokasi'?esc(r.w):'<span class="kosong">–</span>'}</td>
 <td data-l="Status">${r.s==='G'?'<span class="kosong">Belum ada status</span>':`<span class="badge" style="--c:${ST[r.s][1]}">${FULL[r.s]}</span>`}</td><td data-l="MoU berakhir" class="c">${teks(r.mou)}</td>`
 +[...'KPIMR'].map(k=>`<td data-l="${KS[k]}" class="c ks${r.ks.includes(k)?' ada':''}">${r.ks.includes(k)?`<span class="ya" role="img" aria-label="${KS[k]}: ya">✓</span>`:`<span class="kosong" aria-label="${KS[k]}: tidak">–</span>`}</td>`).join('')
 +`</tr>`).join('')||'<tr><td colspan="13">Tidak ada data yang cocok.</td></tr>';
}
$('rows').onclick=e=>{const btn=e.target.closest('[data-a]');if(!btn)return;const r=D.find(r=>r.n===+btn.closest('tr').dataset.n);
 if(btn.dataset.a==='edit')return openForm(r);
 hapusTarget=r;$('hapusNama').textContent=r.nm;$('konfirmasi').showModal();$('batalHapus').focus()};
let hapusTarget=null;
$('batalHapus').onclick=()=>$('konfirmasi').close();
$('yaHapus').onclick=()=>{const r=hapusTarget;$('konfirmasi').close();
 D=D.filter(x=>x!==r);save();table();toast(`${r.nm} dihapus`,()=>{r.n-=.5;D.push(r);save();table()})};
let editing=null;const F=$('form').elements;
$('fks').insertAdjacentHTML('beforeend',[...'KPIMR'].map(k=>`<label><input type="checkbox" name="ks" value="${k}">${KS[k]}</label>`).join(''));
function openForm(r,fokus){editing=r;$('form').reset();$('ferr').textContent='';
 $('ftitle').textContent=r?'Ubah data industri':'Tambah industri';
 F.s.innerHTML=opts(r?r.s:'G');
 F.n.value=r?r.n:D.length+1;
 if(r){for(const k of['nm','kontak','hp','al'])F[k].value=r[k];F.mou.value=toISO(r.mou);F.pos.value=r.la==null?'':`${r.la}, ${r.lo}`;
  $('form').querySelectorAll('[name=ks]').forEach(c=>c.checked=r.ks.includes(c.value))}
 isiW();infoTitik();$('dlg').showModal();F[fokus||'nm'].focus()}
$('add').onclick=()=>openForm(null);$('cancel').onclick=()=>$('dlg').close();
function bacaTitik(teks){
 let s=teks.trim();if(!s)return null;
 try{s=decodeURIComponent(s)}catch(e){}
 const N='(-?\\d{1,3}(?:\\.\\d+)?)', pair=N+'\\s*,[\\s+]*'+N;
 const sah=(a,b)=>{a=+a;b=+b;return a>=-11&&a<=6.5&&b>=94&&b<=141.5?{la:+a.toFixed(6),lo:+b.toFixed(6)}:{err:'Koordinat berada di luar wilayah Indonesia.'}};
 let m=[...s.matchAll(new RegExp('!3d'+N+'!4d'+N,'g'))].pop();
 if(m)return sah(m[1],m[2]);
 m=new RegExp('[?&](?:q|query|ll|destination|center)=(?:loc:)?\\s*'+pair).exec(s)||new RegExp('/(?:search|place|dir)/'+pair).exec(s)||new RegExp('@'+pair).exec(s)||new RegExp('^\\(?\\s*'+pair+'\\s*\\)?$').exec(s);
 if(m)return sah(m[1],m[2]);
 const d=[...s.matchAll(/(\d+)\s*°\s*(\d+)\s*['′]\s*([\d.]+)\s*["″]\s*([NSEWLUBT])/gi)];
 if(d.length===2){const v=x=>(+x[1]+x[2]/60+x[3]/3600)*(/[SWB]/i.test(x[4])?-1:1);return sah(v(d[0]),v(d[1]))}
 if(/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|share\.google)/i.test(s))return{err:'Ini link pendek, koordinatnya tidak bisa dibaca. Buka link itu di browser, tunggu petanya muncul, lalu salin alamat panjang dari kotak alamat dan tempel di sini.'};
 return{err:'Koordinat tidak ditemukan. Tempel alamat panjang Google Maps atau angka koordinat, contoh: -6.9060, 107.7970'};
}
function infoTitik(){const p=bacaTitik($('form').elements.pos.value),el=$('posinfo');
 el.className='full '+(p?.err?'err':'ok');
 el.textContent=!p?'':p.err?p.err+' Data tetap bisa disimpan tanpa titik baru.':`✓ Titik terbaca: ${p.la}, ${p.lo}`}
$('form').elements.pos.oninput=infoTitik;
let gt;function prevW(){const p=bacaTitik(F.pos.value),ok=p&&!p.err;F.wx.placeholder='otomatis: '+namaWilayah(F.al.value,ok?p.la:null,ok?p.lo:null);
 clearTimeout(gt);if(ok)gt=setTimeout(async()=>{const n=await geoWilayah(p.la,p.lo),q=bacaTitik(F.pos.value);if(n&&q&&!q.err&&q.la===p.la&&q.lo===p.lo)F.wx.placeholder='dari peta: '+n},700)}
function isiW(){$('daftarW').innerHTML=[...new Set(D.map(r=>r.w))].filter(x=>x&&x!=='Lainnya'&&x!=='Tanpa lokasi').map(x=>`<option value="${esc(x)}">`).join('');F.wx.value=editing?editing.wx:'';prevW()}
F.al.addEventListener('input',prevW);F.pos.addEventListener('input',prevW);
$('cari').onclick=()=>{const F=$('form').elements,q=[F.nm.value,F.al.value].filter(Boolean).join(', ');
 window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),'_blank','noopener')};
function simpan(){const err=m=>$('ferr').textContent=m;
 const n=+F.n.value,nm=F.nm.value.trim(),pos=F.pos.value.trim();
 if(!Number.isInteger(n)||n<1)return err('NO harus berupa angka bulat mulai dari 1.');
 if(D.some(x=>x!==editing&&x.n===n))return err(`NO ${n} sudah dipakai.`);
 if(!nm)return err('Nama Perusahaan wajib diisi.');
 let la=null,lo=null,w='x';
 let gagalTitik=false;
 if(pos){const p=bacaTitik(pos);
  if(p.err){gagalTitik=true;if(editing){la=editing.la;lo=editing.lo;w=editing.w}}
  else{la=p.la;lo=p.lo;w=editing&&editing.la===la&&editing.lo===lo?editing.w:wilayah(la,lo)}}
 const rec={n,nm,kontak:F.kontak.value.trim(),hp:F.hp.value.trim(),al:F.al.value.trim(),s:F.s.value,
  mou:F.mou.value?fromISO(F.mou.value):(editing&&!toISO(editing.mou)?editing.mou:''),
  ks:[...$('form').querySelectorAll('[name=ks]:checked')].map(c=>c.value).join(''),la,lo,w,wx:F.wx.value.trim(),wg:la===null?'':(editing&&editing.la===la&&editing.lo===lo?editing.wg||'':geoCache.get(la.toFixed(4)+','+lo.toFixed(4))||'')};hitungW(rec);
 const wlama=new Set(D.filter(x=>x!==editing&&x.la!=null).map(x=>x.w));
 if(editing)Object.assign(editing,rec);else D.push(rec);
 on.add(rec.s);save();table();$('dlg').close();
 const tambah=!editing;
 if(tambah){$('q').value='';$('fs').value='';table()}
 const baris=$('rows').querySelector(`tr[data-n="${n}"]`);
 if(baris){baris.classList.add('baru');baris.scrollIntoView({block:'center'});setTimeout(()=>baris.classList.remove('baru'),6000)}
 toast((tambah?`✓ ${nm} ditambahkan. Total ${D.length} industri.`:'✓ Perubahan tersimpan.')+(gagalTitik?' Link peta tidak terbaca, titik belum diperbarui.':la===null?' Belum ada titik di peta.':'')+(la!==null&&!wlama.has(rec.w)?` 📍 Wilayah baru di peta: ${rec.w}.`:''));
 cariWilayah(rec);
 if(la!==null&&!$('data').hidden){const b=document.createElement('button');b.textContent='Lihat di peta';b.onclick=()=>{$('toast').hidden=true;region='all';tab(false);pick(n)};$('toast').append(b);clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,10000)}
 else if(gagalTitik){clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,10000)}
 if(!$('mapmain').hidden){if(sel!==null&&editing)sel=n;chips();panel();draw()}}
$('simpan').onclick=simpan;
$('form').onsubmit=e=>e.preventDefault();
$('form').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();simpan()}};
$('q').oninput=table;
$('fs').onchange=table;$('fw').onchange=table;
$('fs').innerHTML='<option value="">Semua status</option>'+Object.entries(FULL).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
function unduh(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('csv').onclick=()=>{
 const cell=v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
 const hp=v=>/^\d+$/.test(v)?`"=""${v}"""`:cell(v);
 const head=['NO','NAMA PERUSAHAAN','NAMA LENGKAP','NO HANDPHONE','ALAMAT PERUSAHAAN','WILAYAH','STATUS','TANGGAL BERAKHIRNYA MOU',...Object.values(KS)];
 const body=D.map(r=>[r.n,cell(r.nm),cell(r.kontak),hp(r.hp),cell(r.al),cell(r.w),cell(r.s==='G'?'':FULL[r.s]),cell(r.mou),...[...'KPIMR'].map(k=>r.ks.includes(k)?'Ya':'')].join(';'));
 unduh('daftar-industri.csv','\ufeffsep=;\r\n'+[head.join(';'),...body].join('\r\n'),'text/csv;charset=utf-8')};
$('bak').onclick=()=>unduh('cadangan-industri.json',JSON.stringify(D,null,1),'application/json');
$('res').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 let a=null;try{a=clean(JSON.parse(await f.text()))}catch(x){}
 if(!a)return toast('File cadangan tidak valid.');
 const old=D;D=a;save();table();toast('Cadangan dipulihkan',()=>{D=old;save();table()})};
$('reset').onclick=()=>{const old=D;D=clean(AWAL);save();table();toast('Data kembali ke data awal',()=>{D=old;save();table()})};
function tab(data){try{sessionStorage.setItem('petaMitraSMKBM-sesi-tab',data?'data':'peta')}catch(e){}document.body.classList.toggle('dataview',data);$('data').hidden=!data;$('mapmain').hidden=data;$('tools').hidden=data;
 $('tabData').setAttribute('aria-pressed',data);$('tabMap').setAttribute('aria-pressed',!data);
 if(data)table();else refresh()}
$('tabMap').onclick=()=>tab(false);$('tabData').onclick=()=>tab(true);
stats();
chips();panel();fitRegion();
try{if(sessionStorage.getItem('petaMitraSMKBM-sesi-tab')==='data')tab(true)}catch(e){}
try{localStorage.setItem(KEY+'-cek','1');localStorage.removeItem(KEY+'-cek')}catch(e){
 const p=document.createElement('div');p.setAttribute('role','alert');p.style.cssText='background:#be123c;color:#fff;padding:8px 14px;text-align:center;font-weight:600';
 p.textContent='PERHATIAN: di sini perubahan data tidak bisa disimpan. Unduh file, lalu buka dengan Chrome atau Edge.';document.querySelector('header').after(p)}
