"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const display=s=>s||"尚未填寫";
const split=s=>(s||"").split("、").map(s=>s.trim()).filter(Boolean);
const unique=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-Hant"));
async function readJSON(path){const r=await fetch(path);if(!r.ok)throw new Error(path+" "+r.status);return r.json()}
async function init(){
 const [data,media]=await Promise.all([readJSON("data/projects-114.json"),readJSON("data/media.json")]);
 const cats=unique(data.flatMap(p=>split(p.categories)));
 const contexts=unique(data.flatMap(p=>split(p.context)));
 const atls=unique(data.flatMap(p=>split(p.atl)));
 const fill=(id,label,values)=>{$(id).innerHTML='<option value="">全部'+label+'</option>'+values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'<option value="__missing">尚未填寫</option>'};
 fill("category-filter","類別",cats);fill("context-filter","全球背景",contexts);fill("atl-filter","紀錄",atls);
 $("stats").innerHTML=[[114,"學年度"],[data.length,"專案總數"],[cats.length,"專案類別"]].map(([v,l])=>'<div class="stat canva-card"><strong>'+v+'</strong><span>'+l+'</span></div>').join('');
 function validImage(s){if(typeof s!=="string"||!s)return false;try{const url=new URL(s,location.href);return ["https:","http:"].includes(url.protocol)}catch{return false}}
 function photos(p){return (media.projects[p.id]||[]).filter(validImage)}
 function img(s,alt,cl){return '<img class="'+cl+'" src="'+esc(s)+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">'}
 if(validImage(media.cover)){const cover=$("project-cover"),im=new Image();im.alt="114學年度社區行動成果展示封面";im.onload=()=>{cover.classList.add("has-cover");cover.replaceChildren(im)};im.src=media.cover}
 const panel=$("filter-panel"),toggle=$("filter-toggle");toggle.addEventListener("click",()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));toggle.textContent=panel.hidden?"搜尋與篩選 ＋":"收合篩選 −"});
 function selected(p,key,id){const v=$(id).value;return !v||(v==="__missing"?!p[key]:split(p[key]).includes(v))}
 function render(){
  const q=$("project-search").value.trim().toLocaleLowerCase();
  const matches=data.filter(p=>(!q||[p.title,p.categories,p.goal,p.context,p.atl].join(" ").toLocaleLowerCase().includes(q))&&selected(p,"categories","category-filter")&&selected(p,"context","context-filter")&&selected(p,"atl","atl-filter"));
  matches.sort((a,b)=>Number(photos(b).length>0)-Number(photos(a).length>0)||($("sort-select").value==="title"?a.title.localeCompare(b.title,"zh-Hant"):a.id-b.id));
  $("result-count").textContent="顯示 "+matches.length+" / "+data.length+" 組專案";
  $("project-grid").innerHTML=matches.length?matches.map(p=>{
   const images=photos(p);
   return '<article id="project-'+p.id+'" class="card canva-card" tabindex="0" role="button" aria-label="查看'+esc(p.title)+'詳情" data-project="'+p.id+'">'+(images.length?'<div class="card-photo">'+img(images[0],p.title+"成果海報","card-image")+'</div>':'')+'<div class="card-body"><div class="card-head"><span class="tag canva-tag">'+esc(display(split(p.categories)[0]))+'</span><span class="card-number">PROJECT '+String(p.id).padStart(2,"0")+'</span></div><h3>'+esc(p.title)+'</h3><p class="card-desc canva-text">'+esc(display(p.goal))+'</p><div class="card-meta"><div><b>專案類別</b>　'+esc(display(p.categories))+'</div><div><b>全球背景</b>　'+esc(display(p.context))+'</div></div><div class="card-bottom"><span class="detail-btn">查看詳情 ↗</span></div></div></article>'
  }).join(''):'<div class="empty">沒有符合條件的專案，請試試其他關鍵字或篩選條件。</div>';
  $("project-grid").querySelectorAll("img").forEach(im=>im.addEventListener("error",()=>im.closest(".card-photo")?.remove()));
 }
 ["project-search","category-filter","context-filter","atl-filter","sort-select"].forEach(id=>$(id).addEventListener(id==="project-search"?"input":"change",render));
 const dialog=$("detail-dialog");let previousFocus=null,savedY=0,oldBehavior="";
 function field(label,value){return '<div class="detail-block"><dt>'+esc(label)+'</dt><dd>'+esc(display(value))+'</dd></div>'}
 function openDetail(id,trigger){
  const p=data.find(p=>p.id===id);if(!p||dialog.open)return;previousFocus=trigger;savedY=window.scrollY;oldBehavior=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior="auto";
  const images=photos(p),fields=[["專案類別",p.categories],["行動目標",p.goal],["ATL／學習者特質",p.atl],["全球背景",p.context]];
  $("modal-body").innerHTML='<div class="modal-content"><span class="tag canva-tag">114 學年度 · '+esc(display(split(p.categories)[0]))+'</span><h2 id="modal-title">'+esc(p.title)+'</h2><p class="modal-subtitle">PROJECT '+String(id).padStart(2,"0")+' / 社區行動紀錄</p>'+(images.length?'<div class="detail-gallery"><span class="detail-gallery-label">專案海報（點擊可開啟原圖）</span>'+images.map(s=>'<a href="'+esc(s)+'" target="_blank" rel="noopener">'+img(s,p.title+"成果海報","detail-image")+'</a>').join("")+'</div>':'')+'<dl class="detail-columns">'+fields.map(([k,v])=>field(k,v)).join("")+'</dl></div>';
  $("modal-body").querySelectorAll("img").forEach(im=>im.addEventListener("error",()=>im.closest("a")?.remove()));
  dialog.showModal();document.documentElement.classList.add("modal-open");$("modal-body").scrollTop=0;$("modal-close").focus({preventScroll:true});
 }
 $("project-grid").addEventListener("click",e=>{const card=e.target.closest("[data-project]");if(card)openDetail(Number(card.dataset.project),card)});
 $("project-grid").addEventListener("keydown",e=>{if(["Enter"," "].includes(e.key)&&e.target.matches("[data-project]")){e.preventDefault();openDetail(Number(e.target.dataset.project),e.target)}});
 $("modal-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
 dialog.addEventListener("close",()=>{document.documentElement.classList.remove("modal-open");window.scrollTo(0,savedY);previousFocus?.focus({preventScroll:true});document.documentElement.style.scrollBehavior=oldBehavior;$("modal-body").replaceChildren()});
 render();
}
init().catch(e=>{console.error(e);$("result-count").textContent="專案資料暫時無法載入，請重新整理頁面。"});
