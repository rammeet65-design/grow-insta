const KEY='grow-insta-starter-v1';
const empty={plans:[],captions:[],requests:[]};
let data;try{data={...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{data={...empty}}
const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));render()};
const el=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function list(id,items,kind){el(id).innerHTML=items.length?items.map(x=>`<article class="item"><div><strong>${safe(x.title||x.caption)}</strong><p>${safe(x.notes||x.details||x.caption||'')}</p><small>${safe(x.meta||x.tags||'')}</small></div><button class="delete" data-kind="${kind}" data-id="${x.id}" type="button">Remove</button></article>`).join(''):'<div class="item"><small>Nothing here yet — add your first idea above.</small></div>'}
function render(){el('post-count').textContent=data.plans.length;el('caption-count').textContent=data.captions.length;el('request-count').textContent=data.requests.filter(x=>x.status!=='done').length;list('plans-list',data.plans.map(x=>({...x,meta:[x.platform,x.date,x.status].filter(Boolean).join(' · ')})),'plans');list('captions-list',data.captions,'captions');list('requests-list',data.requests.map(x=>({...x,meta:x.status||'New'})),'requests')}
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
el('plan-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.plans.unshift({id:id(),title:f.get('title'),platform:f.get('platform'),date:f.get('date'),status:f.get('status'),notes:f.get('notes')});e.currentTarget.reset();save()});
el('caption-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.captions.unshift({id:id(),caption:f.get('caption'),tags:f.get('tags')});e.currentTarget.reset();save()});
el('request-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.requests.unshift({id:id(),title:f.get('title'),details:f.get('details'),status:'new'});e.currentTarget.reset();save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kind]');if(!b)return;const kind=b.dataset.kind;data[kind]=data[kind].filter(x=>x.id!==b.dataset.id);save()});
render();