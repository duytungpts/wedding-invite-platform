/* Bộ xếp thiệp và các mẫu. Mẫu chỉ nhận dữ liệu đã xếp sẵn, theo docs/KIEN-TRUC-HE-THONG.md mục 4. */
const Thiep=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const TPL={
 'khoi-mau':{name:'Khối màu',music:'nang-som',max:20,patterns:['P','L','PP','LPP','PPL']},
 'thu-son':{name:'Thư son',music:'canon',max:18,patterns:['P','L','PP','LPP','PPL']},
 'xep-lop':{name:'Xếp lớp',music:'nang-som',max:18,patterns:['P','L','PP','LL','LPP','PPL']},
 'mot-net':{name:'Một nét',music:'prelude',max:16,patterns:['P','L','PP','LPP']},
 'song-hanh':{name:'Song hành',music:'prelude',max:20,patterns:['P','L','PP','LPP','PPL']},
 'cham':{name:'Chạm',music:'canon',max:24,patterns:['P','L']}}

/* ---- màu ---- */
const f1=c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4
function lch(r,g,b){r=f1(r);g=f1(g);b=f1(b);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),a=1.9779984951*l-2.428592205*m+.4505937099*s,q=.0259040371*l+.7827717662*m-.808675766*s
 return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(a,q),(Math.atan2(q,a)*180/Math.PI+360)%360]}
function hex(L,C,h){let v;for(;;C*=.95){const a=C*Math.cos(h*Math.PI/180),q=C*Math.sin(h*Math.PI/180),l=(L+.3963377774*a+.2158037573*q)**3,m=(L-.1055613458*a-.0638541728*q)**3,s=(L-.0894841775*a-1.291485548*q)**3
  v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];if(Math.min(...v)>-.002&&Math.max(...v)<1.002||C<.004)break}
 return'#'+v.map(c=>Math.max(0,Math.min(255,Math.round(255*(c<=.0031308?12.92*c:1.055*Math.max(c,0)**(1/2.4)-.055)))).toString(16).padStart(2,'0')).join('')}
const NEU=['#3a3633','#f4f3f1','#d8d4ce'],hue=(h,C=.125)=>[hex(.41,C,h),hex(.965,Math.min(.014,C/6),h),hex(.87,Math.min(.05,C/2),h)]
const PRE={do:['Đỏ',hue(25)],la:['Xanh lá',hue(130)],bien:['Xanh biển',hue(240)]}
const custom=x=>{const[,C,h]=lch(...[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)));return C<.03?NEU:hue(h,Math.min(C,.15))}
/* px: mảng RGBA thu nhỏ của ảnh bìa */
function palette(px){const H=Array(36).fill(0);let n=0;for(let i=0;i<px.length;i+=4){const[L,C,h]=lch(px[i],px[i+1],px[i+2]);if(C<.035||L<.12||h>35&&h<85&&C<.13)continue;H[h/10|0]+=C;n++}
 if(n/(px.length/4)<.12)return NEU;const S=H.map((v,i)=>H[(i+35)%36]+v*2+H[(i+1)%36]);return hue(S.indexOf(Math.max(...S))*10+5)}

/* ---- ngày ---- */
const DOW=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy']
function jd(d,m,y){const a=(14-m)/12|0,Y=y+4800-a,M=m+12*a-3;return d+((153*M+2)/5|0)+365*Y+(Y/4|0)-(Y/100|0)+(Y/400|0)-32045}
function moon(k){const T=k/1236.85,r=Math.PI/180,T2=T*T,T3=T2*T;let J=2415020.75933+29.53058868*k+.0001178*T2-.000000155*T3+.00033*Math.sin((166.56+132.87*T-.009173*T2)*r)
 const M=359.2242+29.10535608*k-.0000333*T2-.00000347*T3,P=306.0253+385.81691806*k+.0107306*T2+.00001236*T3,F=21.2964+390.67050646*k-.0016528*T2-.00000239*T3
 const s=x=>Math.sin(x*r),C=(.1734-.000393*T)*s(M)+.0021*s(2*M)-.4068*s(P)+.0161*s(2*P)-.0004*s(3*P)+.0104*s(2*F)-.0051*s(M+P)-.0074*s(M-P)+.0004*s(2*F+M)-.0004*s(2*F-M)-.0006*s(2*F+P)+.001*s(2*F-P)+.0005*s(2*P+M)
 const d=T<-11?.001+.000839*T+.0002261*T2-.00000845*T3-.000000081*T*T3:-.000278+.000265*T+.000262*T2;return Math.floor(J+C-d+.5+7/24)}
function sun(j){const T=(j-2451545.5-7/24)/36525,r=Math.PI/180,M=357.5291+35999.0503*T-.0001559*T*T-.00000048*T**3,L=280.46645+36000.76983*T+.0003032*T*T+(1.9146-.004817*T-.000014*T*T)*Math.sin(r*M)+(.019993-.000101*T)*Math.sin(2*r*M)+.00029*Math.sin(3*r*M);return Math.floor((((L%360)+360)%360)/30)}
function m11(y){const k=Math.floor((jd(31,12,y)-2415021)/29.530588853);const n=moon(k);return sun(n)>=9?moon(k-1):n}
function lunar(d,m,y){const J=jd(d,m,y),k=Math.floor((J-2415021.076998695)/29.530588853);let ms=moon(k+1);if(ms>J)ms=moon(k);let a=m11(y),b=a,ly;if(a>=ms){ly=y;a=m11(y-1)}else{ly=y+1;b=m11(y+1)}
 const df=Math.floor((ms-a)/29);let mo=df+11,leap=false;if(b-a>365){const k0=Math.floor(.5+(a-2415021.076998695)/29.530588853);let i=1,t=sun(moon(k0+1)),last;do{last=t;i++;t=sun(moon(k0+i))}while(t!==last&&i<14);const o=i-1;if(df>=o){mo=df+10;leap=df===o}}
 if(mo>12)mo-=12;if(mo>=11&&df<4)ly--;return{d:J-ms+1,m:mo,leap,y:['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'][(ly+6)%10]+' '+['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'][(ly+8)%12]}}
function day(iso){if(!iso)return null;const[y,m,d]=iso.split('-').map(Number),x=new Date(y,m-1,d),l=lunar(d,m,y);return{y,m,d,dow:DOW[x.getDay()],pad:(new Date(y,m-1,1).getDay()+6)%7,len:new Date(y,m,0).getDate(),lun:`Nhằm ngày ${l.d} tháng ${l.m}${l.leap?' nhuận':''} năm ${l.y}`}}
const time=t=>{if(!t)return'';const[h,m]=t.split(':').map(Number);return`${h>12?h-12:h||12} giờ${m?' '+m:''} ${h<11?'sáng':h<13?'trưa':h<18?'chiều':'tối'}`}

/* ---- xếp ảnh ---- */
const kind=a=>{const r=a.w/a.h;return r>=1.15?'L':r<=.87?'P':'S'}
function rows(ph,pats){const n=ph.length,b=Array(n+1).fill(null);b[0]={c:0}
 for(let i=0;i<n;i++)b[i]&&pats.forEach((p,k)=>{const j=i+p.length;if(j>n)return;let c=b[i].c+(b[i].k===k?.3:0)+(p.length===1?.2:0);[...p].forEach((f,x)=>{const q=kind(ph[i+x].a);if(q!=='S'&&q!==f)c+=100});if(!b[j]||c<b[j].c)b[j]={c,k,i}})
 const o=[];for(let j=n;j>0;j=b[j].i)o.unshift({p:pats[b[j].k],ph:ph.slice(b[j].i,j)});return o}
const MUSIC={canon:'Canon, piano',prelude:'Prelude, piano','nang-som':'Nắng sớm, guitar'}
function compose(c,x={}){const t=TPL[c.tpl],role=r=>c.photos.find(p=>p.role===r),al=c.photos.filter(p=>!p.role),cv=role('cover')
 const s=c.style||'photo';return{...c,track:c.music==='none'?null:MUSIC[c.music]?c.music:t.music,cover:cv,brideP:role('bride'),groomP:role('groom'),rows:rows(al.slice(0,t.max),t.patterns),over:al.slice(t.max),day:day(c.date),
  col:s==='photo'?cv?.a.pal||NEU:s[0]==='#'?custom(s):PRE[s][1],guest:x.guest,wishes:x.wishes||[],mode:x.mode||'guest',old:x.old}}

/* ---- mảnh dùng chung ---- */
const img=(p,alt='')=>`<img src="${p.a.url}" alt="${esc(p.cap||alt)}" draggable="false" data-id="${p.a.id}" data-r="${p.a.w/p.a.h}" data-x="${p.focus?.x??.5}" data-y="${p.focus?.y??(p.a.w>p.a.h?.4:.3)}" class="${p.fit==='contain'?'all':''}">`
const cover=v=>v.cover?img(v.cover,'Cô dâu và chú rể'):'<div class="nocover">Chưa có ảnh bìa</div>'
const fig=(f,p,cl='',st='')=>`<figure class="${f} ${cl}" style="${st}"><div>${img(p)}</div>${p.cap?`<figcaption>${esc(p.cap)}</figcaption>`:''}</figure>`
const cal=v=>`<div class="cal">${['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<b>${x}</b>`).join('')}${Array.from({length:v.day.len},(_,i)=>`<span ${i?'':`style="grid-column:${v.day.pad+1}"`} class="${i+1===v.day.d?'x':''}">${i+1}</span>`).join('')}</div>`
const par=(a,b)=>[a&&'Ông '+a,b&&'Bà '+b].filter(Boolean).map(esc)
const evs=v=>v.events.filter(e=>e.label||e.venue).map(e=>({...e,when:[time(e.time),e.date&&e.date!==v.date?`${day(e.date).dow}, ${e.date.split('-').reverse().join('/')}`:''].filter(Boolean).join(', '),map:(e.addr||e.venue)&&'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([e.venue,e.addr].filter(Boolean).join(', '))}))
const evb=(e,c)=>`<div class="ev ${c}"><h3 class="h s">${esc(e.label)}</h3>${e.when?`<p>${esc(e.when)}</p>`:''}${e.venue?`<p><b>${esc(e.venue)}</b></p>`:'<p>Chưa có địa điểm</p>'}${e.addr?`<p>${esc(e.addr)}</p>`:''}${e.map?`<a class="lk" href="${e.map}" target="_blank" rel="noopener">Xem đường đi</a>`:''}</div>`
const acts=v=>`<div class="acts"><button class="btn" data-o="rsvp">Xác nhận tham dự</button>${v.gift?.on?'<button class="btn o" data-o="gift">Gửi mừng cưới</button>':''}</div>`
const st=v=>v.studio?`<p class="st">Thiệp do <u>${esc(v.studio)}</u> thực hiện<br><button type="button" class="lk hoi" data-o="lead">Nhờ studio làm thiệp cho tôi</button></p>`:''
const B=v=>esc(v.bride||'Cô dâu'),G=v=>esc(v.groom||'Chú rể'),K=v=>!v.guest?'bạn':esc(v.guest.length>14?v.guest:v.guest.replace(/ /g,'\u00a0'))
const dm=v=>v.day?`ngày ${v.day.d} tháng ${v.day.m}`:'trong ngày cưới'

const two=n=>String(n).padStart(2,'0')
const con=(a,b,t,k)=>par(a,b).length?`${t} của<br>${par(a,b).join('<br>')}`:k
const wls=v=>v.wishes.map(w=>`<p><q>${esc(w.text)}</q><br><b>${esc(w.name)}</b></p>`).join('')
const HY='<svg viewBox="0 0 100 96" aria-hidden="true"><path pathLength="1" fill="none" stroke="currentColor" stroke-width="5" d="M4 12h92M27 2v20M73 2v20M10 22h34M56 22h34M12 31h30v14H12zM58 31h30v14H58zM20 45v11M34 45v11M66 45v11M80 45v11M2 58h96M12 68h30v24H12zM58 68h30v24H58z"/></svg>'
const row=(v,f)=>v.rows.map(r=>`<div class="row ${r.p} ${r.p.length===1?'one':''}" data-box>${r.ph.map((p,i)=>f(r.p[i],p)).join('')}</div>`)

/* ---- các mẫu ---- */
const V={
'thu-son':v=>{const d=v.day,ng=(p,n,h,k)=>`<div>${p?`<figure>${img(p,k)}</figure>`:''}<h2 class="s" data-fit="38,25">${n}</h2><p>${h}</p></div>`
 return`<div class="ts"><section class="op"><p>${v.guest?`Trân trọng gửi<b>${esc(v.guest)}</b>`:'Thiệp mời cưới'}</p><div class="cua"><figure>${cover(v)}</figure><div class="canh">${HY}</div><div class="canh">${HY}</div></div><h1 class="s"><span data-fit="54,25" style="display:block">${B(v)}</span><i>và</i><span data-fit="54,25" style="display:block">${G(v)}</span></h1></section>
 <section class="inv"><div class="hy" data-pin data-dai>${HY}</div><p>${esc(v.words)}</p></section>
 <section class="fam">${ng(v.brideP,B(v),con(v.bF,v.bM,'Con gái','Cô dâu'),'Cô dâu')}${ng(v.groomP,G(v),con(v.gF,v.gM,'Con trai','Chú rể'),'Chú rể')}</section>
 ${d?`<section class="date"><h2 class="s">Ngày lành</h2><div class="ba"><span>${d.dow}</span><b class="so">${d.d}</b><span>Tháng ${d.m}</span></div><p>${d.y}<br>${d.lun}</p>${cal(v)}</section>`:''}
 <section class="evs">${evs(v).map(e=>evb(e,'')).join('')}</section>
 ${v.rows.length?`<section class="alb">${row(v,(f,p)=>fig(f,p,'rv')).join('')}</section>`:''}
 ${v.wishes.length?`<section class="wl"><h2 class="s">Lời chúc</h2>${wls(v)}</section>`:''}
 <section class="bye"><div class="khep" data-pin data-dai aria-hidden="true"><span>${HY}</span><span>${HY}</span></div><h2 class="s">Hẹn gặp ${K(v)}<br>${dm(v)}</h2>${acts(v)}${st(v)}</section></div>`},
'xep-lop':v=>{const d=v.day,pb=par(v.bF,v.bM),pg=par(v.gF,v.gM),ng=(p,n,h,k)=>`<div>${p?`<figure>${img(p,k)}</figure>`:''}<h2 data-fit="42,26">${n}</h2><p>${h}</p></div>`
 const cb=ng(v.brideP,B(v),con(v.bF,v.bM,'Con gái','Cô dâu'),'Cô dâu'),cg=ng(v.groomP,G(v),con(v.gF,v.gM,'Con trai','Chú rể'),'Chú rể'),ev=evs(v)
 const L=[['op',`<h1 data-fit="58,30">${B(v)}</h1><h1 data-fit="58,30">và ${G(v)}</h1><figure>${cover(v)}</figure>`],
  ['inv',`<h2>Kính mời ${K(v)}</h2><p class="${v.words.length>140?'dai':''}">${esc(v.words)}</p>`],
  ...(v.brideP||v.groomP?[v.brideP||pb.length?['ng',cb]:0,v.groomP||pg.length?['ng r',cg]:0]:pb.length||pg.length?[['ng',cb+cg]]:[]),
  d&&['date',`<p class="so">${d.d}</p><h2>${d.dow}, tháng ${d.m}<br>năm ${d.y}</h2><p>${d.lun}</p>${cal(v)}`],
  ev.length&&['',`<div class="evs">${ev.map(e=>evb(e,'')).join('')}</div>`],
  ...row(v,(f,p)=>fig(f,p,'')).map(r=>['alb',r]),
  v.wishes.length&&['wl',`<h2>Lời chúc</h2>${wls(v)}`],
  ['bye',`<h2>Hẹn gặp ${K(v)}<br>${dm(v)}</h2>${acts(v)}${st(v)}`]].filter(Boolean)
 return`<div class="xl">${L.map(([c,h],i)=>`<section class="lp l${i%4} ${c}"><div class="nd">${h}</div></section>`).join('')}</div>`},
'song-hanh':v=>{const d=v.day,doi=p=>`<div class="nua">${img(p,'Cô dâu và chú rể')}</div><div class="nua" aria-hidden="true">${img(p)}</div>`
 const ln=(p,n,h,k)=>`<div class="ln" data-q>${p?`<figure>${img(p,k)}</figure>`:''}<div><h2 data-fit="34,21">${n}</h2><p>${h}</p></div></div>`
 const len=n=>`<div class="cot"><div>${n.map(x=>`<b>${two(x)}</b>`).join('')}</div></div>`,md=(x,m)=>(x-1+m*4)%m+1
 return`<div class="sh"><section class="op" data-pin><div class="stk"><h1 data-fit="58,19">${B(v)}</h1>${v.cover?`<figure class="doi">${doi(v.cover)}</figure>`:`<figure class="doi">${cover(v)}</figure>`}<h1 class="g" data-fit="58,19">${G(v)}</h1></div></section>
 <section class="inv"><h2>Kính mời<br>${K(v)}</h2><p>${esc(v.words)}</p></section>
 <section class="lan">${ln(v.brideP,B(v),con(v.bF,v.bM,'Con gái','Cô dâu'),'Cô dâu')}${ln(v.groomP,G(v),con(v.gF,v.gM,'Con trai','Chú rể'),'Chú rể')}</section>
 ${d?`<section class="date"><h2>${d.dow}, ngày ${d.d}<br>tháng ${d.m}, ${d.y}</h2><div class="cots" data-pin data-dai aria-hidden="true">${len([d.d-3,d.d-2,d.d-1,d.d].map(x=>md(x,31)))}${len([d.m,d.m+1,d.m+2,d.m+3].map(x=>md(x,12)))}</div><p>${d.lun}</p>${cal(v)}</section>`:''}
 <section class="evs">${evs(v).map(e=>evb(e,'')).join('')}</section>
 ${v.rows.length?`<section class="alb">${row(v,(f,p)=>f==='L'?`<figure class="L" data-pin data-dai><div class="doi">${doi(p)}</div>${p.cap?`<figcaption>${esc(p.cap)}</figcaption>`:''}</figure>`:fig(f,p,'rv').replace('<figure','<figure data-q')).join('')}</section>`:''}
 ${v.wishes.length?`<section class="wl"><h2>Lời chúc</h2>${wls(v)}</section>`:''}
 <section class="bye" data-pin data-dai><h2>Hẹn gặp ${K(v)}<br>${dm(v)}</h2>${acts(v)}${st(v)}</section></div>`},
'khoi-mau':v=>{const d=v.day,pb=par(v.bF,v.bM),pg=par(v.gF,v.gM);return`<div class="k"><section class="open"><div class="bk"></div>${d?`<p class="ng s">${two(d.d)}<br>${two(d.m)}<small>${d.dow}<br>${d.y}</small></p>`:''}<figure>${cover(v)}</figure><div class="nm"><h1 class="s"><span data-fit="43,25">${B(v)}</span><span data-fit="43,25"><i>và</i>${G(v)}</span></h1></div></section>
 <section class="inv"><h2 class="s">Kính mời<br>${K(v)}</h2><p>${esc(v.words)}</p></section>
 ${pb.length||pg.length?`<section class="fam"><div><h3 class="s">Nhà gái</h3>${pb.join('<br>')}</div><div><h3 class="s">Nhà trai</h3>${pg.join('<br>')}</div></section>`:''}
 ${v.brideP?`<section class="who"><figure class="w rv"><div style="height:100%">${img(v.brideP,'Cô dâu')}</div></figure><p class="t s">${B(v)}<small>Cô dâu</small></p></section>`:''}${v.groomP?`<section class="who b"><figure class="r w rv"><div style="height:100%">${img(v.groomP,'Chú rể')}</div></figure><p class="t s">${G(v)}<small>Chú rể</small></p></section>`:''}
 ${d?`<section class="date"><p class="so s" aria-hidden="true">${d.d}</p><h2 class="h s">${d.dow}<br>${d.d} tháng ${d.m}, ${d.y}</h2><p>${d.lun}</p>${cal(v)}</section>`:''}
 <section class="evs">${evs(v).map(e=>evb(e,'')).join('')}</section>
 ${v.rows.length?`<section class="alb">${v.rows.map(r=>`<div class="row ${r.p} ${r.p.length===1?'one':''}">${r.ph.map((p,i)=>fig(r.p[i],p,'w rv'+(i%2?' r':''))).join('')}</div>`).join('')}</section>`:''}
 ${v.wishes.length?`<section class="wl"><h2 class="s">Lời chúc</h2>${v.wishes.map(w=>`<p><q>${esc(w.text)}</q><br><b>${esc(w.name)}</b></p>`).join('')}</section>`:''}
 <section class="bye"><h2 class="s">Hẹn gặp ${K(v)}<br>${dm(v)}</h2>${acts(v)}</section>${st(v)}</div>`},
'mot-net':v=>{const d=v.day,tb=par(v.bF,v.bM),tg=par(v.gF,v.gM);return`<div class="n"><svg aria-hidden="true"></svg>
 <div class="top tx"><p>Trân trọng kính mời ${K(v)}</p><h1 class="h wr rv" data-fit="84,44"><u>${B(v)}</u></h1><h1 class="h wr rv" data-fit="84,44"><u>${G(v)}</u></h1></div>
 <figure class="cover rv" data-a="cover">${cover(v)}</figure>
 <div class="msg tx"><p class="h">Chúng mình cưới</p>${esc(v.words)}</div>
 <div class="pr">${v.brideP?`<figure class="fb rv">${img(v.brideP,'Cô dâu')}</figure>`:''}<div class="tb tx ${v.brideP?'':'full'}"><p class="h" data-fit="42,27">${B(v)}</p>${tb.length?'Con gái của<br>'+tb.join('<br>'):'Cô dâu'}</div>
 <div class="ring" data-a="ring"></div>${v.groomP?`<figure class="fg rv">${img(v.groomP,'Chú rể')}</figure>`:''}<div class="tg tx ${v.groomP?'':'nofig'}"><p class="h" data-fit="42,27">${G(v)}</p>${tg.length?'Con trai của<br>'+tg.join('<br>'):'Chú rể'}</div></div>
 <div class="gap" data-a="gap"></div>
 ${d?`<div class="dt tx"><p class="h">Tháng ${d.m}, ${d.y}</p><p>${d.dow}, ngày ${d.d}<br>${d.lun}</p></div><div class="tx" data-a="cal">${cal(v)}</div>`:''}
 ${evs(v).map(e=>evb(e,'tx')).join('')}
 ${v.rows.map(r=>`<div class="gap" data-a="gap"></div><div class="row ${r.p.length===1?'one':''}">${r.ph.map((p,i)=>fig(r.p[i],p,'rv')).join('')}</div>`).join('')}
 ${v.wishes.length?`<div class="gap" data-a="gap"></div><div class="wl tx"><p class="h">Lời chúc</p>${v.wishes.map(w=>`<p><q>${esc(w.text)}</q><br><b>${esc(w.name)}</b></p>`).join('')}</div>`:''}
 <div class="gap" data-a="gap"></div><div class="house" data-a="house"></div><div class="end tx"><p class="h" style="padding-top:24px">Về chung một nhà</p>${acts(v)}</div>${st(v)}</div>`},
'cham':v=>{const d=v.day,duo=(p,n,c)=>`<div class="ci ${c}">${p?img(p,c==='b'?'Cô dâu':'Chú rể'):`<b>${n.trim().split(/\s+/).pop()[0]}</b>`}${c==='g'?'<i></i>':''}</div>`,ho=(a,b,t)=>par(a,b).length?`${t}<br>${par(a,b).join('<br>')}`:''
 return`<div class="cham"><section class="pin op" data-pin><div class="stk"><h1 class="b" data-fit="58,27">${B(v)}</h1><figure><div>${cover(v)}</div></figure><h1 class="g" data-fit="58,27">${G(v)}</h1></div></section>
 <section class="say"><h2>Kính mời ${K(v)}</h2><p class="${v.words.length>140?'dai':''}" data-say>${esc(v.words)}</p></section>
 <section class="pin two" data-pin><div class="stk"><div class="nb"><h2 data-fit="40,24">${B(v)}</h2><p>${ho(v.bF,v.bM,'Con gái của')||'Cô dâu'}</p></div><div class="duo">${duo(v.brideP,B(v),'b')}${duo(v.groomP,G(v),'g')}<em>và</em></div><div class="ng"><h2 data-fit="40,24">${G(v)}</h2><p>${ho(v.gF,v.gM,'Con trai của')||'Chú rể'}</p></div></div></section>
 ${d?`<section class="pin ngay" data-pin data-late><div class="stk"><h2>Ngày chúng mình<br>về chung một nhà</h2><div class="dia"><p class="th">${d.dow}</p><p class="so">${d.d}</p><p class="th">tháng ${d.m}, ${d.y}</p><p>${d.lun}</p>${cal(v)}</div></div></section>`:''}
 <section class="evs">${evs(v).map(e=>evb(e,'')).join('')}</section>
 ${v.rows.length?`<section class="pin strip" data-pin><div class="stk"><div class="tr">${v.rows.map(r=>fig(r.p,r.ph[0])).join('')}</div></div></section>`:''}
 ${v.wishes.length?`<section class="wl"><h2>Lời chúc</h2>${v.wishes.map(w=>`<p><q>${esc(w.text)}</q><br><b>${esc(w.name)}</b></p>`).join('')}</section>`:''}
 <section class="bye"><h2>Hẹn gặp ${K(v)}<br>${dm(v)}</h2>${acts(v)}${st(v)}</section></div>`}}

/* ---- chạy trong trang ---- */
let view,hook={},io,line=null,cur=0,running=false,calm=false
/* đặt điểm giữ vào giữa khung, không vượt mép ảnh */
function place(){$$('img[data-r]').forEach(e=>{const F=e.clientWidth/e.clientHeight;if(!F)return;const k=e.dataset.r/F,q=(c,k)=>Math.max(0,Math.min(1,(c*k-.5)/(k-1)))*100;e.style.objectPosition=e.classList.contains('all')||Math.abs(k-1)<.005?'50% 50%':k>1?q(+e.dataset.x,k)+'% 50%':'50% '+q(+e.dataset.y,1/k)+'%'})}
/* chữ nhỏ dần đến khi vừa một dòng, tới mức thấp nhất thì xuống dòng */
function fit(){$$('[data-fit]').forEach(e=>{const[a,b]=e.dataset.fit.split(',').map(Number);let s=a;e.style.whiteSpace='nowrap';e.style.fontSize=s+'px';while(s>b&&e.scrollWidth>e.clientWidth+1)e.style.fontSize=--s+'px';if(e.scrollWidth>e.clientWidth+1)e.style.whiteSpace='normal'})}
/* Một nét: nối các điểm mốc đã đo trên trang */
function route(){const n=$('.n'),A=k=>$$(`[data-a="${k}"]`,n);const o=e=>{let x=0,y=0,q=e;while(q&&q!==n){x+=q.offsetLeft;y+=q.offsetTop;q=q.offsetParent}return{x,y,w:e.offsetWidth,h:e.offsetHeight}}
 const sh=(s,dy)=>s.replace(/(-?[\d.]+) (-?[\d.]+)(?=[ ,]|$)/g,(m,x,y)=>x+' '+(+y+dy).toFixed(1));let d=o(A('cover')[0]).y-326
 let P=sh('M-10 292 C60 332 150 262 230 288 S372 296 368 400 S374 640 344 700 C300 762 120 694 60 710 C8 726 16 650 44 654 C74 660 46 744 110 756 C150 762 172 790 195 810 C150 780 138 740 168 734 C184 731 194 746 195 756 C197 744 208 730 224 734 C252 742 238 780 195 810 C150 838 12 820 12 890',d)
 let X=12,Y=890+d;const down=y=>{if(y<=Y)return;const m=(Y+y)/2,w=(X<200?-1:1)*Math.min(5,(y-Y)*.04);P+=` C${X-w} ${Y+(y-Y)*.3} ${X+w} ${Y+(y-Y)*.7} ${X} ${y}`;Y=y}
 const cross=y=>{y=Math.max(y,Y);down(y);const s=X<200?1:-1,x=a=>s>0?a:390-a;P+=` C${x(12)} ${y+48} ${x(104)} ${y+62} ${x(196)} ${y+36} S${x(378)} ${y+4} ${x(378)} ${y+72}`;X=s>0?378:12;Y=y+72}
 const r=o(A('ring')[0]);down(r.y);const y=r.y+66;P+=` C14 ${y-14} 44 ${y} 76 ${y} a30 30 0 0 0 0 -60 a30 30 0 0 0 0 60 l42 0 a30 30 0 0 0 0 -60 a30 30 0 0 0 0 60 C186 ${y} 186 ${y+44} 120 ${y+48} S12 ${y+56} 12 ${y+110}`;Y=y+110
 const c=A('cal')[0],g=A('gap').map(o),h=o(A('house')[0]);let i=0
 if(c){cross(g[i++].y+6);const e=o($('.x',c)),cx=e.x+e.w/2,cy=e.y+e.h/2;down(cy-62);P+=` C378 ${cy-34} 372 ${cy-25} 352 ${cy-25} L${cx} ${cy-25} a25 25 0 0 0 0 50 a25 25 0 0 0 0 -50 a26 26.5 0 0 0 0 53 L352 ${cy+28} C372 ${cy+28} 378 ${cy+38} 378 ${cy+68}`;Y=cy+68}
 for(;i<g.length;i++){if(i===g.length-1&&X<200)break;if(g[i].y+6<Y)continue;cross(g[i].y+6)}
 down(h.y);const b=h.y+146;P+=` C12 ${b} 60 ${b} 130 ${b} l0 -90 l-18 14 l83 -68 l83 68 l-18 -14 l0 90 l-48 0 l0 -45 a17 17 0 0 0 -34 0 l0 45 L400 ${b}`;return P}
function prep(){line=null;const n=$('.n');if(!n)return;const s=$('svg',n),H=n.offsetHeight;s.setAttribute('viewBox',`0 0 390 ${H}`);s.style.height=H+'px';s.innerHTML=`<path d="${route()}"/>`;const p=s.firstChild,T=p.getTotalLength(),N=Math.round(T/3),Q=[],y=[];let m=0;for(let i=0;i<=N;i++){const q=p.getPointAtLength(T*i/N);Q.push(q.x.toFixed(1)+' '+q.y.toFixed(1));m=Math.max(m,q.y);y.push(m)}
 const S=60,g=[];for(let i=0;i<N;i+=S)g.push('M'+Q.slice(i,Math.min(N,i+S)+1).join('L'));s.innerHTML=g.map(d=>`<path d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" visibility="hidden"/>`).join('');line={N,S,y,Q,e:$$('path',s)};if(calm)cur=N;else{s.insertAdjacentHTML('beforeend',`<path class="tip" d="M0 7C-11 -1 -7 -9 0 -4C7 -9 11 -1 0 7Z"/>`);line.tip=$('.tip',s)}cur=Math.min(cur,N);pen()
 const z=$('#card').clientWidth/390;n.style.transform=`scale(${z})`;$('#card').style.height=H*z+'px';n.z=z}
function pen(){line.e.forEach((e,i)=>{const v=Math.max(0,Math.min(1,(cur-i*line.S)/Math.min(line.S,line.N-i*line.S)));if(e.v!==v){e.v=v;e.setAttribute('stroke-dashoffset',1-v);e.setAttribute('visibility',v?'visible':'hidden')}});if(line.tip){const[x,y]=line.Q[Math.round(cur)].split(' ');line.tip.setAttribute('transform',`translate(${x} ${y})`)}}
function loop(){const n=$('.n');if(line&&n&&!calm){const Y=(innerHeight*.78-n.getBoundingClientRect().top)/n.z;let t=line.y.findIndex(v=>v>Y);if(t<0)t=line.N;const d=t-cur;if(Math.abs(d)>.3){cur=Math.abs(d)<1?t:cur+Math.sign(d)*Math.min(Math.abs(d),Math.max(2.5,Math.abs(d)*.05));pen()}}if(!calm)scrolled();requestAnimationFrame(loop)}
/* ---- chuyển động khi cuộn ---- */
let drift=[],pins=[],lop=[],lastY=-1
/* hướng vào của từng phần tử, theo từng mẫu */
const MOVE={
'thu-son':[['.op>p','d'],['.op h1 span','z'],['.inv p','u'],['.fam>div:first-child','l'],['.fam>div:last-child','r'],['.date h2','d'],['.ba span:first-child','l'],['.ba span:last-child','r'],['.date>p','u'],['.cal b','z'],['.ev>*','u'],['.row figure','u'],['.wl p','lr'],['.acts .btn','z'],['.st','u']],
'xep-lop':[['.op h1','l'],['.ng figure','z'],['.ng p','u'],['.date p:not(.so)','u'],['.cal b','z'],['.ev>:not(h3)','u'],['.row figure','tltr'],['.wl p','lr'],['.acts .btn','z'],['.st','u']],
'song-hanh':[['.inv h2','l'],['.inv p','r'],['.date h2','l'],['.date>p','r'],['.cal b','z'],['.ev','lr'],['.wl p','lr']],
'khoi-mau':[['.inv p','u'],['.fam div:first-child','l'],['.fam div:last-child','r'],['.who .t','u'],['.date .cal b','z'],['.date>p:not(.so)','u'],['.ev>:not(h3)','u'],['figcaption','u'],['.wl p','lr'],['.acts .btn','z'],['.st','u']],
'mot-net':[['.top>p','d'],['.cover','o'],['.fb','tl'],['.fg','tr'],['.tb','r'],['.tg','l'],['.dt','l'],['.cal b','z'],['.ev>*','u'],['.row figure','tltr'],['.wl p+p','lr'],['.end .h','z'],['.acts .btn','z'],['.st','u']],
'cham':[['.say h2','u'],['.cal b','z'],['.ev>:not(h3)','u'],['.wl p','lr'],['.acts .btn','z'],['.st','u']]}
const WORDS={'thu-son':'.wl h2,.bye h2','xep-lop':'.inv h2,.inv p,.date h2,.ev h3,.wl h2,.bye h2','song-hanh':'.ev h3,.wl h2','khoi-mau':'.inv h2,.date h2,.ev h3,.wl h2,.bye h2','mot-net':'.msg .h','cham':'.ev h3,.wl h2,.bye h2'}
function words(e){let i=0;[...e.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();n.data.split(/([ \n]+)/).forEach(w=>{if(!w.trim())return w&&f.append(' ');const s=document.createElement('span');s.className='wd fx fx-u';s.style.setProperty('--i',i++*1.4);s.textContent=w;f.append(s)});n.replaceWith(f)})}
function dress(){const T=view.tpl,add=(e,k,i=0)=>{e.classList.add('fx','fx-'+k);e.style.setProperty('--i',i)}
 $$(WORDS[T]).forEach(words)
 for(const[s,k]of MOVE[T])$$(s).forEach((e,n)=>{const i=[...e.parentNode.children].indexOf(e);add(e,k==='lr'?'lr'[n%2]:k==='tltr'?['tl','tr'][n%2]:k,e.closest('.cal')?i:Math.min(i,5)*1.2)})
 $$('[data-say]').forEach(e=>{e.innerHTML=e.textContent.split(/(\s+)/).map(w=>w.trim()?`<span>${esc(w)}</span>`:w).join('')})
 $$('.cal span').forEach((e,i)=>add(e,'z',(i%7)*.9))
 const heart='<svg viewBox="-12 -12 24 24"><path d="M0 9C-15 -2 -9 -12 0 -5C9 -12 15 -2 0 9Z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',paper=T!=='mot-net',n=paper?34:12;
 $('#card').insertAdjacentHTML('afterbegin',`<div class="fall ${paper?'paper':''} ${T}" aria-hidden="true"><div>${Array.from({length:n},(_,i)=>`<i style="--x:${(i*61.8+4)%96}%;--w:${paper?8+i%4*3:11+i%4*4}px;--t:${paper?2.6+i%5*.5:10+i%5*2.3}s;--dl:${paper?(i%9)*.13:-i*1.7}s;opacity:${paper?1:.4}"><b>${paper?'':heart}</b></i>`).join('')}</div></div>`)}
/* cuộn nhanh thì hiện gần như ngay, không để khoảng trắng */
function reveal(e,fast){e.classList.toggle('now',!!fast);e.classList.add('in');if(e.matches('.so'))count(e)}
function count(e){const n=+e.textContent,t0=performance.now(),f=t=>{const p=Math.min(1,(t-t0)/1100);e.textContent=Math.max(1,Math.round(n*(1-(1-p)**3)));if(p<1&&e.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}
function measure(){lastY=-1;const tr=$('.strip .tr');if(tr){const ex=Math.max(0,tr.scrollWidth-tr.parentNode.clientWidth),s=tr.closest('.strip');s.style.setProperty('--ex',ex+'px');s.style.height=`calc(var(--vh) + ${Math.round(ex*.85)}px)`}
 $$('.cham .two').forEach(e=>{e.classList.remove('free');const k=[...$('.stk',e).children],h=k.reduce((a,x)=>a+x.offsetHeight+26,0);e.classList.toggle('free',h>innerHeight-10)})
 pins=$$('[data-pin],[data-say]').map(e=>{const r=e.getBoundingClientRect(),w=e.matches('[data-say]');return{e,y:r.top+scrollY,h:r.height,w:w&&$$('span',e),late:e.matches('[data-late]')&&$$('.fx,.so',e),dai:e.matches('[data-dai]')}})
 const mx=document.documentElement.scrollHeight-innerHeight;for(const p of pins)if(p.dai){p.b=Math.max(1,Math.min(p.y+p.h/2-innerHeight*.45,mx-4));p.a=Math.min(p.y-innerHeight*.92,p.b-120)}
 let yl=0;lop=$$('.xl .lp').map((e,i)=>{const h=e.offsetHeight;if(i)yl+=parseFloat(getComputedStyle(e).marginTop);const o={e:e.firstChild,y:yl};yl+=h;e.style.setProperty('--top',Math.min(0,innerHeight-h)+'px');return o})
 drift=$$('.k figure img:not(.all),.n figure img:not(.all),.k .who,.k .so,[data-q],.ts .row img:not(.all)').map(e=>{const b=e.tagName==='IMG'?e.closest('figure'):e.closest('[data-box],section'),r=b.getBoundingClientRect();return{e,img:e.tagName==='IMG',y:r.top+scrollY,h:r.height}})}
function scrolled(){const y=scrollY,H=innerHeight;if(y!==lastY){lastY=y
  for(const p of drift){if(p.y>y+H+80||p.y+p.h<y-80)continue;const v=Math.max(-1,Math.min(1,(p.y+p.h/2-y-H/2)/((H+p.h)/2)));p.img?p.e.style.translate='0 '+(-v*5.5).toFixed(2)+'%':p.e.style.setProperty('--q',v.toFixed(3))}
  for(const p of pins){if(p.w){const t=(y+H*.82-p.y)/(p.h+H*.32),n=Math.round(t*p.w.length);p.w.forEach((s,i)=>s.classList.toggle('lit',i<n));continue}
   if(p.y>y+H*1.2||p.y+p.h<y-H*.2)continue;const t=Math.max(0,Math.min(1,p.dai?(y-p.a)/(p.b-p.a):p.e.matches('.free')?(y+H*.7-p.y)/(p.h*.6):(y-p.y)/Math.max(1,p.h-H)));p.e.style.setProperty('--t',t.toFixed(4));if(p.late&&t>.3){p.late.forEach(e=>reveal(e));p.late=0}}
  lop.forEach((l,i)=>{const n=lop[i+1],c=n?Math.max(0,Math.min(1,(y+H-n.y)/H)):0;if(l.c!==c){l.c=c;l.e.style.setProperty('--cv',c.toFixed(3))}})
  if(y+H>=document.documentElement.scrollHeight-4)$$('.fx:not(.in),.rv:not(.in)').forEach(e=>reveal(e))}}
function layout(){fit();if($('.n'))prep();else $('#card').style.height='';place();if(!calm)measure()}
function mount(v,h={},still=false){const y=scrollY,same=view?.tpl===v.tpl;view=v;hook=h;calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches;if(!same)cur=0;
 ['--c','--p','--m'].forEach((k,i)=>document.documentElement.style.setProperty(k,v.col[i]));document.body.classList.toggle('still',still);document.body.classList.toggle('live',!calm);$('#card').innerHTML=V[v.tpl](v)
 if(!calm)dress();layout();io?.disconnect();if(calm)$$('.rv').forEach(e=>e.classList.add('in'));else{io=new IntersectionObserver(e=>e.forEach(x=>{const r=x.boundingClientRect;if(x.isIntersecting||r.bottom<0){reveal(x.target,r.top<innerHeight*.3&&scrollY>40);const s=x.target.closest('.bye');if(s)$('.fall')?.classList.add('go');io.unobserve(x.target)}}),{threshold:.05,rootMargin:'0px 0px -5% 0px'});$$('.rv,.fx,.so').forEach(e=>e.closest('[data-late]')||io.observe(e))}
 music(still);scrollTo(0,same?y:0);if(!running){running=true;loop();document.fonts.ready.then(layout);document.fonts.addEventListener('loadingdone',layout)}}
function show(id){const e=$(`img[data-id="${id}"]`);if(!e)return false;if(e.closest('.strip')&&calm){e.scrollIntoView({block:'center',inline:'center'});return true}const r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top-(innerHeight-r.height)/2,behavior:'smooth'});return true}
function replay(){if(!view)return;const v=view;view=undefined;mount(v,hook)}
const shut={preview:'Khách trả lời ở đây sau khi thiệp được xuất bản.',review:'Đây là bản xem thử nên chưa gửi được.',sample:'Đây là thiệp mẫu nên chưa gửi được.'}
function sheet(k){let D=$('dialog');if(!D){D=document.createElement('dialog');document.body.append(D);D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-x]'))D.close()});D.addEventListener('submit',send)}
 const v=view,off=shut[v.mode],o=v.old;D.dataset.k=k;D.innerHTML=k==='lead'?`<form novalidate><h2>Nhờ ${esc(v.studio)} làm thiệp</h2><label for="ln">Tên của bạn</label><input id="ln" autocomplete="name" value="${esc(v.guest||'')}"><label for="lp">Số điện thoại</label><input id="lp" type="tel" autocomplete="tel"><label class="dy"><input type="checkbox" id="lo"> Tôi đồng ý để ${esc(v.studio)} lưu tên, số điện thoại và gọi lại tư vấn làm thiệp.</label><button class="btn" ${off?'disabled':''}>Gửi cho studio</button><p class="msgx" role="status">${off||''}</p><button type="button" class="btn o" data-x>Đóng</button></form>`:k==='gift'?`<h2>Mừng cưới</h2><p>${esc(v.gift.bank||'Ngân hàng chưa nhập')}</p><p class="num">${esc(v.gift.num||'Chưa có số tài khoản')}</p><p>${esc(v.gift.name||'')}</p><button class="btn o" data-x style="margin-top:18px">Đóng</button>`
 :`<form novalidate><h2>${v.guest?esc(v.guest)+' sẽ đến chứ?':'Bạn sẽ đến chứ?'}</h2>${v.guest?'':'<label for="rn">Tên của bạn</label><input id="rn" autocomplete="name">'}<div class="ch"><label><input type="radio" name="yn" value="1" ${!o||o.yes?'checked':''}> Sẽ đến</label><label><input type="radio" name="yn" value="0" ${o&&!o.yes?'checked':''}> Không đến được</label></div>
 <div id="nf" ${o&&!o.yes?'hidden':''}><label for="nn">Số người đến, tính cả bạn</label><select id="nn">${[1,2,3,4,5,6,7,8,9,10].map(x=>`<option ${x===(o?.n||1)?'selected':''}>${x}</option>`).join('')}</select></div>
 <label for="wt">Lời chúc, không bắt buộc</label><textarea id="wt" rows="3"></textarea><button class="btn" ${off?'disabled':''}>${o?'Gửi lại câu trả lời':'Gửi câu trả lời'}</button><p class="msgx" role="status">${off||(o?(o.yes?`Bạn đã nhận lời, ${o.n} người.`:'Bạn đã báo không đến được.'):'')}</p><button type="button" class="btn o" data-x>Đóng</button></form>`
 D.oninput=e=>{if(e.target.name==='yn')$('#nf').hidden=e.target.value==='0'};D.showModal()}
function send(e){e.preventDefault();const f=e.target,m=$('.msgx',f)
 if($('#lp',f)){const n=$('#ln').value.trim(),p=$('#lp').value.trim(),bad=!n?['Nhập tên của bạn.','#ln']:!/^(0|\+84)\d{9}$/.test(p.replace(/[\s.]/g,''))?['Nhập số điện thoại đủ 10 số.','#lp']:!$('#lo').checked?['Đánh dấu đồng ý để studio được gọi lại.','#lo']:0;if(bad){m.textContent=bad[0];return $(bad[1]).focus()}
  hook.lead?.({name:n,phone:p});$('.btn',f).disabled=true;m.textContent='Đã gửi. Studio sẽ gọi lại cho bạn.';return}
 const nm=view.guest||$('#rn').value.trim();if(!nm){m.textContent='Nhập tên của bạn để gửi.';return $('#rn').focus()}
 const yes=f.yn.value==='1',n=yes?+$('#nn').value:0,w=$('#wt').value.trim();hook.reply?.({name:nm,yes,n,wish:w});view.old={yes,n};$('#wt').value='';$('.btn',f).textContent='Gửi lại câu trả lời';m.textContent=(yes?`Đã gửi. Hẹn gặp ${n} người vào ngày cưới.`:'Đã gửi. Cảm ơn bạn đã báo.')+(w?' Lời chúc sẽ hiện sau khi được duyệt.':'')}
/* Nhạc chỉ tải và phát sau lần chạm đầu tiên của khách. Khách đã tắt thì không tự bật lại */
let au,want=null,away=false
function music(still){let b=$('#mus');const k=still?null:view.track
 if(!k){au?.pause();b?.remove();return}
 if(!b){b=document.createElement('button');b.id='mus';b.type='button';b.innerHTML='<i></i><i></i><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>';document.body.append(b)}
 if(au?.dataset.k!==k){au?.pause();au=new Audio;au.preload='none';au.loop=true;au.dataset.k=k;au.src='../assets/nhac/'+k+'.mp3';au.onplay=au.onpause=label;au.onerror=()=>{want=false;$('#mus')?.remove()};if(want)play()}
 label()}
function label(){const b=$('#mus');if(!b)return;const on=!au.paused;b.classList.toggle('on',on);b.classList.toggle('new',want===null);b.setAttribute('aria-label',on?'Tắt nhạc':'Bật nhạc')}
function play(){want=true;au.play().catch(()=>{want=null;label()});label()}
function boot(){
 document.addEventListener('visibilitychange',()=>{if(!au)return;if(document.hidden){away=!au.paused;au.pause()}else if(away&&want){away=false;play()}})
 document.addEventListener('click',e=>{if($('#mus')){if(e.target.closest('#mus')){if(au.paused)play();else{want=false;au.pause()}}else if(want===null&&!e.target.closest('a'))play()}
  const o=e.target.closest('[data-o]');if(o)sheet(o.dataset.o)})
 let w=0;addEventListener('resize',()=>{if($('#card').children.length&&innerWidth!==w){w=innerWidth;layout()}})}
return{TPL,MUSIC,PRE,compose,palette,kind,lunar,mount,show,replay,boot,esc,day}
})()
