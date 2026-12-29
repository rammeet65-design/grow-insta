const KEY='grow-insta-browser-v1';
const empty={plans:[],captions:[],requests:[]};
let data;
try{data={...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{data={...empty}}
const el=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{localStorage.setItem(KEY,JSON.stringify(data));render()};
const makeId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function list(id,items,kind){
  el(id).innerHTML=items.length?items.map(x=>`<article class="item"><div><strong>${safe(x.title||x.caption)}</strong><p>${safe(x.notes||x.details||x.caption||'')}</p><small>${safe(x.meta||x.tags||'')}</small></div><button class="delete" data-kind="${kind}" data-id="${x.id}" type="button">Remove</button></article>`).join(''):'<div class="item"><small>Nothing here yet — add your first item above.</small></div>';
}
function render(){
  el('post-count').textContent=data.plans.length;
  el('caption-count').textContent=data.captions.length;
  el('request-count').textContent=data.requests.length;
  list('plans-list',data.plans.map(x=>({...x,meta:[x.platform,x.date,x.status].filter(Boolean).join(' · ')})),'plans');
  list('captions-list',data.captions,'captions');
  list('requests-list',data.requests.map(x=>({...x,meta:'New request'})),'requests');
}
el('plan-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.plans.unshift({id:makeId(),title:f.get('title'),platform:f.get('platform'),date:f.get('date'),status:f.get('status'),notes:f.get('notes')});e.currentTarget.reset();save()});
el('caption-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.captions.unshift({id:makeId(),caption:f.get('caption'),tags:f.get('tags')});e.currentTarget.reset();save()});
el('request-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.requests.unshift({id:makeId(),title:f.get('title'),details:'Category: '+f.get('category')+' · Service: '+f.get('service')+'\n'+f.get('details')});e.currentTarget.reset();refreshServices();save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kind]');if(!b)return;const kind=b.dataset.kind;data[kind]=data[kind].filter(x=>x.id!==b.dataset.id);save()});
const serviceMap={
  'Instagram Likes':['Like-worthy Post Design','Engagement Caption & CTA','Genuine Community Engagement Plan'],
  'Instagram Followers':['Organic Followers Growth Strategy','Profile Optimization','Audience Research & Content Plan'],
  'Instagram Views':['Reel Reach Strategy','Reel Editing','Reel Hook & Cover Design'],
  'Social Media Content':['Content Calendar','Caption Writing','Post Ideas','Profile Branding'],
  'Video & Reel Editing':['Short-form Video Editing','Reel Cover Design','Video Subtitles'],
  'Graphic Design':['Social Media Post Design','Thumbnail Design','Poster Design','Brand Kit'],
  'Professional Website Development':['Business Website Design','Landing Page Design','Portfolio Website','Website Updates']
};
const categorySelect=el('service-category'),serviceSelect=el('service-choice'),searchInput=el('service-search');
function refreshServices(){const options=serviceMap[categorySelect.value]||[];serviceSelect.innerHTML=options.map(v=>'<option>'+safe(v)+'</option>').join('')}
categorySelect.addEventListener('change',refreshServices);
searchInput.addEventListener('input',()=>{const q=searchInput.value.trim().toLowerCase();if(!q)return;const match=Object.entries(serviceMap).find(([cat,items])=>cat.toLowerCase().includes(q)||items.some(v=>v.toLowerCase().includes(q)));if(match){categorySelect.value=match[0];refreshServices();const found=match[1].find(v=>v.toLowerCase().includes(q));if(found)serviceSelect.value=found}});
refreshServices();
render();