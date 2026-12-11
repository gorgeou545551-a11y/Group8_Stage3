(() => {
  'use strict';
  const nav=document.querySelector('.site-navigation'),header=document.querySelector('.site-header'),button=nav?.querySelector('.resort-menu');
  if(!nav||!header||!button)return;
  const mobile=matchMedia('(max-width:740px)');
  const setOpen=open=>{nav.classList.toggle('menu-open',open);header.classList.toggle('menu-open',open);button.setAttribute('aria-expanded',String(open));};
  const sync=()=>{button.hidden=!mobile.matches;nav.classList.toggle('menu-enhanced',mobile.matches);setOpen(false);};
  button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){setOpen(false);button.focus();}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
  mobile.addEventListener('change',sync);sync();
  if(document.body.classList.contains('resort-home')){
    header.classList.add('nav-enhanced');let scheduled=false;const update=()=>{scheduled=false;header.classList.toggle('is-solid',scrollY>32);};
    addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});update();
  }
})();
/* Phase 5B: progressive interaction polish, without changing form payloads. */
(() => {
  'use strict';
  document.querySelector('.membership-page .membership-benefit')?.setAttribute('data-tilt','');
  const nav = document.querySelector('.site-navigation');
  if (nav && ['http:', 'https:'].includes(location.protocol)) {
    const current = location.pathname;
    const links = [...nav.querySelectorAll('.site-links a, .site-account a')];
    const active = links.find(link => new URL(link.href).pathname === current)
      || links.find(link => {
        const destination = new URL(link.href).pathname;
        if (destination.endsWith('/')) return current === destination + 'home';
        return current.startsWith(destination + '/')
          || (destination.endsWith('/rooms') && current === destination.replace(/\/rooms$/, '/experience'));
      });
    active?.setAttribute('aria-current', 'page');
  }
  document.querySelectorAll('main .alert').forEach(el=>el.classList.add('resort-notice'));
  const pending=new Map();
  function clear(form){const old=pending.get(form);if(old){clearTimeout(old.timer);old.button.classList.remove('is-submitting');pending.delete(form);}}
  document.addEventListener('submit',event=>{
    const form=event.target,button=event.submitter;
    if(!(form instanceof HTMLFormElement)||!button||form.matches('[data-remove-room]'))return;
    queueMicrotask(()=>{if(event.defaultPrevented)return;clear(form);button.classList.add('is-submitting');pending.set(form,{button,timer:setTimeout(()=>clear(form),12000)});});
  });
  addEventListener('pageshow',()=>{for(const form of pending.keys())clear(form);});
  if(document.body.classList.contains('resort-home')){
    const meter=document.createElement('i');meter.className='resort-page-progress';meter.setAttribute('aria-hidden','true');document.body.append(meter);
    let frame=0;const update=()=>{frame=0;const max=document.documentElement.scrollHeight-innerHeight;meter.style.transform=`scaleX(${max>0?Math.max(0,Math.min(1,scrollY/max)):0})`;};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});update();
  }
})();
