/* All effects are optional; existing forms, links and server validation remain authoritative. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 900px) and (min-height: 580px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const stories = [...document.querySelectorAll('[data-story]')].map(track => ({track, scenes:[...track.querySelectorAll('[data-scene]')], stage:track.querySelector('.exp-stage'), counter:track.querySelector('[data-story-count]')}));
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  const opening = document.querySelector('[data-home-opening]');
  const progress = document.querySelector('.experience-progress span');
  let observer;
  let raf = 0;
  const refresh = () => {
    raf = 0;
    const headerHeight = document.querySelector('.experience-body .site-header')?.offsetHeight || 0;
    stories.forEach(({track, scenes, stage, counter}) => {
      const enabled = desktop.matches && !reduced.matches && scenes.length > 1;
      track.classList.toggle('story-enhanced', enabled);
      if (!enabled) {
        scenes.forEach(scene => {scene.classList.remove('is-active');scene.style.removeProperty('--scene-scale');scene.style.removeProperty('--copy-offset');});
        return;
      }
      const top = headerHeight + 14;
      const height = Math.max(340, Math.min(innerHeight - top - 24, 720));
      track.style.setProperty('--story-steps', String(scenes.length));
      track.style.setProperty('--stage-top', `${top}px`);
      track.style.setProperty('--stage-height', `${height}px`);
      const range = Math.max(1, track.offsetHeight - stage.offsetHeight);
      const p = clamp((top - track.getBoundingClientRect().top) / range);
      const index = Math.min(scenes.length - 1, Math.floor(p * scenes.length));
      scenes.forEach((scene, i) => {
        scene.classList.toggle('is-active', i === index);
        if(i === index) {
          const local = clamp(p * scenes.length - i);
          scene.style.setProperty('--scene-scale', String(1 + local * .055));
          scene.style.setProperty('--copy-offset', `${-local * 9}px`);
        }
      });
      track.style.setProperty('--story-progress', String(p));
      if(counter) counter.textContent = `${String(index+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')}`;
    });
    parallax.forEach(el => {
      if(reduced.matches || !desktop.matches) {el.style.removeProperty('--parallax');el.style.removeProperty('--hero-scale');return;}
      const rect = el.getBoundingClientRect();
      if(rect.bottom < 0 || rect.top > innerHeight) return;
      el.style.setProperty('--parallax', `${clamp(-rect.top * .12,-35,65)}px`);
      el.style.setProperty('--hero-scale','1.12');
    });
    if (opening) {
      if (reduced.matches) {
        ['--opening-zoom', '--opening-first', '--opening-second'].forEach(prop => opening.style.removeProperty(prop));
      } else {
        const { top, height } = opening.getBoundingClientRect();
        const progress = clamp(-top / Math.max(1, height));
        const move = (start, end) => {
          const t = clamp((progress - start) / (end - start));
          return t * t * (3 - 2 * t);
        };
        // Match the story opening's photo push-in and staggered masked headline on the real Home page.
        opening.style.setProperty('--opening-zoom', String(1 + .13 * move(0, .7)));
        opening.style.setProperty('--opening-first', `${-105 * move(.05, .43)}%`);
        opening.style.setProperty('--opening-second', `${-105 * move(.12, .53)}%`);
      }
    }
    if(progress) progress.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
  };
  const schedule = () => {if(!raf) raf = requestAnimationFrame(refresh);};
  function setupReveal() {
    observer?.disconnect();
    document.querySelectorAll('[data-stagger]').forEach(group => [...group.children].forEach((el,i)=>{el.dataset.reveal='';el.style.setProperty('--reveal-delay',`${Math.min(i,5)*65}ms`);}));
    // Cards without interactive forms; leave validation and transactional controls immediately visible.
    document.querySelectorAll('.listing-page .room-card,.staff-overview .staff-task').forEach((el,i)=>{el.dataset.reveal='';el.style.setProperty('--reveal-delay',`${Math.min(i,5)*55}ms`);});
    const els = [...document.querySelectorAll('[data-reveal]')];
    if(reduced.matches || !('IntersectionObserver' in window)) {document.documentElement.classList.remove('motion-ready');els.forEach(el=>el.classList.add('is-visible'));return;}
    observer = new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.08});
    els.forEach(el=>{const rect=el.getBoundingClientRect();if(rect.top < innerHeight && rect.bottom > 0) el.classList.add('is-visible');else if(!el.classList.contains('is-visible')) observer.observe(el);});
    document.documentElement.classList.add('motion-ready');
  }
  const pointer = (el, handle, reset) => {
    let frame=0,point;const stop=()=>{cancelAnimationFrame(frame);frame=0;point=null;reset();};
    el.addEventListener('pointermove', e=>{if(!fine.matches||reduced.matches||e.pointerType==='touch')return;point=[e.clientX,e.clientY];if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!point||reduced.matches||!fine.matches)return;const r=el.getBoundingClientRect();if(r.width&&r.height)handle(clamp((point[0]-r.left)/r.width),clamp((point[1]-r.top)/r.height));});});
    el.addEventListener('pointerleave',stop);el.addEventListener('blur',stop);reduced.addEventListener('change',stop);
  };
  document.querySelectorAll('.room-card').forEach(el=>pointer(el,(x,y)=>{el.style.setProperty('--mx',`${x*100}%`);el.style.setProperty('--my',`${y*100}%`);},()=>{}));
  document.querySelectorAll('[data-magnetic]').forEach(el=>pointer(el,(x,y)=>{el.style.transform=`translate(${(x-.5)*7}px,${(y-.5)*5}px)`;},()=>{el.style.transform='';}));
  document.querySelectorAll('[data-tilt]').forEach(el=>pointer(el,(x,y)=>{el.style.setProperty('--tilt-x',`${(.5-y)*9}deg`);el.style.setProperty('--tilt-y',`${(x-.5)*12}deg`);},()=>{el.style.removeProperty('--tilt-x');el.style.removeProperty('--tilt-y');}));
  // Informational only: server remains responsible for expiration and payment authorization.
  document.querySelectorAll('[data-hold-until]').forEach(el=>{
    let raw=el.dataset.holdUntil;if(!raw)return;
    if(!/(?:Z|[+-]\d\d:\d\d)$/.test(raw))raw+='Z';
    const end=Date.parse(raw);if(!Number.isFinite(end))return;
    const label=document.createElement('span');label.className='hold-countdown';el.append(label);
    let timer;const tick=()=>{const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));label.textContent=seconds?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')} remaining (device estimate)`:'Hold elapsed (refresh to verify)';label.classList.toggle('is-elapsed',!seconds);if(!seconds&&timer)clearInterval(timer);};tick();if(end>Date.now())timer=setInterval(tick,1000);
  });
  setupReveal();refresh();
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',schedule);
  reduced.addEventListener('change',()=>{setupReveal();schedule();});desktop.addEventListener('change',schedule);
})();
