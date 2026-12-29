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
el('request-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);data.requests.unshift({id:id(),title:f.get('title'),details:'Category: '+f.get('category')+' · Service: '+f.get('service')+'\n'+f.get('details'),status:'new'});e.currentTarget.reset();save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kind]');if(!b)return;const kind=b.dataset.kind;data[kind]=data[kind].filter(x=>x.id!==b.dataset.id);save()});
render();

// Supabase Auth: publishable key is safe for browser use; RLS protects database rows.
const SUPABASE_URL='https://dnvejrnahzemfkzpbioj.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_u23aCTGWnSygd-tCf_fzJw_sfGEXCbp';
const sb=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const authForm=document.getElementById('auth-form');
const authMessage=document.getElementById('auth-message');
const signoutButton=document.getElementById('signout-button');
const adminSection=document.getElementById('admin');
const adminMessage=document.getElementById('admin-message');
if(sb&&authForm){
  authForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const email=new FormData(authForm).get('email');
    authMessage.textContent='Sending secure sign-in link…';
    const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});
    authMessage.textContent=error?error.message:'Check your email for the secure sign-in link.';
  });
  signoutButton.addEventListener('click',async()=>{
    await sb.auth.signOut();
    adminSection.hidden=true;
    authForm.hidden=false;
    signoutButton.hidden=true;
    authMessage.textContent='Signed out.';
  });
  async function loadAdmin(){
    const {data:{user},error}=await sb.auth.getUser();
    if(error||!user){
      adminSection.hidden=true;
      authForm.hidden=false;
      signoutButton.hidden=true;
      return;
    }
    authForm.hidden=true;
    signoutButton.hidden=false;
    const isAdmin=user.app_metadata?.role==='admin';
    if(!isAdmin){
      adminSection.hidden=true;
      authMessage.textContent='Signed in. Admin access has not been assigned to this account.';
      return;
    }
    authMessage.textContent='Signed in with administrator access.';
    adminSection.hidden=false;
    adminMessage.textContent='Live database overview — access is enforced by Supabase Row Level Security.';
    const [plans,captions,requests]=await Promise.all([
      sb.from('content_plans').select('id',{count:'exact',head:true}),
      sb.from('caption_ideas').select('id',{count:'exact',head:true}),
      sb.from('design_requests').select('id,title,details,status,created_at',{count:'exact'}).order('created_at',{ascending:false}).limit(8)
    ]);
    if(plans.error||captions.error||requests.error){
      adminMessage.textContent='Could not load admin data: '+(plans.error||captions.error||requests.error).message;
      return;
    }
    document.getElementById('admin-plans').textContent=plans.count??0;
    document.getElementById('admin-captions').textContent=captions.count??0;
    document.getElementById('admin-requests').textContent=requests.count??0;
    const target=document.getElementById('admin-request-list');
    target.innerHTML=requests.data.length?requests.data.map(r=>'<article class="item"><div><strong>'+safe(r.title)+'</strong><p>'+safe(r.details)+'</p><small>'+safe(r.status)+'</small></div></article>').join(''):'<p class="muted">No requests yet.</p>';
  }
  sb.auth.onAuthStateChange(()=>{setTimeout(loadAdmin,0)});
  loadAdmin();
}

const serviceMap={
  'Professional Website Development':['Business Website Design','Landing Page Design','Portfolio Website','Website Updates'],
  'Social Media Content':['Content Calendar','Caption Writing','Post Ideas','Profile Branding'],
  'Video & Reel Editing':['Short-form Video Editing','Reel Cover Design','Video Subtitles'],
  'Graphic Design':['Social Media Post Design','Thumbnail Design','Poster Design','Brand Kit']
};
const categorySelect=document.getElementById('service-category');
const serviceSelect=document.getElementById('service-choice');
const searchInput=document.getElementById('service-search');
function refreshServices(){
  if(!categorySelect||!serviceSelect)return;
  const options=serviceMap[categorySelect.value]||[];
  serviceSelect.innerHTML=options.map(v=>'<option>'+safe(v)+'</option>').join('');
}
categorySelect?.addEventListener('change',refreshServices);
searchInput?.addEventListener('input',()=>{
  const q=searchInput.value.trim().toLowerCase();
  const match=Object.entries(serviceMap).find(([cat,items])=>cat.toLowerCase().includes(q)||items.some(v=>v.toLowerCase().includes(q)));
  if(match&&q){categorySelect.value=match[0];refreshServices();const found=match[1].find(v=>v.toLowerCase().includes(q));if(found)serviceSelect.value=found;}
});
refreshServices();
