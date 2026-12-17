/**
 * Кейсы: горизонтальная лента с drag-скроллом мышью, нативной прокруткой тачем/тачпадом,
 * кнопками и стрелками клавиатуры. Фильтр по направлению (aria-pressed).
 * Карточки разного размера: каждая третья — широкая, ритм не «3 одинаковые карточки».
 * Данные — src/data/cases.js.
 */
import { cases } from '../data/cases.js';
import { directions } from '../data/services.js';
import { esc, ARROW_SVG } from '../core/dom.js';

const scrollBehavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

const dirLabel = Object.fromEntries(directions.map((d) => [d.id, d.label]));

function card(c, i) {
  const size = i % 3 === 0 ? 'case--wide' : i % 3 === 1 ? 'case--tall' : 'case--base';
  const tags = c.services.map((s) => `<li>${esc(dirLabel[s] || s)}</li>`).join('');
  return `
    <article class="case ${size}" data-services="${esc(c.services.join(' '))}">
      <a class="case__link" href="${esc(c.url)}" target="_blank" rel="noopener" draggable="false">
        <figure class="case__media">
          <span class="case-art" aria-hidden="true" style="background-position:${c.art%3*50}% ${Math.floor(c.art/3)*50}%"></span>
          <span class="case-sector">${esc(c.sectors[0])}</span>
          <figcaption class="case__metric"><span class="case__value">${esc(c.metric.value)}</span><span class="case__label">${esc(c.metric.label)}</span></figcaption>
        </figure>
        <div class="case__body">
          <h3 class="case__title">${esc(c.title)}</h3>
          <p class="case__niche">${esc(c.sectors[1])}</p>
          <p class="case__summary">${esc(c.summary)}</p>
          <ul class="case__tags" aria-label="Направления">${tags}</ul>
          <span class="case__more">Читать кейс ${ARROW_SVG}<span class="visually-hidden"> (откроется в новой вкладке)</span></span>
        </div>
      </a>
    </article>`;
}

export function initCases() {
  const track = document.querySelector('[data-cases-track]');
  const filterRoot = document.querySelector('[data-cases-filter]');
  const empty = document.querySelector('[data-cases-empty]');
  if (!track) return;

  track.innerHTML = cases.map(card).join('');
  track.setAttribute('data-native-scroll', '');
  track.setAttribute('data-reveal','');



  /* ---------- фильтр ---------- */
  filterRoot.innerHTML = directions.map((d, i) => `
    <button class="filter__btn" type="button" data-filter="${d.id}" aria-pressed="${i === 0}">${esc(d.label)}</button>`).join('');

  const niches=document.querySelector('[data-niches]');
  let sector='';
  const names=[...new Set(cases.map(c=>c.sectors[0]))];
  niches.innerHTML=['',...names].map(name=>
    `<button class="filter__btn" type="button" data-sector="${esc(name)}" aria-pressed="${!name}">${esc(name||'Все')}</button>`
  ).join('');
  const links = document.querySelector('.sector-list');
  const sectors = [...new Set([0,1].flatMap(i=>cases.map(c=>c.sectors[i])))];
  for (const name of sectors) {

    const link=document.createElement('a');
    link.href='#cases';
    link.textContent=name;
    link.addEventListener('click',()=>{
      sector=cases.find(c=>c.sectors.includes(name)).sectors[0];
      apply('all');
    });
    links.append(link);
  }
  const cards=[...track.querySelectorAll('.case')];
  let revision=0;
  let direction='all';
  function apply(next) {
    direction=next;
    niches.querySelectorAll('button').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.sector===sector));
    });
    filterRoot.querySelectorAll('[data-filter]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.filter===direction));
    });
    const matches=cases.map(c=>(direction==='all'||c.services.includes(direction)) &&
      (!sector||c.sectors.includes(sector)));
    animateFilter(matches);
  }

  async function animateFilter(matches) {
    const run=++revision;
    const motion=scrollBehavior()==='smooth' && typeof track.animate==='function';
    const bounds=track.getBoundingClientRect();
    const inView=r=>r.right>bounds.left && r.left<bounds.right;
    const links=cards.map(card=>card.querySelector('.case__link'));
    const before=links.map(link=>link.getBoundingClientRect());
    for(const link of links) link.getAnimations().forEach(a=>a.cancel());

    if(motion && bounds.bottom>0 && bounds.top<innerHeight){
      const exits=[];
      links.forEach((link,i)=>{
        if(cards[i].hidden || matches[i] || !inView(before[i]))return;
        const fade=link.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.96)'}],
          {duration:185,easing:'ease-out',fill:'forwards'});
        exits.push(fade.finished.catch(()=>{}));
      });
      await Promise.all(exits);
      if(run!==revision)return;
    }

    const wasHidden=cards.map(card=>card.hidden);
    cards.forEach((card,i)=>{
      card.hidden=!matches[i];
      links[i].getAnimations().forEach(a=>a.cancel());
    });
    const any=matches.some(Boolean);
    empty.hidden=any;
    track.hidden=!any;
    track.scrollTo({left:0,top:0,behavior:'instant'});
    updateNav();
    if(!motion)return;
    if(!any){
      empty.animate([{opacity:0},{opacity:1}],{duration:260});
      return;
    }
    const after=links.map(link=>link.getBoundingClientRect());
    const viewport=track.getBoundingClientRect();
    links.forEach((link,i)=>{
      if(!matches[i] || after[i].left>=viewport.right || after[i].right<=viewport.left)return;
      const fresh=wasHidden[i] || !inView(before[i]);
      const dx=before[i].left-after[i].left;
      if(!fresh && Math.abs(dx)<1)return;
      link.animate([
        fresh ? {opacity:0,transform:'translateX(26px) scale(.98)'} :
          {opacity:1,transform:'translateX('+dx+'px)'},
        {opacity:1,transform:'none'}
      ],{duration:420,easing:'cubic-bezier(.2,.72,.2,1)',fill:'backwards',
        delay:fresh?Math.min(120,Math.round((after[i].left-viewport.left)/after[i].width)*55):0});
    });
  }
  filterRoot.addEventListener('click',event=>{
    const button=event.target.closest('[data-filter]');
    if(button) apply(button.dataset.filter);
  });
  niches.addEventListener('click',event=>{
    const button=event.target.closest('[data-sector]');
    if(!button)return;
    sector=button.dataset.sector;
    apply(direction);
  });
  empty.querySelector('button').addEventListener('click',()=>{
    sector='';
    apply('all');
  });

  /* ---------- кнопки и клавиатура ---------- */
  const prev = document.querySelector('[data-cases-prev]');
  const next = document.querySelector('[data-cases-next]');
  const step = () => (track.querySelector('.case:not([hidden])')?.offsetWidth || 280) + parseFloat(getComputedStyle(track).columnGap);
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: scrollBehavior() }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: scrollBehavior() }));
  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: scrollBehavior() }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: scrollBehavior() }); }
  });

  function updateNav() {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.hidden || track.scrollLeft >= max;
  }
  track.addEventListener('scroll', () => requestAnimationFrame(updateNav), { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  /* ---------- drag мышью (тач и тачпад — нативно) ---------- */
  let down = false;
  let moved = false;
  let startX = 0;
  let startLeft = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true;
    moved = false;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      track.classList.add('is-dragging');
    }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
  });
  const cancelDrag = () => { down = false; moved = false; track.classList.remove('is-dragging'); };
  window.addEventListener('pointercancel', cancelDrag);
  window.addEventListener('blur', cancelDrag);
  // После перетаскивания клик по карточке не должен открывать ссылку
  track.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); moved = false; }
  }, true);
}
