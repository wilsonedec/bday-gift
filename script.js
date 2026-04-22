/* ════════════════════════════════════════════
   WILSON & ASHLEY — script.js v9

   EDIT ONLY THESE TWO:
════════════════════════════════════════════ */
const RELATIONSHIP_START = '2023-08-16'; /* ← change to your real date */
const audioSrc = 'audio/swear-it-again.mp3'; /* ← change if needed */

/* ════════════════════════════════════════════
   HEARTS
════════════════════════════════════════════ */
(function(){
  const c = document.getElementById('hearts-canvas');
  const s = ['♡','❀','✦','·','✿','•','❤','♥'];
  for(let i=0;i<26;i++){
    const el=document.createElement('div');
    el.className='hrt';
    el.textContent=s[i%s.length];
    el.style.cssText=`left:${Math.random()*100}%;--fs:${7+Math.random()*13}px;--dur:${10+Math.random()*16}s;--del:${Math.random()*22}s;color:hsl(${316+Math.random()*46},76%,${62+Math.random()*24}%);`;
    c.appendChild(el);
  }
})();

/* ════════════════════════════════════════════
   ENVELOPE PARTICLES
════════════════════════════════════════════ */
(function(){
  const c=document.getElementById('envParticles');
  if(!c)return;
  const s=['✦','❀','♡','·'];
  for(let i=0;i<16;i++){
    const el=document.createElement('div');
    el.className='ep';
    el.textContent=s[i%s.length];
    el.style.cssText=`left:${Math.random()*100}%;--fs:${8+Math.random()*9}px;--c:hsl(${320+Math.random()*38},78%,${68+Math.random()*18}%);--d:${9+Math.random()*12}s;--dl:${Math.random()*12}s;`;
    c.appendChild(el);
  }
})();

/* ════════════════════════════════════════════
   ENVELOPE CURSOR GLOW — rAF batched, zero repaints
════════════════════════════════════════════ */
(function(){
  const box=document.getElementById('envBox');
  const shine=document.getElementById('envShine');
  if(!box||!shine)return;
  let raf=null,px='50%',py='50%';
  function flush(){shine.style.setProperty('--gx',px);shine.style.setProperty('--gy',py);raf=null}
  box.addEventListener('mousemove',e=>{
    const r=box.getBoundingClientRect();
    px=((e.clientX-r.left)/r.width*100).toFixed(1)+'%';
    py=((e.clientY-r.top)/r.height*100).toFixed(1)+'%';
    if(!raf)raf=requestAnimationFrame(flush);
  },{passive:true});
  box.addEventListener('touchmove',e=>{
    const t=e.touches[0],r=box.getBoundingClientRect();
    px=((t.clientX-r.left)/r.width*100).toFixed(1)+'%';
    py=((t.clientY-r.top)/r.height*100).toFixed(1)+'%';
    if(!raf)raf=requestAnimationFrame(flush);
  },{passive:true});
  box.addEventListener('mouseleave',()=>{if(raf){cancelAnimationFrame(raf);raf=null}});
})();

/* ════════════════════════════════════════════
   ENVELOPE OPEN — rAF zero-lag flap
════════════════════════════════════════════ */
let envOpened=false;
document.getElementById('envBox').addEventListener('click',function(){
  if(envOpened)return;
  envOpened=true;
  const flap=document.getElementById('envFlap');
  const letter=document.getElementById('envLetter');
  const screen=document.getElementById('env-screen');
  const app=document.getElementById('app');
  const pill=document.getElementById('musicPill');
  /* Flap on very next paint — zero perceived lag */
  requestAnimationFrame(()=>flap.classList.add('open'));
  setTimeout(()=>letter.classList.add('rise'),200);
  setTimeout(()=>{
    screen.classList.add('hide');
    setTimeout(()=>{
      screen.style.display='none';
      app.classList.add('show');
      pill.classList.add('show');
      initFirstPage();
    },620);
  },950);
});

/* ════════════════════════════════════════════
   TAP-TO-REVEAL
════════════════════════════════════════════ */
function revealCard(card){
  if(card.classList.contains('revealed'))return;
  card.classList.add('revealed');
  /* Stop bubbling so we don't accidentally re-trigger */
  card.onclick=null;
}

/* ════════════════════════════════════════════
   MAIN STORY PAGINATION
════════════════════════════════════════════ */
const TOTAL=10;
let cur=1,busy=false;

function initFirstPage(){
  const el=document.getElementById('pg-1');
  el.classList.add('active','pg-enter');
  el.addEventListener('animationend',()=>el.classList.remove('pg-enter'),{once:true});
  buildDots();
}

function buildDots(){
  const wrap=document.getElementById('pagerDots');
  if(!wrap)return;
  wrap.innerHTML='';
  for(let i=1;i<=TOTAL;i++){
    const d=document.createElement('button');
    d.className='pg-dot'+(i===cur?' active':'');
    d.setAttribute('aria-label','Page '+i);
    d.onclick=()=>dotClick(i);
    wrap.appendChild(d);
  }
  document.getElementById('prevBtn').disabled=cur===1;
  document.getElementById('nextBtn').disabled=cur===TOTAL;
}

function dotClick(n){if(n===cur||busy)return;if(n===TOTAL&&cur!==TOTAL){showYN();return;}goTo(n)}
function changePage(dir){
  if(busy)return;
  const n=cur+dir;
  if(n<1||n>TOTAL)return;
  if(n===TOTAL&&cur!==TOTAL){showYN();return;}
  goTo(n);
}
function jumpLast(){if(cur===TOTAL)return;showYN()}

function goTo(n){
  if(n===cur||busy||n<1||n>TOTAL)return;
  busy=true;
  const oldEl=document.getElementById('pg-'+cur);
  const newEl=document.getElementById('pg-'+n);
  const fwd=n>cur;
  /* EXIT: 0.32s */
  oldEl.classList.add(fwd?'pg-exit-fwd':'pg-exit-bk');
  /* Wait for exit, then 50ms pause, then enter — creates the "delay" feel */
  setTimeout(()=>{
    oldEl.classList.remove('active','pg-exit-fwd','pg-exit-bk');
    cur=n;
    /* Re-trigger card entry animations on new page */
    newEl.querySelectorAll('.sc,.bday-card-big,.fm-card').forEach(c=>{
      c.style.animation='none';
      void c.offsetWidth;
      c.style.animation='';
    });
    /* ENTER: 0.55s */
    newEl.classList.add('active',fwd?'pg-enter':'pg-enter-bk');
    newEl.addEventListener('animationend',()=>newEl.classList.remove('pg-enter','pg-enter-bk'),{once:true});
    buildDots();
    window.scrollTo({top:0,behavior:'smooth'});
    if(n===TOTAL)onFinalPage();
    setTimeout(()=>{busy=false},100);
  },350); /* ← 350ms pause between exit and enter */
}

/* ── FINAL PAGE ── */
function onFinalPage(){
  document.querySelectorAll('.fstar').forEach((s,i)=>s.style.animationDelay=(i*0.07)+'s');
  requestAnimationFrame(spawnConfetti);
}
(function buildFinalStars(){
  const bg=document.getElementById('finalStars');
  if(!bg)return;
  const syms=['✦','✿','·','❀','♡','✧'];
  for(let i=0;i<26;i++){
    const s=document.createElement('div');
    s.className='fstar';
    s.textContent=syms[i%syms.length];
    s.style.cssText=`--x:${Math.random()*96}%;--y:${Math.random()*96}%;--fs:${9+Math.random()*12}px;--dur:${2+Math.random()*3.5}s;--del:${Math.random()*5}s;color:hsl(${308+Math.random()*64},75%,${65+Math.random()*20}%);`;
    bg.appendChild(s);
  }
})();

function spawnConfetti(){
  const c=document.getElementById('finalConfetti');
  if(!c)return;
  c.innerHTML='';
  const cols=['#f278b4','#e040a0','#c060e0','#ff90c8','#ff60a0','#d0a0ff','#ffaad0'];
  for(let i=0;i<55;i++){
    const el=document.createElement('div');
    el.className='fc';
    const ci=Math.random()>.6;
    el.style.cssText=`left:${Math.random()*100}%;--w:${ci?8:4+Math.random()*6}px;--h:${ci?8:10+Math.random()*10}px;--c:${cols[Math.floor(Math.random()*cols.length)]};--br:${ci?'50%':'2px'};--dur:${2.8+Math.random()*3.2}s;--del:${Math.random()*1.5}s;`;
    c.appendChild(el);
  }
}
function spawnSurpriseConfetti(){
  const c=document.getElementById('surpriseConfetti');
  if(!c)return;
  c.innerHTML='';
  const cols=['#f278b4','#e040a0','#c060e0','#ff90c8','#ffaad0'];
  for(let i=0;i<28;i++){
    const el=document.createElement('div');
    el.className='fc';
    el.style.cssText=`left:${Math.random()*100}%;--w:${5+Math.random()*5}px;--h:${8+Math.random()*10}px;--c:${cols[Math.floor(Math.random()*cols.length)]};--br:2px;--dur:${2.5+Math.random()*2}s;--del:${Math.random()*1.2}s;`;
    c.appendChild(el);
  }
}

/* ── YES/NO ── */
function showYN(){document.getElementById('yn-modal').classList.add('show')}
function acceptGate(){document.getElementById('yn-modal').classList.remove('show');goTo(TOTAL)}
function declineGate(){
  const card=document.querySelector('.yn-card');
  card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
  card.addEventListener('animationend',()=>{document.getElementById('yn-modal').classList.remove('show');card.classList.remove('shake')},{once:true});
}

/* ════════════════════════════════════════════
   MEMORIES SECTION
════════════════════════════════════════════ */
const MEM_TOTAL=6;
let memCur=1,memBusy=false,activeCat='all';

function openMemories(){
  document.getElementById('app').style.display='none';
  const ms=document.getElementById('memories-section');
  ms.classList.add('show');
  window.scrollTo({top:0,behavior:'smooth'});
  if(!document.querySelector('.mem-pg.active')){memCur=1;showMemPage(1);}
  buildMemDots();
}

function closeMemories(){
  document.querySelectorAll('.vc-vid video').forEach(v=>{v.pause();v.currentTime=0});
  document.querySelectorAll('.vc-vid').forEach(v=>v.classList.remove('playing'));
  document.getElementById('memories-section').classList.remove('show');
  document.getElementById('app').style.display='block';
  window.scrollTo({top:0,behavior:'smooth'});
}

function showMemPage(n){
  for(let p=1;p<=MEM_TOTAL;p++){
    const el=document.getElementById('mem-pg-'+p);
    if(el)el.classList.remove('active','pg-enter','pg-enter-bk','pg-exit-fwd','pg-exit-bk');
  }
  const el=document.getElementById('mem-pg-'+n);
  if(!el)return;
  el.classList.add('active','pg-enter');
  el.addEventListener('animationend',()=>el.classList.remove('pg-enter'),{once:true});
  el.querySelectorAll('.vc').forEach(c=>{
    c.style.display=(activeCat==='all'||c.dataset.cat===activeCat)?'flex':'none';
  });
}

function buildMemDots(){
  const wrap=document.getElementById('memDots');
  if(!wrap)return;
  wrap.innerHTML='';
  const vp=getVisibleMemPages();
  vp.forEach(pgNum=>{
    const d=document.createElement('button');
    d.className='mem-dot'+(pgNum===memCur?' active':'');
    d.setAttribute('aria-label','Memory Page '+pgNum);
    d.onclick=()=>goToMemPage(pgNum);
    wrap.appendChild(d);
  });
  const idx=vp.indexOf(memCur);
  document.getElementById('memPrevBtn').disabled=idx<=0;
  document.getElementById('memNextBtn').disabled=idx>=vp.length-1;
}

function getVisibleMemPages(){
  if(activeCat==='all')return[1,2,3,4,5,6];
  const pages=[];
  for(let p=1;p<=MEM_TOTAL;p++){
    const el=document.getElementById('mem-pg-'+p);
    if(!el)continue;
    let has=false;
    el.querySelectorAll('.vc[data-cat]').forEach(c=>{if(c.dataset.cat===activeCat)has=true});
    if(has)pages.push(p);
  }
  return pages.length?pages:[1];
}

function changeMemPage(dir){
  if(memBusy)return;
  const vp=getVisibleMemPages();
  const idx=vp.indexOf(memCur);
  const ni=idx+dir;
  if(ni<0||ni>=vp.length)return;
  goToMemPage(vp[ni]);
}

function goToMemPage(n){
  if(n===memCur||memBusy)return;
  memBusy=true;
  const oldEl=document.getElementById('mem-pg-'+memCur);
  const fwd=n>memCur;
  if(oldEl){
    oldEl.classList.add(fwd?'pg-exit-fwd':'pg-exit-bk');
    oldEl.querySelectorAll('video').forEach(v=>{v.pause();v.currentTime=0});
    oldEl.querySelectorAll('.vc-vid').forEach(v=>v.classList.remove('playing'));
  }
  setTimeout(()=>{
    if(oldEl)oldEl.classList.remove('active','pg-exit-fwd','pg-exit-bk');
    memCur=n;
    showMemPage(memCur);
    buildMemDots();
    const hdr=document.querySelector('.mem-header');
    if(hdr)window.scrollTo({top:hdr.offsetTop,behavior:'smooth'});
    setTimeout(()=>{memBusy=false},100);
  },340);
}

function filterMem(cat,event){
  activeCat=cat;
  document.querySelectorAll('.mem-cat').forEach(b=>b.classList.remove('active'));
  if(event&&event.target)event.target.classList.add('active');
  const vp=getVisibleMemPages();
  memCur=vp[0]||1;
  showMemPage(memCur);
  buildMemDots();
}

/* ── VIDEO PLAY/PAUSE ── */
function toggleVid(wrapper){
  const vid=wrapper.querySelector('video');
  if(!vid)return;
  if(vid.paused){
    document.querySelectorAll('.vc-vid').forEach(w=>{
      if(w!==wrapper){const v=w.querySelector('video');if(v)v.pause();w.classList.remove('playing')}
    });
    vid.play().catch(()=>{});
    wrapper.classList.add('playing');
  }else{
    vid.pause();
    wrapper.classList.remove('playing');
  }
}

/* ════════════════════════════════════════════
   VIDEO LETTER MODAL
════════════════════════════════════════════ */
function openVideoModal(){
  document.getElementById('videoModal').classList.add('show');
  document.body.style.overflow='hidden';
  const vid=document.getElementById('myVideo');
  if(vid)vid.play().catch(()=>{});
}
function closeVideoModal(e){
  if(e&&e.target!==document.getElementById('videoModal'))return;
  document.getElementById('videoModal').classList.remove('show');
  document.body.style.overflow='';
  const vid=document.getElementById('myVideo');
  if(vid){vid.pause();vid.currentTime=0}
}

/* ════════════════════════════════════════════
   COUNTDOWN / SURPRISE
════════════════════════════════════════════ */
let cdInterval=null;
function showSurprise(){
  document.getElementById('surpriseModal').classList.add('show');
  document.body.style.overflow='hidden';
  requestAnimationFrame(spawnSurpriseConfetti);
  const start=new Date(RELATIONSHIP_START);
  document.getElementById('cdSince').textContent=
    'Together since '+start.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  function tick(){
    const diff=new Date()-start;
    if(diff<0)return;
    const s=Math.floor(diff/1000);
    document.getElementById('cdDays').textContent=Math.floor(s/86400);
    document.getElementById('cdHrs').textContent=Math.floor(s/3600)%24;
    document.getElementById('cdMins').textContent=Math.floor(s/60)%60;
    document.getElementById('cdSecs').textContent=String(s%60).padStart(2,'0');
  }
  tick();clearInterval(cdInterval);cdInterval=setInterval(tick,1000);
}
function closeModal(id,e){
  if(e&&e.target!==document.getElementById(id))return;
  document.getElementById(id).classList.remove('show');
  document.body.style.overflow='';
  if(id==='surpriseModal')clearInterval(cdInterval);
}

/* ════════════════════════════════════════════
   MUSIC
════════════════════════════════════════════ */
const audio=new Audio(audioSrc);
audio.loop=true;
let playing=false;
function toggleMusic(){
  const icon=document.getElementById('musicIcon');
  const label=document.getElementById('musicLabel');
  const icon2=document.getElementById('mpIcon');
  const bars=document.getElementById('mpBars');
  const has=audioSrc&&audio.src&&audio.src!==window.location.href;
  if(has){
    if(playing){audio.pause();icon.textContent='🎵';label.textContent='Play Song';icon2.textContent='▶';bars.classList.remove('playing')}
    else{audio.play().catch(()=>{});icon.textContent='⏸';label.textContent='Pause';icon2.textContent='⏸';bars.classList.add('playing')}
    playing=!playing;
  }else{
    icon.textContent='♪';label.textContent='Add song';
    setTimeout(()=>{icon.textContent='🎵';label.textContent='Play Song'},1800);
  }
}

/* ── SCROLL TOP ── */
window.addEventListener('scroll',()=>{
  document.getElementById('goTop').classList.toggle('show',window.scrollY>300);
},{passive:true});