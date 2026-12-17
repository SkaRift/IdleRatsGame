(function(){
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
if(menu&&nav){menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});}
const grid=document.getElementById("rat-grid");if(!grid)return;
if(typeof RATS==="undefined"){grid.innerHTML='<p class="loading">The roster could not be loaded.</p>';return;}
const $=id=>document.getElementById(id),search=$("rat-search"),filters=$("rat-filters"),role=$("role-filter"),stars=$("star-filter"),count=$("collection-count"),stage=$("collection-stage"),details=$("character-details"),content=$("details-content"),featured=$("featured-rat"),aura=$("element-aura"),caption=$("featured-caption"),pedestal=$("pedestal"),pedestalArt=$("pedestal-art");
let element="all",query="",selected=null;
const fitCache={};
let selectedName=null,lastRosterScrollY=0;
function measureRat(src){
 return new Promise(resolve=>{
  if(fitCache[src]) return resolve(fitCache[src]);
  const im=new Image();
  im.onload=()=>{
   try{
    const n=180,canvas=document.createElement("canvas");canvas.width=canvas.height=n;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0,n,n);
    const px=ctx.getImageData(0,0,n,n).data,col=new Array(n).fill(0);let x0=n,x1=-1,y0=n,y1=-1,mass=0,moment=0;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const alpha=px[(y*n+x)*4+3];if(alpha>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;col[x]+=alpha;mass+=alpha;moment+=alpha*x;}}
    if(x1<0||!mass)return resolve(null);
    const peak=Math.max(...col);while(x0<x1&&col[x0]<peak*.12)x0++;while(x1>x0&&col[x1]<peak*.12)x1--;
    resolve(fitCache[src]={x0:x0/n,x1:(x1+1)/n,y0:y0/n,y1:(y1+1)/n,cx:moment/mass/n+.5/n});
   }catch(e){resolve(null)}
  };
  im.onerror=()=>resolve(null);im.src=src;
 });
}
async function fitFeaturedRat(src){
 featured.style.visibility="hidden";featured.removeAttribute("style");featured.alt=selected?.n||"";
 featured.src=src;
 const bounds=await measureRat(src);if(featured.getAttribute("src")!==src)return;
 const frame=featured.parentElement.getBoundingClientRect();
 const unit=Math.min(frame.width,frame.height);
 if(bounds&&unit>0){
  const desktop=window.matchMedia('(min-width:651px)').matches;const feet=desktop ? 0.74 : 0.73,maxHeight=.86,maxWidth=.80;
  const bw=Math.max(bounds.cx-bounds.x0,bounds.x1-bounds.cx)*2;
  const bh=bounds.y1-bounds.y0;
  const scale=Math.min(unit*maxWidth/bw,unit*maxHeight/bh);
  featured.style.left=(frame.width*.5-bounds.cx*scale)+"px";
  featured.style.top=(frame.height*feet-bounds.y1*scale)+"px";
  featured.style.width=scale+"px";featured.style.height=scale+"px";
  pedestal.style.width=Math.min(frame.width*.88,bw*scale*1.28)+"px";
 }else{
  const size=unit*.8;featured.style.width=size+"px";featured.style.height=size+"px";
  featured.style.left=((frame.width-size)/2)+"px";featured.style.top=(frame.height-size*.9)+"px";
  pedestal.style.width=(size*.72)+"px";
 }
 featured.style.visibility="visible";
}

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
 if(window.matchMedia('(max-width:650px)').matches)lastRosterScrollY=window.scrollY;
 selected=r;selectedName=r.n;const color=colors[r.e]||"#d4b46b";if(pedestalArt)pedestalArt.src="../img/ped_"+String(r.e).toLowerCase()+".webp";stage.classList.add("revealed");details.classList.add("open");details.setAttribute("aria-hidden","false");
 featured.alt=r.n;featured.style.setProperty("--element-color",color);fitFeaturedRat("../"+r.img);aura.style.setProperty("--flash-color",color);aura.style.background="radial-gradient(ellipse, "+color+"66, transparent 68%)";
 caption.innerHTML='<span>'+esc(r.e)+' / '+esc(r.r)+'</span><strong>'+esc(r.n)+'</strong>';
 pedestal.classList.remove("animate");featured.classList.remove("animate");void featured.offsetWidth;pedestal.classList.add("animate");featured.classList.add("animate");
 const skills=Array.isArray(r.k)?r.k:[];
 content.innerHTML='<div class="detail-kicker">RECRUIT DOSSIER / '+esc(r.e)+'</div><div class="detail-title-row"><div><h2>'+esc(r.n)+'</h2><p>'+esc(r.t||"A member of the crew")+'</p></div><span class="detail-rank">'+starsFor(r.s)+'</span></div><div class="detail-tags"><span>'+esc(r.e)+'</span><span>'+esc(r.r)+'</span><span>'+esc(r.s)+' STAR</span></div><p class="detail-bio">'+esc(r.b||"No biography has been recorded yet.")+'</p><div class="detail-rule"></div><h3>ABILITIES</h3>'+skills.map((k,i)=>'<article class="skill-entry"><span class="skill-number">0'+(i+1)+'</span><div><strong>'+esc(k[0])+'</strong><p>'+esc(k[1])+'</p></div></article>').join("")+(r.a?'<div class="detail-rule"></div><h3>LEADER AURA</h3><article class="skill-entry aura-entry"><span class="skill-number">✦</span><div><strong>COMMANDING PRESENCE</strong><p>'+esc(r.a)+'</p></div></article>':'');
 render();
 if(window.matchMedia("(max-width:650px)").matches){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const pageTop=document.querySelector(".collection-main").getBoundingClientRect().top+window.scrollY;window.scrollTo({top:pageTop,behavior:"smooth"});}));
 }
}
function closeRat(){
 const mobile=window.matchMedia("(max-width:650px)").matches;
 const returnName=selectedName;
 details.classList.remove("open");details.setAttribute("aria-hidden","true");
 selected=null;selectedName=null;stage.classList.remove("revealed");
 featured.classList.remove("animate");pedestal.classList.remove("animate");
 featured.removeAttribute("style");pedestal.style.width="";
 caption.innerHTML='<span>SELECT A RECRUIT</span><strong>YOUR LEGEND STARTS HERE</strong>';
 render();
 if(mobile){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const lastCard=Array.from(grid.querySelectorAll("[data-rat]")).find(card=>card.dataset.rat===returnName);
   if(lastCard){
    const rect=lastCard.getBoundingClientRect();
    const targetY=rect.top+window.scrollY-Math.max(90,(window.innerHeight-rect.height)/2);
    window.scrollTo({top:Math.max(0,targetY),behavior:"smooth"});
   }else window.scrollTo({top:lastRosterScrollY,behavior:"smooth"});
  }));
 }
}
grid.addEventListener("click",e=>{const card=e.target.closest("[data-rat]");if(!card)return;const r=RATS.find(x=>x.n===card.dataset.rat);if(r)openRat(r);});
$("details-close").addEventListener("click",closeRat);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&selected)closeRat();});
if(search)search.addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
if(filters)filters.addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;element=b.dataset.filter;filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));render();});
if(role)role.addEventListener("change",render);if(stars)stars.addEventListener("change",render);render();
})();