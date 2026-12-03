/* Shared animation lifecycle. No business endpoints, no global GSAP kills. */
(() => {
  'use strict';
  const version = '3.13.0';
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
  const desktop = '(min-width: 900px) and (min-height: 601px) and (prefers-reduced-motion: no-preference)';
  const registry = new WeakMap();
  let loading;
  function script(src) {return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=src;el.async=false;el.onload=resolve;el.onerror=()=>{el.remove();reject(new Error('Local GSAP asset missing: '+src));};document.head.append(el);});}
  async function load(base) {
    if (!loading) loading=(async()=>{
      if (window.gsap?.version!==version) await script(base+'gsap.min.js');
      for (const name of ['ScrollTrigger','Flip','SplitText']) if(window[name]?.version!==version) await script(base+name+'.min.js');
      const libs=[window.gsap,window.ScrollTrigger,window.Flip,window.SplitText];
      if(libs.some(x=>x?.version!==version)) throw new Error('GSAP version mismatch');
      window.gsap.registerPlugin(...libs.slice(1));
      return true;
    })().catch(e=>{console.info('[motion-v2]',e.message);return false;});
    return loading;
  }
  function mount(root, factory, hasGsap, query=desktop) {
    registry.get(root)?.destroy();
    let active=null, dead=false, mm, mq, handler;
    const stop=()=>{const old=active;active=null;old?.destroy();};
    const start=engine=>{stop();if(!dead) active=factory(engine);};
    if(hasGsap){
      mm=window.gsap.matchMedia();
      mm.add(query,()=>{start('gsap');return stop;});
    }else{
      mq=matchMedia(query);handler=()=>mq.matches?start('native'):stop();mq.addEventListener('change',handler);handler();
    }
    const instance={get engine(){return active?.engine||'static';},get progress(){return active?.progress??null;},jump:p=>active?.jump(clamp(p)),destroy(){if(dead)return;dead=true;mm?.revert();mq?.removeEventListener('change',handler);stop();if(registry.get(root)===instance)registry.delete(root);}};
    registry.set(root,instance);return instance;
  }
  window.ResortMotionV2=Object.freeze({version,load,mount,clamp,mix,ease,desktop});
})();
