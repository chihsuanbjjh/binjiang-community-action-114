"use strict";
async function readJSON(path){const response=await fetch(path);if(!response.ok)throw new Error("Cannot load "+path+" ("+response.status+")");return response.json()}
async function init(){
const [projects,media]=await Promise.all([readJSON("data/projects-114.json"),readJSON("data/media.json")]);
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const split=s=>(s||"").split("、").filter(Boolean);
const unique=items=>[...new Set(items.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-Hant"));
const cats=unique(projects.flatMap(p=>split(p.categories)));
const contexts=unique(projects.map(p=>p.context));
const atls=unique(projects.flatMap(p=>split(p.atl)));
function fill(id,label,values){$(id).innerHTML='<option value="">全部'+label+'</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')}
fill("category","類別",cats);fill("context","全球背景",contexts);fill("atl","紀錄",atls);
$("n-projects").textContent=projects.length;$("n-categories").textContent=cats.length;
function img(src,alt){return '<img loading="lazy" src="'+esc(src)+'" alt="'+esc(alt)+'" onerror="this.remove()">'}
if(media.cover)$("cover").insertAdjacentHTML("beforeend",img(media.cover,"社區行動封面"));
function render(){const q=$("search").value.trim().toLowerCase();const c=$("category").value;const x=$("context").value;const a=$("atl").value;const matches=projects.filter(p=>(!q||[p.title,p.categories,p.goal,p.context,p.atl].join(" ").toLowerCase().includes(q))&&(!c||split(p.categories).includes(c))&&(!x||p.context===x)&&(!a||split(p.atl).includes(a)));$("result").textContent="顯示 "+matches.length+" / "+projects.length+" 個專案";$("grid").innerHTML=matches.length?matches.map(p=>'<article class="card"><div class="card-image">PROJECT '+String(p.id).padStart(2,"0")+(media.projects[p.id]?.[0]?img(media.projects[p.id][0],p.title):"")+'</div><div class="card-body"><div class="tags">'+split(p.categories).map(c=>'<span class="tag">'+esc(c)+'</span>').join("")+'</div><h3>'+esc(p.title)+'</h3><p>'+esc(p.goal||"")+'</p><button type="button" class="detail" data-id="'+p.id+'">查看詳情 ↗</button></div></article>').join(""):'<p class="empty">找不到符合條件的專案。</p>'}
["search","category","context","atl"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",render));
const dialog=$("dialog");let previousFocus=null;let savedY=0;
function openDetail(p,trigger){previousFocus=trigger;savedY=window.scrollY;const fields=[["專案類別",p.categories],["行動目標",p.goal],["全球背景",p.context],["ATL／學習者特質（原始紀錄）",p.atl]];$("modal-body").innerHTML='<h2 id="detail-title">'+esc(p.title)+'</h2>'+((media.projects[p.id]||[]).map(s=>img(s,p.title)).join(""))+fields.map(([k,v])=>'<h3>'+k+'</h3><p>'+esc(v||"尚未提供")+'</p>').join("");document.body.classList.add("modal-open");dialog.showModal();$("modal-body").scrollTop=0;$("close").focus({preventScroll:true})}
$("grid").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b){const p=projects.find(p=>p.id===Number(b.dataset.id));if(p)openDetail(p,b)}});
$("close").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener("close",()=>{document.body.classList.remove("modal-open");window.scrollTo({top:savedY,behavior:"instant"});previousFocus?.focus({preventScroll:true})});
render();
}
init().catch(error=>{console.error(error);document.getElementById("result").textContent="專案資料暫時無法載入，請重新整理頁面。";});
