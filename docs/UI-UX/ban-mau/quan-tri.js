/* Các màn hình đại lý ngoài phần tạo thiệp: A01, A06, A07, A08, A09, A11 và website W01, W03, W04.
   Dùng chung biến với prototype-tao-thiep.html. */
const SEC=(h,t)=>({h,t})
const pages={
 home:{name:'Trang chủ',title:'Thiệp cưới online của riêng hai bạn',intro:'Chọn một mẫu, gửi ảnh cưới và thông tin buổi lễ. Studio làm thiệp và gửi link để hai bạn mời khách.',secs:[SEC('Gửi ảnh và thông tin','Hai bạn gửi ảnh cưới, ngày giờ và địa điểm.'),SEC('Soát thiệp','Hai bạn mở link xem thử và báo chỗ cần sửa.'),SEC('Mời khách','Mỗi khách nhận một link có tên riêng.')]},
 cap:{name:'Cặp đôi',title:'Những cặp đôi đã làm thiệp',intro:'Hình ảnh được giới thiệu khi cặp đôi đồng ý.',secs:[]},
 gia:{name:'Bảng giá',title:'Bảng giá',intro:'Studio tư vấn gói phù hợp với ngày cưới và số khách của hai bạn.',secs:[SEC('Thiệp online','Liên hệ để nhận báo giá.\nMột mẫu thiệp, link riêng từng khách.'),SEC('Chụp ảnh và thiệp','Liên hệ để nhận báo giá.\nThiệp dùng ngay bộ ảnh vừa chụp.')]},
 lienhe:{name:'Liên hệ',title:'Nhờ studio làm thiệp',intro:'Để lại số điện thoại, studio sẽ gọi lại để nhận thông tin và ảnh cưới.',secs:[]}}
let pg='home',col=null

/* ---- website ---- */
const secs=k=>{const l=pages[k].secs.filter(s=>s.h.trim()||s.t.trim());return l.length?`<div class="gs">${l.map(s=>`<div><h3>${esc(s.h)}</h3><p>${esc(s.t)}</p></div>`).join('')}</div>`:''}
function site(on,html){const nav=[['home','Trang chủ'],['kho','Mẫu thiệp'],['cap','Cặp đôi'],['gia','Bảng giá'],['lienhe','Liên hệ']]
 over('Website của studio, cặp đôi đang xem',`<div class="whd" style="--w:${brand.color}"><b>${brand.logo?`<img src="${brand.logo}" alt="${esc(brand.name)}">`:esc(brand.name)}</b>${nav.map(([k,l])=>`<button data-act="${k}" ${k===on?'aria-current="page"':''}>${l}</button>`).join('')}</div><div class="site" style="--w:${brand.color}">${html}</div>`)}
function home(){const p=pages.home,l=onsite();pick0=null
 site('home',`<h1 class="lead">${esc(p.title)}</h1><p class="intro">${esc(p.intro)}</p><p><button class="btn" data-act="lienhe">Liên hệ studio</button></p>${l.length?`<h2>Mẫu thiệp</h2>${khoGrid(l.slice(0,8))}<p style="margin-top:22px"><button class="btn ghost" data-act="kho">Xem tất cả mẫu</button></p>`:''}${secs('home')}`)}
function cap(){const p=pages.cap,l=invs.filter(i=>i.pub&&i.consent)
 site('cap',`<h1>${esc(p.title)}</h1><p class="muted">${esc(p.intro)}</p>${l.length?`<div class="cps">${l.map(i=>{const c=i.pub.photos.find(x=>x.role==='cover'),[y,m]=i.pub.date.split('-');return`<div><img src="${assets[c.id].url}" alt=""><b style="font-weight:600">${esc(i.pub.bride)} và ${esc(i.pub.groom)}</b><br><span class="muted">Tháng ${+m}, ${y}</span></div>`}).join('')}</div>`:'<div class="empty" style="margin-top:28px"><h2>Chưa có cặp đôi nào để giới thiệu</h2><p>Hai bạn xem trước các mẫu thiệp nhé.</p><button class="btn" data-act="kho">Xem mẫu thiệp</button></div>'}${secs('cap')}`)}
function gia(){const p=pages.gia;site('gia',`<h1>${esc(p.title)}</h1><p class="muted">${esc(p.intro)}</p>${secs('gia')}<p style="margin-top:36px"><button class="btn" data-act="lienhe">Nhờ studio tư vấn</button></p>`)}

/* ---- A08 mẫu của tôi ---- */
const SRC={goi:'Theo gói',mua:'Đã mua',tang:'Được tặng'}
const thumb=(k,t)=>`<span class="pic ${TPL[k]?'':'no'}">${TPL[k]?`<img src="assets/common/mau-${k}.jpg" alt="">`:'Chưa có thiết kế<br>chỉ dùng để thử luồng mua'}</span><h2>${esc(t.name)}</h2>`
const tabsM=on=>`<div class="tabs" role="tablist"><button role="tab" aria-selected="${on==='mine'}" data-act="mine">Mẫu của tôi</button><button role="tab" aria-selected="${on==='store'}" data-act="store">Kho mẫu mới</button></div>`
function mineView(){cur=null;const a=ME(),l=TT.usable(a)
 show(`<h1 style="margin-bottom:14px">Mẫu thiệp</h1>${tabsM('mine')}<p class="muted" style="margin-bottom:22px">Tắt một mẫu thì mẫu đó không hiện trên website, bạn vẫn tạo thiệp bằng mẫu đó được.</p>
 ${l.length?`<div class="mine">${l.map(k=>{const t=TT.S.tpls[k];return`<div>${thumb(k,t)}<p class="muted small">${SRC[TT.source(a,k)]}</p><label class="check"><input type="checkbox" data-hide="${k}" ${a.hidden.includes(k)?'':'checked'} ${TPL[k]?'':'disabled'}>Hiện trên website</label>${TPL[k]?`<button class="link" data-act="trial" data-k="${k}">Xem thử</button>`:''}</div>`}).join('')}</div>`:'<div class="empty"><h2>Chưa có mẫu nào</h2><p>Gói của bạn chưa có mẫu. Liên hệ nền tảng để kiểm tra.</p></div>'}`,'mine')}
/* ---- A09 kho mẫu mới ---- */
function store(){cur=null;const a=ME(),S=TT.S,g=TT.gifts(a),l=Object.entries(S.tpls).filter(([k,t])=>t.st==='ban'&&!TT.source(a,k)&&(!col||t.cols.includes(col)))
 const state=(k,t)=>{const p=TT.pending(a,k),r=S.orders.find(o=>o.ag===a.id&&o.tpl===k)
  if(t.right!=='Bán lẻ')return`<p class="muted small">Có trong gói ${t.right}. Liên hệ nền tảng để nâng gói.</p>`
  if(p)return`<p><span class="tag">Chờ duyệt</span></p><p class="small" style="margin-top:6px">Mã chuyển khoản ${p.code}</p><button class="link" data-act="cancelbuy" data-id="${p.id}">Hủy yêu cầu</button>`
  return`<p style="margin-bottom:8px">${TT.money(t.price)}</p>${r?.st==='tuchoi'?`<p class="err" style="margin-bottom:8px">Lần trước bị từ chối: ${esc(r.reason)}</p>`:''}<div class="row"><button class="btn" data-act="buy" data-k="${k}">Mua</button>${g?`<button class="btn ghost" data-act="gift" data-k="${k}">Dùng 1 lượt tặng</button>`:''}</div>`}
 show(`<h1 style="margin-bottom:14px">Mẫu thiệp</h1>${tabsM('store')}<p class="muted" style="margin-bottom:16px">Mẫu mua một lần, dùng mãi khi site còn hạn. ${g?`Bạn còn ${g} lượt chọn mẫu tặng trong năm.`:'Bạn không còn lượt chọn mẫu tặng trong năm.'}</p>
 <div class="chips"><button class="sm" data-act="col" data-k="" aria-pressed="${!col}">Tất cả</button>${S.cols.map(c=>`<button class="sm" data-act="col" data-k="${esc(c)}" aria-pressed="${col===c}">${esc(c)}</button>`).join('')}</div>
 ${l.length?`<div class="mine">${l.map(([k,t])=>`<div>${thumb(k,t)}${t.cols.length?`<p class="muted small">${t.cols.map(esc).join(', ')}</p>`:''}${TPL[k]?`<button class="link" data-act="trial" data-k="${k}">Xem thử</button>`:''}<div style="margin-top:6px">${state(k,t)}</div></div>`).join('')}</div>`:`<div class="empty"><h2>Chưa có mẫu mới</h2><p>${col?'Bộ sưu tập này chưa có mẫu nào bạn chưa có.':'Bạn đã có tất cả mẫu đang bán.'}</p></div>`}`,'mine')}
function pay(o){const t=TT.S.tpls[o.tpl];show(`<div style="max-width:520px"><button class="link" data-act="store">Về kho mẫu</button><h1 style="margin-bottom:8px">Chuyển khoản để mở mẫu</h1><p style="margin-bottom:22px">Yêu cầu mua ${esc(t.name)} đã được gửi. Mẫu mở trong vòng 5 phút sau khi nền tảng xác nhận đã nhận tiền.</p>
 <table><tbody><tr><td>Số tiền</td><td><b>${TT.money(o.price)}</b></td></tr><tr><td>Nội dung chuyển khoản</td><td><b>${o.code}</b></td></tr><tr><td>Tài khoản nhận</td><td class="muted">Điền khi xây dựng</td></tr></tbody></table><div class="row" style="margin-top:22px"><button class="btn" data-act="copycode" data-k="${o.code}">Chép nội dung</button><button class="btn ghost" data-act="store">Xong</button></div></div>`,'mine')}

/* ---- A11 báo cáo ---- */
let month=null
function report(){cur=null;const now=TT.today().slice(0,7),ms=[now,TT.plus(now+'-01',-1).slice(0,7)];month??=now;const live=month===now,p=invs.filter(i=>i.pub),r=p.flatMap(i=>i.replies),n=v=>v.toLocaleString('vi-VN'),[y,m]=month.split('-')
 const web=asks.filter(a=>a.src==='Website').length,views=p.reduce((a,i)=>a+(i.views||0),0)
 show(`<div class="top"><h1>Báo cáo tháng ${+m}, ${y}</h1><label style="margin:0">Chọn tháng <select id="month" style="width:auto;margin-left:8px">${ms.map(x=>`<option value="${x}" ${x===month?'selected':''}>Tháng ${+x.slice(5)}, ${x.slice(0,4)}</option>`).join('')}</select></label></div>
 ${live?`<div class="stats"><p><b>${p.length}</b>thiệp đang mở cho khách</p><p><b>${n(views)}</b>lượt xem thiệp</p><p><b>${r.length}</b>khách đã trả lời</p><p><b>${asks.length}</b>khách hỏi làm thiệp</p></div>
 <section class="sec"><h2>Từng thiệp</h2>${p.length?`<table><thead><tr><th>Cặp đôi</th><th>Lượt xem</th><th>Trả lời</th></tr></thead><tbody>${p.map(i=>`<tr><td>${esc(couple(i))}</td><td>${n(i.views||0)}</td><td>${i.replies.length}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">Chưa có thiệp nào được xuất bản.</p>'}<p class="hint">Lượt xem là số lần mở, không phải số người.</p></section>
 <section class="sec"><h2>Khách hỏi đến từ đâu</h2><table><tbody><tr><td>Website</td><td>${web}</td></tr><tr><td>Cuối thiệp cưới</td><td>${asks.length-web}</td></tr></tbody></table></section>`:'<div class="empty"><h2>Chưa có dữ liệu trong tháng này</h2><p>Số liệu bắt đầu có từ tháng bạn xuất bản thiệp đầu tiên.</p></div>'}`,'report')}

/* ---- A07 website ---- */
function web(){cur=null;const p=pages[pg]
 show(`<div class="top"><h1>Website</h1><button class="btn ghost" data-act="${pg}">Xem trang này</button></div><div class="tabs" role="tablist">${Object.entries(pages).map(([k,x])=>`<button role="tab" aria-selected="${k===pg}" data-act="page" data-k="${k}">${x.name}</button>`).join('')}</div>
 <form id="fweb" novalidate style="max-width:640px"><div class="f"><label for="wt">Tiêu đề</label><input id="wt" value="${esc(p.title)}"></div><div class="f"><label for="wi">Giới thiệu</label><textarea id="wi">${esc(p.intro)}</textarea></div>
 <h2>${pg==='gia'?'Các gói':'Các mục nội dung'}</h2><p class="muted small" style="margin-bottom:16px">Tối đa bốn mục. Bỏ trống cả tên và nội dung thì mục đó không hiện.</p>
 ${p.secs.map((s,n)=>`<div class="evx"><div class="f"><label for="h${n}">${pg==='gia'?'Tên gói':'Tên mục'}</label><input id="h${n}" value="${esc(s.h)}"></div><div class="f"><label for="t${n}">${pg==='gia'?'Giá và mô tả':'Nội dung'}</label><textarea id="t${n}">${esc(s.t)}</textarea></div><button type="button" class="link" data-act="secdel" data-n="${n}">Bỏ mục này</button></div>`).join('')}
 ${p.secs.length<4?'<p style="margin-bottom:26px"><button type="button" class="btn ghost" data-act="secadd">Thêm một mục</button></p>':''}
 ${pg==='cap'?`<h2>Cặp đôi được giới thiệu</h2><p class="muted small" style="margin-bottom:12px">Chỉ hiện ảnh bìa, tên và tháng cưới. Không dẫn tới thiệp.</p>${invs.filter(i=>i.pub).map(i=>`<label class="check" style="margin-bottom:12px"><input type="checkbox" data-consent="${invs.indexOf(i)}" ${i.consent?'checked':''}>${esc(couple(i))} đã đồng ý cho giới thiệu</label>`).join('')||'<p class="muted">Chưa có thiệp nào được xuất bản.</p>'}`:''}
 <button class="btn" style="margin-top:10px">Lưu trang</button></form>`,'web')}
const keep=()=>{const p=pages[pg];p.title=$('#wt').value.trim();p.intro=$('#wi').value.trim();p.secs=p.secs.map((_,n)=>SEC($('#h'+n).value,$('#t'+n).value))}

/* ---- A06 thương hiệu ---- */
const lum=h=>{const[r,g,b]=[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
const okColor=h=>1.05/(lum(h)+.05)>=4.5
let logo0
function settings(){cur=null;logo0=brand.logo;const a=ME()
 show(`<h1 style="margin-bottom:24px">Cài đặt</h1><form id="fset" novalidate style="max-width:480px"><div class="f"><label for="sn">Tên studio</label><input id="sn" value="${esc(brand.name)}"><p class="hint">Hiện trên website và ở cuối thiệp.</p></div>
 <div class="f"><span class="lab">Logo, không bắt buộc</span><div id="lg">${logoBox()}</div><input type="file" id="slogo" accept="image/png,image/jpeg,image/webp" hidden></div>
 <div class="f"><label for="sc">Màu chính của website</label><input id="sc" type="color" value="${brand.color}" style="width:90px;padding:4px"><p class="hint">Dùng cho nút và liên kết. Màu quá nhạt sẽ khó đọc chữ trắng trên nút.</p></div><button class="btn">Lưu</button></form>
 <section class="sec" style="margin-top:34px;max-width:480px"><h2>Gói đang dùng</h2><table><tbody><tr><td>Gói</td><td>${a.plan}</td></tr><tr><td>Hạn dùng</td><td>${TT.vn(a.exp)}</td></tr><tr><td>Dung lượng ảnh</td><td>${a.used.toLocaleString('vi-VN')} / ${TT.GB[a.plan]} GB</td></tr></tbody></table></section>`,'settings')}
const logoBox=()=>`${logo0?`<img class="logo" src="${logo0}" alt="Logo hiện tại">`:''}<button type="button" class="btn ghost" data-act="picklogo">${logo0?'Đổi logo':'Chọn ảnh logo'}</button>${logo0?' <button type="button" class="link" data-act="nologo">Bỏ logo</button>':''}`

/* ---- A01 đăng nhập ---- */
function login(){over('',`<div class="login"><form id="flog" novalidate><h1 style="margin-bottom:6px">${esc(brand.name)}</h1><p class="muted" style="margin-bottom:24px">Đăng nhập để làm thiệp và xem phản hồi.</p><div class="f"><label for="le">Email</label><input id="le" type="email" autocomplete="off"></div><div class="f"><label for="lw">Mật khẩu</label><input id="lw" type="password" autocomplete="off"></div><button class="btn" style="width:100%">Đăng nhập</button><p class="hint" style="margin-top:16px">Bản mẫu: nhập gì cũng vào được, đừng dùng mật khẩu thật. Gõ mật khẩu “sai” để xem lúc nhập nhầm.</p></form></div>`);$('.gbar').remove();$('#le').focus()}

const redo={mine:mineView,store,settings}
Object.assign(act,{home,cap,gia,mine:mineView,store,report,web,settings,logout:login,
 page:e=>{pg=e.dataset.k;web()},secadd:()=>{keep();pages[pg].secs.push(SEC('',''));web();$('#h'+(pages[pg].secs.length-1)).focus()},secdel:e=>{keep();pages[pg].secs.splice(+e.dataset.n,1);web()},
 col:e=>{col=e.dataset.k||null;store()},
 trial:e=>{const k=e.dataset.k;cardView('Xem thử '+TPL[k].name,'',()=>data(SAMPLE(k,START[k]),'sample'))},
 buy:e=>{const o=TT.buy(ME(),e.dataset.k);o?pay(o):(store(),toast('Mẫu này đã có yêu cầu hoặc đã được mở.'))},
 gift:e=>{const k=e.dataset.k;if(TT.useGift(ME(),k)){mineView();toast(`Đã mở ${TT.S.tpls[k].name}. Còn ${TT.gifts(ME())} lượt tặng.`)}else store()},
 cancelbuy:e=>{const o=TT.S.orders.find(o=>o.id===+e.dataset.id);if(o?.st==='cho'){o.st='huy';TT.save();toast('Đã hủy yêu cầu mua.')}store()},
 copycode:e=>copy(e.dataset.k,'Đã chép nội dung chuyển khoản.'),
 picklogo:()=>$('#slogo').click(),nologo:()=>{logo0='';$('#lg').innerHTML=logoBox()}})
document.addEventListener('change',e=>{const t=e.target,a=ME()
 if(t.dataset.hide){const k=t.dataset.hide;a.hidden=t.checked?a.hidden.filter(x=>x!==k):[...a.hidden,k];TT.save();toast(t.checked?'Mẫu đã hiện trên website.':'Đã ẩn khỏi website. Bạn vẫn tạo thiệp bằng mẫu này được.')}
 if(t.dataset.consent){invs[t.dataset.consent].consent=t.checked;toast(t.checked?'Cặp đôi đã hiện trên website.':'Đã gỡ cặp đôi khỏi website.')}
 if(t.id==='month'){month=t.value;report()}
 if(t.id==='slogo'&&t.files[0]){const r=new FileReader;r.onload=()=>{const m=new Image;m.onload=()=>{logo0=r.result;$('#lg').innerHTML=logoBox()};m.onerror=()=>toast('Tệp này không mở được. Dùng ảnh PNG hoặc JPG.');m.src=r.result};r.readAsDataURL(t.files[0])}})
document.addEventListener('submit',e=>{const id=e.target.id
 if(id==='fweb'){if(!check([['wt',$('#wt').value.trim(),'Nhập tiêu đề trang.']]))return;keep();toast('Đã lưu. Website hiện nội dung mới.')}
 if(id==='fset'){const c=$('#sc').value;if(!check([['sn',$('#sn').value.trim(),'Nhập tên studio.'],['sc',okColor(c),'Màu này quá nhạt, chữ trên nút sẽ khó đọc. Chọn màu đậm hơn.']]))return;brand.name=$('#sn').value.trim();brand.color=c;brand.logo=logo0;$('#brand').textContent=brand.name;toast('Đã lưu thương hiệu.')}
 if(id==='flog'){const w=$('#lw').value;if(!check([['le',$('#le').value.trim(),'Nhập email.'],['lw',w,'Nhập mật khẩu.']]))return;if(w==='sai')return check([['lw',0,'Email hoặc mật khẩu chưa đúng.']]);act.back();list()}})
/* site chính vừa đổi gói, giá hoặc duyệt đơn */
TT.on(()=>{if(!$('#guest').hidden)return;const on=$('[data-nav].on')?.dataset.nav,k=on==='mine'?$('[data-act=store][aria-selected=true]')?'store':'mine':on;if(redo[k])redo[k]();else if(on==='list'&&!cur&&!$('#fnew'))list()})
list()
