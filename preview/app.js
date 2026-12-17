(function(){
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});}
const grid=document.getElementById("rat-grid");if(!grid)return;
if(typeof RATS==="undefined"){grid.innerHTML='<p class="loading">The roster could not be loaded.</p>';return;}
const $=id=>document.getElementById(id),search=$("rat-search"),filters=$("rat-filters"),role=$("role-filter"),stars=$("star-filter"),count=$("collection-count"),stage=$("collection-stage"),details=$("character-details"),content=$("details-content"),featured=$("featured-rat"),aura=$("element-aura"),caption=$("featured-caption"),pedestal=$("pedestal"),pedestalArt=$("pedestal-art");
let element="all",query="",selected=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const colors={Fire:"#ef7544",Water:"#66bce9",Earth:"#b88a5b",Light:"#f3d77b",Dark:"#a88ad8"};
const starsFor=n=>"★".repeat(Math.max(1,Math.min(5,Number(n)||1)));
function render(){
 const matches=RATS.filter(r=>(element==="all"||r.e===element)&&r.n.toLowerCase().includes(query)&&(!role||role.value==="all"||r.r===role.value)&&(!stars||stars.value==="all"||String(r.s)===stars.value));
 grid.innerHTML=matches.map(r=>'<button class="collection-card '+(selected&&selected.n===r.n?'selected':'')+'" data-rat="'+esc(r.n)+'" style="--element-color:'+(colors[r.e]||"#d4b46b")+'" aria-label="View '+esc(r.n)+'"><span class="card-element">'+esc(r.e)+'</span><img loading="lazy" src="../'+esc(r.img)+'" alt=""><strong>'+esc(r.n)+'</strong><small>'+esc(r.r)+'</small><span class="card-stars">'+starsFor(r.s)+'</span></button>').join("");
 count.textContent=matches.length+" RECORDS";$("rat-count").textContent=RATS.length;
 if(!matches.length)grid.innerHTML='<p class="loading">No recruits match those filters.</p>';
}
function openRat(r){
 selected=r;const color=colors[r.e]||"#d4b46b";if(pedestalArt)pedestalArt.src="../img/ped_"+String(r.e).toLowerCase()+".webp";stage.classList.add("revealed");details.classList.add("open");details.setAttribute("aria-hidden","false");
 featured.src="../"+r.img;featured.alt=r.n;featured.style.setProperty("--element-color",color);aura.style.setProperty("--flash-color",color);aura.style.background="radial-gradient(ellipse, "+color+"66, transparent 68%)";
 caption.innerHTML='<span>'+esc(r.e)+' / '+esc(r.r)+'</span><strong>'+esc(r.n)+'</strong>';
 pedestal.classList.remove("animate");featured.classList.remove("animate");void featured.offsetWidth;pedestal.classList.add("animate");featured.classList.add("animate");
 const skills=Array.isArray(r.k)?r.k:[];
 content.innerHTML='<div class="detail-kicker">RECRUIT DOSSIER / '+esc(r.e)+'</div><div class="detail-title-row"><div><h2>'+esc(r.n)+'</h2><p>'+esc(r.t||"A member of the crew")+'</p></div><span class="detail-rank">'+starsFor(r.s)+'</span></div><div class="detail-tags"><span>'+esc(r.e)+'</span><span>'+esc(r.r)+'</span><span>'+esc(r.s)+' STAR</span></div><p class="detail-bio">'+esc(r.b||"No biography has been recorded yet.")+'</p><div class="detail-rule"></div><h3>ABILITIES</h3>'+skills.map((k,i)=>'<article class="skill-entry"><span class="skill-number">0'+(i+1)+'</span><div><strong>'+esc(k[0])+'</strong><p>'+esc(k[1])+'</p></div></article>').join("")+(r.a?'<div class="detail-rule"></div><h3>LEADER AURA</h3><article class="skill-entry aura-entry"><span class="skill-number">✦</span><div><strong>COMMANDING PRESENCE</strong><p>'+esc(r.a)+'</p></div></article>':'');
 render();
}
function closeRat(){selected=null;stage.classList.remove("revealed");details.classList.remove("open");details.setAttribute("aria-hidden","true");featured.classList.remove("animate");pedestal.classList.remove("animate");caption.innerHTML='<span>SELECT A RECRUIT</span><strong>YOUR LEGEND STARTS HERE</strong>';render();}
grid.addEventListener("click",e=>{const card=e.target.closest("[data-rat]");if(!card)return;const r=RATS.find(x=>x.n===card.dataset.rat);if(r)openRat(r);});
$("details-close").addEventListener("click",closeRat);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&selected)closeRat();});
if(search)search.addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
if(filters)filters.addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;element=b.dataset.filter;filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));render();});
if(role)role.addEventListener("change",render);if(stars)stars.addEventListener("change",render);render();
})();