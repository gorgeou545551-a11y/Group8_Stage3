/* One persistent photo node; scroll determines the complete pose, never history. */
(() => {
  'use strict';
  const api=window.ResortMotionV2,root=document.querySelector('[data-motion-lab]');if(!api||!root)return;
  const stage=root.querySelector('[data-stage]'), photo=root.querySelector('[data-shared]'),copies=[...root.querySelectorAll('[data-copy]')],order=root.querySelector('[data-order]'),meter=root.querySelector('[data-meter]'),buttons=[...root.querySelectorAll('[data-jump]')],engineTag=root.querySelector('[data-engine]');
  let instance, generation=0;
  const poses=[{x:.49,y:.19,w:.43,h:.65,r:12},{x:.025,y:.115,w:.95,h:.76,r:3},{x:.602,y:.22,w:.296,h:.29,r:6}];
  function render(p) {
    const {clamp,mix,ease}=api;const t=p<=.5?ease((p-.10)/.30):ease((p-.60)/.30);const a=poses[p<=.5?0:1],b=poses[p<=.5?1:2];const val=k=>mix(a[k],b[k],t);const W=stage.clientWidth,H=stage.clientHeight;
    photo.style.transform=`translate3d(${val('x')*W}px,${val('y')*H}px,0)`;photo.style.width=`${val('w')*W}px`;photo.style.height=`${val('h')*H}px`;photo.style.borderRadius=`${val('r')}px`;
    const opacity=[1-ease((p-.08)/.18),ease((p-.25)/.16)*(1-ease((p-.60)/.15)),ease((p-.72)/.18)];
    copies.forEach((el,i)=>{el.style.opacity=String(opacity[i]);el.style.transform=`translateY(${(1-opacity[i])*20}px)`;el.setAttribute('aria-hidden',opacity[i]<.5?'true':'false');});
    photo.style.setProperty('--photo-shade',String(opacity[1]));
    const o=ease((p-.66)/.22);order.style.opacity=String(o);order.style.transform=`translateY(${(1-o)*22}px)`;order.setAttribute('aria-hidden',o<.5?'true':'false');meter.style.transform=`scaleX(${p})`;
    const index=p<.25?0:p<.75?1:2;buttons.forEach((btn,i)=>{if(i===index)btn.setAttribute('aria-current','step');else btn.removeAttribute('aria-current');});
  }
  function create(engine){
    let progress=0,frame=0,disposed=false,tl,trigger;const state={p:0};
    root.classList.add('motion-enabled',engine+'-mode');engineTag.textContent=engine==='gsap'?'GSAP 3.13.0 / SCROLL':'NATIVE FALLBACK / SCROLL';
    const update=p=>{progress=api.clamp(p);render(progress);};
    function nativeUpdate(){frame=0;if(disposed)return;const distance=root.offsetHeight-stage.offsetHeight;update(distance>0?-root.getBoundingClientRect().top/distance:0);}
    function schedule(){if(!frame)frame=requestAnimationFrame(nativeUpdate);}
    const range=()=>Math.max(1,root.offsetHeight-stage.offsetHeight);
    function jump(p){const start=trigger?trigger.start:root.getBoundingClientRect().top+scrollY;const end=trigger?trigger.end:start+range();window.scrollTo({top:start+(end-start)*p,behavior:'instant'});if(trigger)window.ScrollTrigger.update();else nativeUpdate();}
    const onJump=e=>jump(Number(e.currentTarget.dataset.jump));buttons.forEach(b=>b.addEventListener('click',onJump));
    if(engine==='gsap'){
      const g=window.gsap;
      tl=g.timeline({paused:true,onUpdate:()=>update(state.p)}).fromTo(state,{p:0},{p:1,duration:1,ease:'none',immediateRender:false});
      tl.addLabel('discover',0).addLabel('explore',.5).addLabel('reserve',1);
      trigger=window.ScrollTrigger.create({id:'resort-shared-lab',trigger:root,pin:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*2.5),scrub:true,animation:tl,invalidateOnRefresh:true,onRefresh:()=>update(state.p)});
      update(state.p);
    }else{addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});nativeUpdate();}
    return {engine,get progress(){return progress;},jump,destroy(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);buttons.forEach(b=>b.removeEventListener('click',onJump));trigger?.kill(true);tl?.kill();root.classList.remove('motion-enabled','gsap-mode','native-mode');[photo,...copies,order,meter].forEach(e=>e.removeAttribute('style'));[...copies,order].forEach(e=>e.removeAttribute('aria-hidden'));engineTag.textContent='STATIC STUDY';}};
  }
  async function boot(forceNative=false){const id=++generation;instance?.destroy();const hasGsap=forceNative||document.documentElement.hasAttribute('data-native-preview')?false:await api.load('vendor/');if(id!==generation)return;instance=api.mount(root,create,hasGsap);}
  window.ResortMotionLab={get engine(){return instance?.engine||'static';},get progress(){return instance?.progress??null;},jump:p=>instance?.jump(p),destroy(){generation++;instance?.destroy();},boot};
  boot();
})();
