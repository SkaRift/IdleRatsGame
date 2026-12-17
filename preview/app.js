(function(){
  const menuButton=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
  if(menuButton&&nav){menuButton.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");}));}
  const grid=document.getElementById("rat-grid"),search=document.getElementById("rat-search"),filters=document.getElementById("rat-filters"),count=document.getElementById("rat-count");
  if(!grid||typeof RATS==="undefined"){if(grid)grid.innerHTML='<p class="loading">The roster could not be loaded. <a href="../roster.html">Open the full roster ↗</a></p>';return;}
  let element="all",query="";
  const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render(){
    const matches=RATS.filter(r=>(element==="all"||r.e===element)&&r.n.toLowerCase().includes(query));
    grid.innerHTML=matches.slice(0,15).map(r=>'<a class="rat-card" href="../roster.html#'+encodeURIComponent(r.n.toLowerCase().replace(/[^a-z0-9]+/g,"-"))+'" aria-label="View '+escapeHTML(r.n)+' in full roster"><img loading="lazy" src="../'+escapeHTML(r.img)+'" alt="'+escapeHTML(r.n)+'"><strong>'+escapeHTML(r.n)+'</strong><small>'+escapeHTML(r.e)+' · '+escapeHTML(r.r)+'</small><span class="stars">'+("★".repeat(Math.max(1,Math.min(5,Number(r.s)||1))))+'</span></a>').join("");
    count.textContent=matches.length+" HERO"+(matches.length===1?"":"ES")+(matches.length>15?" · SHOWING 15":"");
    if(!matches.length)grid.innerHTML='<p class="loading">No rats found. Try another search.</p>';
  }
  search.addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
  filters.addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;element=b.dataset.filter;filters.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));render();});
  render();
})();