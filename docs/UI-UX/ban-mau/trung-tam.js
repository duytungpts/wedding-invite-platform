/* Dữ liệu dùng chung giữa bản mẫu site chính và bản mẫu đại lý. Lưu trong trình duyệt, chỉ để bấm thử. */
const TT=(()=>{
const KEY='ban-mau-trung-tam-1',RANK=['Basic','Pro','Ultra','Bán lẻ'],GIFT={Basic:0,Pro:2,Ultra:6},GB={Basic:5,Pro:15,Ultra:40}
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date)
const plus=(s,m)=>{const[y,mo,d]=s.split('-').map(Number),l=new Date(y,mo-1+m+1,0).getDate();return iso(new Date(y,mo-1+m,Math.min(d,l)))}
const vn=s=>s?s.split('-').reverse().join('/'):'',money=n=>n.toLocaleString('vi-VN')+'đ'
const T=(name,right,cols=[],price=0,st='ban')=>({name,right,cols,price,st})
const seed=()=>({cols:['New Release','New Vogue'],
 tpls:{'khoi-mau':T('Khối màu','Basic'),'thu-son':T('Thư son','Basic'),'xep-lop':T('Xếp lớp','Basic',['New Release']),'mot-net':T('Một nét','Pro'),'song-hanh':T('Song hành','Pro',['New Release']),'cham':T('Chạm','Ultra',['New Vogue']),
  'le-1':T('Mẫu bán lẻ 1','Bán lẻ',['New Release'],400000),'le-2':T('Mẫu bán lẻ 2','Bán lẻ',['New Vogue'],500000)},
 ags:[{id:'an-nhien',name:'An Nhiên Studio',domain:'annhienstudio.vn',email:'studio@example.com',plan:'Ultra',exp:plus(today(),11),used:3.2,own:[],hidden:[],ver:'1.0.0',up:true},
  {id:'vi-du-2',name:'Studio ví dụ 2',domain:'vidu2.example.com',email:'vidu2@example.com',plan:'Basic',exp:plus(today(),1),used:4.7,own:[],hidden:[],ver:'1.0.0',up:true}],
 orders:[],wave:null})
let S;const load=()=>{try{S=JSON.parse(localStorage.getItem(KEY))||seed()}catch{S=seed()}return S};load()
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const ag=id=>S.ags.find(a=>a.id===id),lv=p=>RANK.indexOf(p)
/* mẫu được dùng = theo gói + đã mua + được tặng */
const source=(a,id)=>{const o=a.own.find(o=>o.tpl===id),t=S.tpls[id];return o?o.src:t.st!=='nhap'&&t.right!=='Bán lẻ'&&lv(t.right)<=lv(a.plan)?'goi':null}
const usable=a=>Object.keys(S.tpls).filter(id=>source(a,id))
/* đầu năm sử dụng hiện tại, đúng cả khi site được gia hạn sớm */
const year=a=>{let n=0;while(plus(a.exp,n)>today())n-=12;return plus(a.exp,n)}
const gifts=a=>Math.max(0,GIFT[a.plan]-a.own.filter(o=>o.src==='tang'&&!o.manual&&o.date>=year(a)).length)
const pending=(a,id)=>S.orders.find(o=>o.ag===a.id&&o.tpl===id&&o.st==='cho')
const expired=a=>a.exp<today()
return{RANK,GIFT,GB,today,plus,vn,money,save,load,ag,lv,source,usable,gifts,pending,expired,get S(){return S},reset(){S=seed();save()},
 buy(a,id){if(pending(a,id)||source(a,id))return null;const n=S.orders.length+1,o={id:n,ag:a.id,tpl:id,price:S.tpls[id].price,code:'MAU'+String(1000+n),date:today(),st:'cho'};S.orders.unshift(o);save();return o},
 useGift(a,id){if(gifts(a)<1||source(a,id))return false;const p=pending(a,id);if(p)p.st='huy';a.own.push({tpl:id,src:'tang',date:today()});save();return true},
 approve(o){if(o.st!=='cho')return false;o.st='duyet';o.done=today();const a=ag(o.ag);if(!source(a,o.tpl))a.own.push({tpl:o.tpl,src:'mua',date:today(),price:o.price});save();return true},
 on(f){addEventListener('storage',e=>{if(e.key===KEY){load();f()}})}}
})()
