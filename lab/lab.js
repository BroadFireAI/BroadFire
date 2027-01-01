import studies from './studies.json';
const get=id=>document.getElementById(id);
let selected=0,alt=false;
const colors={blue:'var(--path,#3f74dc)',orange:'var(--feedback,#c95b37)'};
const drawPath=(d,stroke,width,dash='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
function maze(){
  const hidden=selected===1&&!alt, closed=selected===0&&alt;
  const trail=hidden?'M44 149H132V61H220V149H308V61H396V149':closed?'M44 149H132V61H308V149H396':'M44 149H396';
  let result='<rect x="15" y="12" width="410" height="201" rx="21" fill="var(--maze,#dee7fb)"/>';
  result+=drawPath('M44 60H396V149H44V60M132 60V149M220 60V149M308 60V149','var(--corridor,#fff)',38);
  result+=drawPath(trail,colors.blue,5,hidden?'3 10':'');
  if(selected===0){
    result+=drawPath(closed?'M263 130V168':'M263 130V116M263 168V182',closed?colors.orange:'var(--gate,#339187)',8);
  }
  if(!hidden)result+='<path transform="translate(396 149)" d="M0 -22L7 -8L22 -6L11 5L14 21L0 14L-14 21L-11 5L-22 -6L-7 -8Z" fill="#ffd571" stroke="#e39744" stroke-width="2.2" stroke-linejoin="round"/>';
  return result;
}
function circuit(){
  let result='<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="var(--feedback,#c95b37)" d="M0 0L10 5L0 10Z"/></marker></defs>';
  for(let j=0;j<3;j++){
    const x=70+150*j;
    result+='<circle cx="'+x+'" cy="116" r="50" fill="'+['var(--layer1,#dceaff)','var(--layer2,#e6ddfc)','var(--layer3,#ffe4d5)'][j]+'"/>';
    result+='<text x="'+x+'" y="199" text-anchor="middle" font-size="15" font-family="Space,monospace" fill="currentColor">'+['Edges','Gate','Prediction'][j]+'</text>';
  }
  result+=drawPath('M48 93V139M70 93V139M92 93V139M196 142V92H244V142M212 92V139M228 92V139M196 119H244','var(--edge,#535891)',5);
  result+=drawPath('M127 116H160M150 107L160 116L150 125M278 116H310M300 107L310 116L300 125',colors.blue,4);
  result+='<text x="370" y="122" text-anchor="middle" font-family="Space,monospace" font-size="17" fill="var(--guess,#813b30)">'+(alt?'error':'open')+'</text>';
  if(alt)result+='<path d="M370 60Q295 -12 220 56M220 60Q145 -12 70 56" marker-end="url(#arrow)" fill="none" stroke="var(--feedback,#c95b37)" stroke-width="3"/>';
  return result;
}
function render(){
  const s=studies[selected];
  get('switch').textContent=s.button[+alt];
  get('caption').textContent=s.caption[+alt];
  get('drawing').innerHTML='<svg viewBox="0 0 440 240" aria-hidden="true">'+(selected===2?circuit():maze())+'</svg>'+(selected===2?'':'<i class="friend '+(selected?'glass':'book')+'"></i>');
}
function choose(i){
  selected=i;alt=false;
  document.querySelectorAll('[data-case]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.case===i)));
  const s=studies[i];
  get('question').textContent=s.title;
  get('idea').textContent=s.idea;
  get('test').textContent=s.test;
  get('paper').textContent=s.read+'\u00a0↗';
  get('paper').href=s.url;
  render();
}
document.querySelectorAll('[data-show]').forEach(el=>el.addEventListener('click',()=>choose(+el.dataset.show)));
document.querySelectorAll('[data-case]').forEach(el=>el.addEventListener('click',()=>choose(+el.dataset.case)));
get('switch').onclick=()=>{alt=!alt;render()};
choose(0);

// The scene has independent sky, flame and spark layers. The hit area stays still.
const mascot = get('mascot');
const scene = mascot.closest('.scene');
const flame = scene.querySelector('.flame');
const star = scene.querySelector('.starlight');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let motion, restTimer;
function scatter(){
  if(reduced.matches || !star.animate) return;
  const radius=star.offsetWidth;
  for (let i=0;i<8;i++) {
    const bit=document.createElement('i');
    bit.className='spark';
    bit.style.width=(4+Math.random()*6)+'%';
    const angle=Math.PI*(i/4+Math.random()*.1);
    const distance=radius*(.28+Math.random()*.38);
    const x=distance*Math.cos(angle),y=distance*Math.sin(angle);
    star.append(bit);
    const paths=[0,.25,.5,.75,1].map(t=>({
      transform:'translate('+(x*t)+'px,'+(y*t+radius*(.27*t*t-.18*t))+'px) rotate('+(t*110)+'deg)',
      opacity:Math.sin(t*Math.PI)
    }));
    bit.animate(paths,{duration:1150+i*50,easing:'ease-out',fill:'both'}).onfinish=()=>bit.remove();
  }
}
function greet(){
  scene.classList.add('awake');
  if (motion || reduced.matches || !flame.animate) return;
  scatter();
  motion=flame.animate([
    {transform:'translate(0,0) rotate(0deg)'},
    {transform:'translate(-1.1%,-4%) rotate(-6deg)',offset:.31},
    {transform:'translate(-.55%,-2.3%) rotate(1deg)',offset:.59},
    {transform:'translate(.45%,-1.6%) rotate(3deg)',offset:.76},
    {transform:'translate(0,0) rotate(0deg)'}
  ].map(frame=>({...frame,easing:'ease-in-out'})),{duration:3400,iterations:Infinity});
}
function rest(){
  scene.classList.remove('awake');
  if(!motion) return;
  const pose=getComputedStyle(flame).transform;
  motion.cancel();
  motion=null;
  if(!reduced.matches) flame.animate([{transform:pose},{transform:'none'}],{duration:420,easing:'ease-out'});
}
mascot.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')greet()});
mascot.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')rest()});
mascot.addEventListener('focus',()=>{if(mascot.matches(':focus-visible'))greet()});
mascot.addEventListener('blur',rest);
mascot.addEventListener('click',()=>{
  if(motion) scatter();
  else greet();
  clearTimeout(restTimer);
  restTimer=setTimeout(()=>{if(!mascot.matches(':hover')||!matchMedia('(hover:hover)').matches)rest()},3300);
});
reduced.addEventListener('change',rest);

// No music is requested until a visitor chooses to listen.
const music=get('music'), toggle=get('lofi'), level=get('level');
const player=toggle.closest('.player');
function volume(){
  music.volume=Number(level.value)/100;
  level.setAttribute('aria-valuetext',level.value+' percent');
}
volume();
level.addEventListener('input',volume);
function playback(){
  const playing=!music.paused;
  toggle.classList.toggle('playing',playing);
  const label=(playing?'Pause':'Play')+' Cloud Study';
  toggle.title=label;
  toggle.setAttribute('aria-label',label+', lo fi music');
}
music.addEventListener('play',playback);
music.addEventListener('pause',playback);
toggle.addEventListener('click',async ()=>{
  get('audioStatus').textContent='';
  if(!music.paused){music.pause();return}
  try {await music.play()}catch(error){
    if(error.name!=='AbortError')get('audioStatus').textContent='Audio unavailable. Press play to retry.';
    playback();
  }
});
player.addEventListener('keydown',e=>{
  if(e.key==='Escape'){toggle.focus();player.classList.add('dismissed')}
});
for(const eventName of ['pointerenter','focusin','pointerdown']){
  player.addEventListener(eventName,()=>player.classList.remove('dismissed'));
}
