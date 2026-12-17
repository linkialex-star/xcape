(() => {
  "use strict";
  const state = { items: [], categories: [], category: "all", query: "", sort: "featured",
    rotation: true, angle: 0, zoom: 1, dragging: false, lastX: 0, selected: null, raf: 0 };
  const $ = id => document.getElementById(id);
  const canvas = $("solar-canvas"), ctx = canvas.getContext("2d");
  const grid = $("catalog-grid"), count = $("result-count"), search = $("search-input");
  const filters = $("category-filters"), sort = $("sort-select"), empty = $("empty-state");
  const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const safe = value => String(value ?? "");
  const palette = ["#a78bfa","#62c5e8","#f4bd68","#8bd4a8","#f18eae","#b5a6ff"];
  let width=0,height=0,dpr=1, hitTargets=[];
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

  function filteredItems(){
    const q=normalize(state.query);
    let items=state.items.filter(item=>(state.category==="all"||item.category_id===state.category)&&
      (!q||normalize([item.name,item.description,item.category,...(item.tags||[])].join(" ")).includes(q)));
    if(state.sort==="az")items.sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
    if(state.sort==="za")items.sort((a,b)=>b.name.localeCompare(a.name,"pt-BR"));
    return items;
  }
  function renderFilters(){
    filters.replaceChildren();
    [{id:"all",name:"Todas"},...state.categories].forEach(c=>{
      const b=make("button","filter-chip"+(state.category===c.id?" active":""),c.name);
      b.type="button";b.dataset.category=c.id;b.setAttribute("aria-pressed",String(state.category===c.id));
      b.addEventListener("click",()=>{state.category=c.id;renderFilters();render();draw();});
      filters.append(b);
    });
  }
  function selectTool(item){
    state.selected=item;
    $("detail-symbol").textContent=safe(item.symbol||item.name.slice(0,2));
    $("detail-category").textContent=safe(item.category).toUpperCase();
    $("detail-name").textContent=safe(item.name);
    $("detail-description").textContent=safe(item.description);
    const meta=$("detail-meta");meta.replaceChildren();
    const price=make("span","",safe(item.pricing_label||"Consulte o fornecedor"));
    const platform=make("span","",safe((item.platforms||["Web"]).join(" · ")));
    meta.append(price,platform);
    const link=$("detail-link");link.href=item.official_url;link.target="_blank";link.rel="noopener noreferrer";
    link.innerHTML="Abrir ferramenta <span>↗</span>";
    $("detail-link").setAttribute("aria-label","Abrir "+item.name+" no site oficial em nova aba");
    draw();
  }
  function card(item){
    const a=make("article","tool-card");
    const top=make("div","card-top");
    top.append(make("span","tool-icon",safe(item.symbol||item.name.slice(0,2)).slice(0,3)),make("span","tool-category",safe(item.category)));
    const title=make("h3","",safe(item.name)),desc=make("p","",safe(item.description));
    const bottom=make("div","card-bottom"),price=make("span","pricing",safe(item.pricing_label||"Consulte o site oficial"));
    const link=make("a","tool-link","Site oficial ↗");link.href=item.official_url;link.target="_blank";link.rel="noopener noreferrer";
    bottom.append(price,link);a.append(top,title,desc,bottom);
    a.addEventListener("click",()=>selectTool(item));
    return a;
  }
  function render(){
    const items=filteredItems();grid.replaceChildren();items.forEach(item=>grid.append(card(item)));
    count.textContent=String(items.length).padStart(2,"0");empty.hidden=items.length>0;grid.hidden=items.length===0;
    $("universe-count").textContent=state.items.length+" FERRAMENTAS · "+state.categories.length+" ÓRBITAS";
  }
  function resize(){
    const r=canvas.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function orbitGroups(){
    return state.categories.map((c,i)=>({category:c,index:i,items:filteredItems().filter(x=>x.category_id===c.id)})).filter(g=>g.items.length);
  }
  function draw(){
    if(!ctx||!width||!height)return;
    ctx.clearRect(0,0,width,height);
    const cx=width/2,cy=height/2,base=Math.min(width,height)*.115;
    const maxR=Math.min(width,height)*.455*state.zoom;
    const groups=orbitGroups();hitTargets=[];
    ctx.save();ctx.translate(cx,cy);
    // faint star field
    for(let i=0;i<54;i++){const x=Math.sin(i*91.7)*width*.47,y=Math.cos(i*47.3)*height*.47;ctx.fillStyle="rgba(255,255,255,.24)";ctx.fillRect(x,y,1.2,1.2);}
    groups.forEach((g,gi)=>{
      const radius=(Math.min(width,height)*.12+(gi+1)*(maxR/(groups.length+1)))*state.zoom;
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*.72,0,0,Math.PI*2);ctx.strokeStyle="rgba(196,185,255,.22)";ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle=palette[g.index%palette.length];ctx.font="10px ui-monospace,monospace";
      ctx.fillText(g.category.name.toUpperCase(),-radius+7,-radius*.72+14);
      g.items.forEach((item,j)=>{
        const angle=state.angle*(g.index%2?-1:1)+(Math.PI*2*j/g.items.length)+(g.index*.39);
        const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius*.72;
        const selected=state.selected&&state.selected.id===item.id;
        const rad=selected?9:7;
        ctx.beginPath();ctx.arc(x,y,rad+5,0,Math.PI*2);ctx.fillStyle=palette[g.index%palette.length]+"22";ctx.fill();
        ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fillStyle=palette[g.index%palette.length];ctx.fill();
        ctx.strokeStyle=selected?"#fff":"rgba(15,16,25,.65)";ctx.lineWidth=selected?2:1;ctx.stroke();
        if(selected){ctx.beginPath();ctx.arc(x,y,rad+10,0,Math.PI*2);ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke();}
        ctx.font="10px system-ui,sans-serif";ctx.textAlign="center";ctx.fillStyle="#f3f0ff";
        ctx.fillText(item.name.length>16?item.name.slice(0,15)+"…":item.name,x,y+rad+15);
        hitTargets.push({item,x:x+cx,y:y+cy,r:Math.max(15,rad+7)});
      });
    });
    // central star
    const glow=ctx.createRadialGradient(0,0,5,0,0,base*1.65);glow.addColorStop(0,"rgba(167,139,250,.35)");glow.addColorStop(1,"rgba(167,139,250,0)");
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,base*1.65,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(0,0,base,0,Math.PI*2);ctx.fillStyle="#171522";ctx.fill();ctx.strokeStyle="#a78bfa";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 16px system-ui";ctx.fillText("SINTH",0,-3);
    ctx.fillStyle="#bbaaff";ctx.font="bold 11px ui-monospace,monospace";ctx.fillText("TAG",0,14);
    ctx.restore();
  }
  function animate(){if(state.rotation&&!state.dragging){state.angle+=.0018;draw();}state.raf=requestAnimationFrame(animate);}
  function zoom(v){state.zoom=Math.max(.6,Math.min(1.5,v));$("zoom-range").value=String(Math.round(state.zoom*100));draw();}
  function renderLegend(){
    const el=$("universe-legend");el.replaceChildren();
    state.categories.forEach((c,i)=>{const item=make("span","legend-item");const dot=make("i","");dot.style.background=palette[i%palette.length];item.append(dot,document.createTextNode(c.name));el.append(item);});
  }
  function initControls(){
    $("rotation-toggle").addEventListener("click",()=>{state.rotation=!state.rotation;const b=$("rotation-toggle");b.textContent=state.rotation?"Ⅱ Pausar giro":"▶ Retomar giro";b.setAttribute("aria-pressed",String(state.rotation));});
    $("zoom-range").addEventListener("input",e=>zoom(Number(e.target.value)/100));
    $("zoom-in").addEventListener("click",()=>zoom(state.zoom+.1));$("zoom-out").addEventListener("click",()=>zoom(state.zoom-.1));
    $("orbit-reset").addEventListener("click",()=>{state.angle=0;zoom(1);});
    canvas.addEventListener("pointerdown",e=>{state.dragging=true;state.lastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{if(!state.dragging)return;state.angle+=(e.clientX-state.lastX)*.008;state.lastX=e.clientX;draw();});
    const stop=()=>{state.dragging=false;};canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
    canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let hit=null,dist=Infinity;
      hitTargets.forEach(t=>{const d=Math.hypot(t.x-x,t.y-y);if(d<t.r&&d<dist){hit=t;dist=d;}});if(hit)selectTool(hit.item);});
    canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(state.zoom+(e.deltaY<0?.05:-.05));},{passive:false});
    canvas.addEventListener("keydown",e=>{if(e.key==="+"||e.key==="=")zoom(state.zoom+.1);if(e.key==="-")zoom(state.zoom-.1);if(e.key===" "){e.preventDefault();$("rotation-toggle").click();}});
    window.addEventListener("resize",resize);
  }
  async function init(){
    $("year").textContent=new Date().getFullYear();
    try{
      const [a,b]=await Promise.all([fetch("data/catalog.json",{cache:"no-cache"}),fetch("data/categories.json",{cache:"no-cache"})]);
      if(!a.ok||!b.ok)throw new Error("Falha ao carregar dados");
      const catalog=await a.json(),categories=await b.json();
      if(!Array.isArray(catalog.items)||!Array.isArray(categories))throw new Error("Estrutura de dados inválida");
      state.items=catalog.items;state.categories=categories;
      renderFilters();renderLegend();render();renderFilters();
      initControls();resize();
      if(state.items.length)selectTool(state.items[0]);
      cancelAnimationFrame(state.raf);animate();
    }catch(err){grid.replaceChildren(make("div","loading-state","Não foi possível carregar o universo de ferramentas. Tente novamente mais tarde."));console.error("Sinth Tag:",err);}
  }
  search.addEventListener("input",e=>{state.query=e.target.value;render();draw();});
  sort.addEventListener("change",e=>{state.sort=e.target.value;render();draw();});
  $("clear-filters").addEventListener("click",()=>{state.category="all";state.query="";state.sort="featured";search.value="";sort.value="featured";renderFilters();render();draw();});
  document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
  init();
})();