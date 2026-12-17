export function initRail(section) {
  const view=section.querySelector('.sector-list,.brands');
  const originals=[...view.children];
  const group=document.createElement('div');
  group.className='rail-group';
  group.append(...originals);
  view.append(group);
  for(let i=0;i<2;i++){
    const copy=group.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    [...copy.children].forEach((item,index)=>{
      if(item.tagName==='A'){
        item.tabIndex=-1;
        item.addEventListener('click',e=>{
          e.preventDefault();
          originals[index].click();
        });
      }
    });
    view.append(copy);
  }
  const controls=document.createElement('div');
  controls.className='rail-controls';
  controls.innerHTML='<button aria-label="Назад">←</button><button></button><button aria-label="Вперёд">→</button>';
  section.insertBefore(controls,view);
  const [prev,toggle,next]=controls.children;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches;
  let visible=false, hover=false, pointer=null, moved=false, wait=0, last=0, fraction=0, frame;
  function label(){
    toggle.textContent=paused?'▶':'Ⅱ';
    toggle.setAttribute('aria-label',paused?'Включить автопрокрутку':'Приостановить автопрокрутку');
  }
  label();
  toggle.onclick=()=>{paused=!paused;label()};
  reduced.addEventListener('change',()=>{paused=reduced.matches;label()});
  const hold=()=>{wait=performance.now()+2400};
  function advance(sign){
    hold();
    const span=group.offsetWidth;
    if(view.scrollLeft<span*.5)view.scrollLeft+=span;
    if(view.scrollLeft>span*1.5)view.scrollLeft-=span;
    const distance=originals[1].offsetLeft-originals[0].offsetLeft;
    view.scrollBy({left:sign*distance,behavior:reduced.matches?'instant':'smooth'});
  }
  prev.onclick=()=>advance(-1);
  next.onclick=()=>advance(1);
  view.addEventListener('mouseenter',()=>hover=true);
  view.addEventListener('mouseleave',()=>hover=false);
  view.addEventListener('wheel',hold,{passive:true});
  view.addEventListener('pointerdown',e=>{
    hold();moved=false;
    if(e.pointerType==='mouse' && e.button===0) pointer={x:e.clientX,left:view.scrollLeft};
  });
  view.addEventListener('pointermove',e=>{
    if(!pointer)return;
    const dx=e.clientX-pointer.x;
    if(!moved && Math.abs(dx)<5)return;
    moved=true;
    view.setPointerCapture(e.pointerId);
    view.scrollLeft=pointer.left-dx;
  });
  const end=()=>{pointer=null;hold()};
  view.addEventListener('pointerup',end);
  view.addEventListener('pointercancel',end);
  view.addEventListener('pointerleave',()=>{if(!moved)pointer=null});
  view.addEventListener('click',e=>{
    if(moved && e.detail){e.preventDefault();e.stopPropagation()}
  },true);
  function tick(now){
    const elapsed=Math.min(48,now-last);
    last=now;
    if(!paused && !hover && !pointer && now>wait && !view.matches(':focus-within')){
      const span=group.offsetWidth;
      fraction+=elapsed*.032;
      const pixels=Math.floor(fraction);
      fraction-=pixels;
      if(pixels && span) view.scrollLeft=(view.scrollLeft+pixels)%span;
    }
    if(visible)frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    cancelAnimationFrame(frame);
    if(visible)frame=requestAnimationFrame(tick);
  }).observe(section);
}
