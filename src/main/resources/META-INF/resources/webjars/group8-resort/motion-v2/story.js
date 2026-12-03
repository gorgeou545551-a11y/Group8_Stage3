/* Phase 2: deterministic narrative state. One hero, one avatar, one Deluxe photo.
   Both engines drive the same timeline; examples are DOM only, never business requests. */
(() => {
 'use strict';
 const api=window.ResortMotionV2,root=document.querySelector('[data-story]'); if(!api||!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)],stage=q('[data-stage]'),hero=q('[data-hero]'),avatar=q('[data-avatar]'),deluxe=q('[data-deluxe]'),account=q('[data-account]'),search=q('[data-search]'),gallery=q('[data-gallery]'),cards=qa('[data-room]'),buttons=qa('[data-jump]'),engineTag=q('[data-engine]');
 const {clamp,mix,ease}=api, stops=[0,1.32,2.46,3.57,4.92];
 const ramp=(t,a,b)=>ease((t-a)/(b-a)), pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
 const interpolate=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p));
 const text=(e,v)=>{if(e.textContent!==v)e.textContent=v;};
 let instance,generation=0;
 function render(p){
  const t=p*5,W=stage.clientWidth,H=stage.clientHeight;
  const pose=(el,v)=>{el.style.transform=`translate3d(${v[0]*W}px,${v[1]*H}px,0)`;el.style.width=`${v[2]*W}px`;el.style.height=`${v[3]*H}px`;el.style.borderRadius=`${v[4]||0}px`;};
  const fade=(el,o,y=0)=>{el.style.opacity=String(o);if(y)el.style.transform=`translateY(${(1-o)*y}px)`;el.setAttribute('aria-hidden',o<.5?'true':'false');};
  const full=[0,0,1,1,0],auth=[.045,.105,.51,.77,8];
  pose(hero,interpolate(full,auth,ramp(t,.55,1.04)));fade(hero,1-ramp(t,1.83,2.12));
  hero.querySelector('img').style.transform=`scale(${1+.13*pulse(t,.13,.65,.72,1.1)})`;
  const opening=q('[data-opening]');fade(opening,1-ramp(t,.43,.82),-35);
  qa('.opening h1 i').forEach((el,i)=>{el.style.transform=`translateY(${-ramp(t,.40+i*.03,.72+i*.03)*105}%)`;});
  const logo=q('[data-logo]');logo.style.strokeDasharray='80';logo.style.strokeDashoffset=String(80*(1-ramp(t,-.35,0)));
  fade(q('[data-identity-copy]'),pulse(t,.77,1.09,1.78,2.05),25);
  const authOpacity=pulse(t,.82,1.12,1.78,2.02);pose(account,interpolate([.60,.22,.35,.62,8],[.60,.17,.35,.65,8],ramp(t,.82,1.18)));fade(account,authOpacity);
  const signed=t>=1.60,login=t>=1.38;
  text(q('[data-account-title]'),signed?'Welcome, Alex.':login?'Welcome back.':'Create your account.');text(q('[data-account-desc]'),signed?'Your journey is saved in one place.':login?'Sign in to continue your journey.':'One place for every stay.');
  const n=q('[data-name]');n.style.height=login?'0px':'';n.style.marginBottom=login?'0px':'';n.style.borderWidth=login?'0px':'';n.style.opacity=login?'0':'1';
  const fill=(s,v,a,b)=>text(q(`[data-val="${s}"]`),v.slice(0,Math.round(v.length*ramp(t,a,b))));
  fill('name','Alex Morgan',1.01,1.13);fill('email','alex@example.test',login?1.39:1.12,login?1.48:1.23);fill('password','••••••••',login?1.46:1.21,login?1.52:1.30);
  text(q('[data-auth-button]'),signed?'Signed in · example ✓':login?'Sign in ↗':'Create account ↗');q('[data-auth-button]').style.transform=`scale(${1-.025*(pulse(t,1.30,1.34,1.34,1.38)+pulse(t,1.53,1.57,1.57,1.61))})`;
  text(q('[data-auth-foot]'),signed?'Demonstration only — no account created.':login?'New here? Create an account.':'Already registered? Sign in.');
  const av=ramp(t,1.64,2.03);avatar.style.transform=`translate3d(${mix(.65,.70,av)*W}px,${mix(.68,.018,av)*H}px,0)`;fade(avatar,ramp(t,1.59,1.68)*(1-ramp(t,4.27,4.54)));avatar.style.color='var(--green)';
  fade(q('[data-search-copy]'),pulse(t,1.99,2.18,2.75,2.98),24);
  const shrink=ramp(t,2.80,3.10),searchOpacity=ramp(t,2.00,2.19)*(1-ramp(t,4.05,4.34));
  pose(search,interpolate([.53,.15,.40,.66,8],[.64,.105,.31,.185,6],shrink));fade(search,searchOpacity);
  const calendar=q('[data-calendar]'),cal=pulse(t,2.18,2.28,2.54,2.67);calendar.style.maxHeight=`${cal*210}px`;calendar.style.opacity=String(cal);calendar.style.marginTop=`${cal*10}px`;calendar.style.paddingBlock=`${cal*12}px`;
  text(q('[data-in]'),t>=2.34?'15 Jan 2027':'Choose date');text(q('[data-out]'),t>=2.48?'17 Jan 2027':'Choose date');text(q('[data-guests]'),t>=2.58?'2 guests':'1 guest');text(q('[data-type]'),t>=2.64&&t<2.72?'Deluxe':'All types');
  qa('[data-day]').forEach(el=>el.classList.toggle('active',Number(el.dataset.day)===15?t>=2.34:t>=2.48));
  const sb=q('[data-search-button]');text(sb,t>=2.84?'3 sample rooms found ✓':t>=2.75?'Searching…':'Check availability ↗');sb.style.opacity=String(1-shrink);sb.style.transform=`scale(${1-.035*pulse(t,2.70,2.74,2.74,2.79)})`;search.classList.toggle('compact',shrink>.8);
  const gOpacity=pulse(t,2.86,3.07,4.09,4.48),gTravel=t<3.79?mix(0,2,ramp(t,3.12,3.79)):mix(2,1,ramp(t,3.84,4.12));fade(gallery,gOpacity);
  const cap=t>=4.06?'Deluxe 201 — selected for Alex.':['Standard — twin beds, space for two.','Deluxe — a king bed and balcony.','Family — more space to be together.'][Math.round(gTravel)];
  text(q('[data-gallery-caption]'),cap);fade(q('[data-collection]'),pulse(t,2.93,3.12,4.04,4.36),20);
  let deluxePose;
  cards.forEach((card,i)=>{const distance=i-gTravel,focus=1-clamp(Math.abs(distance)),w=mix(.29,.37,focus),h=mix(.43,.53,focus),x=.5+distance*.39-w/2,y=.32+(.53-h)/2;pose(card,[x,y,w,h,6]);card.style.opacity=String(mix(.52,1,focus)*ramp(t,2.84+i*.045,3.02+i*.045));card.style.filter=`brightness(${mix(.84,1,focus)})`;if(i===1)deluxePose=[x,y,w,h*.67,6];});
  const expand=ramp(t,4.12,4.52);pose(deluxe,interpolate(deluxePose,full,expand));fade(deluxe,ramp(t,2.91,3.10));deluxe.style.filter=`brightness(${mix(.84,1,Math.max(1-clamp(Math.abs(1-gTravel)),expand))})`;deluxe.querySelector('.deluxe-shade').style.opacity=String(expand*.9);deluxe.querySelector('img').style.transform=`scale(${1+.06*ramp(t,4.52,5)})`;
  fade(q('[data-detail]'),ramp(t,4.44,4.75),24);qa('[data-feature]').forEach((e,i)=>{const f=ramp(t,4.55+i*.08,4.72+i*.08);e.style.opacity=String(f);e.style.transform=`translateY(${(1-f)*14}px)`;});
  const light=t<.78||t>4.38;root.classList.toggle('light-chrome',light);root.classList.toggle('dark-chrome',!light);q('[data-meter]').style.transform=`scaleX(${p})`;
  const idx=t<.86?0:t<1.96?1:t<2.93?2:t<4.35?3:4;buttons.forEach((b,i)=>i===idx?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  root.dataset.scene=String(idx+1);
 }
 function create(engine){
  let progress=0,frame=0,disposed=false,tl,trigger;const state={p:0};root.classList.add('motion-enabled',engine+'-mode');engineTag.textContent=engine==='gsap'?'GSAP 3.13.0 / SCROLL':'NATIVE FALLBACK / SCROLL';
  const update=p=>{progress=clamp(p);render(progress);};
  function nativeUpdate(){frame=0;if(!disposed)update(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-stage.offsetHeight));}
  function schedule(){if(!frame)frame=requestAnimationFrame(nativeUpdate);}
  function jump(p){const start=trigger?trigger.start:root.getBoundingClientRect().top+scrollY,end=trigger?trigger.end:start+Math.max(1,root.offsetHeight-stage.offsetHeight);window.scrollTo({top:start+(end-start)*clamp(p),behavior:'instant'});if(trigger)window.ScrollTrigger.update();else nativeUpdate();}
  const onJump=e=>jump(stops[Number(e.currentTarget.dataset.jump)]/5);buttons.forEach(b=>b.addEventListener('click',onJump));
  if(engine==='gsap'){
   const g=window.gsap;tl=g.timeline({paused:true,onUpdate:()=>update(state.p)}).fromTo(state,{p:0},{p:1,duration:5,ease:'none',immediateRender:false});['escape','identity','search','collection','inside'].forEach((s,i)=>tl.addLabel(s,stops[i]));
   trigger=window.ScrollTrigger.create({id:'resort-story-phase2',trigger:root,pin:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*10),scrub:true,animation:tl,invalidateOnRefresh:true,onRefresh:()=>update(state.p)});update(state.p);
  }else{addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});nativeUpdate();}
  return {engine,get progress(){return progress;},jump,destroy(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);buttons.forEach(b=>{b.removeEventListener('click',onJump);b.removeAttribute('aria-current');});trigger?.kill(true);tl?.kill();root.classList.remove('motion-enabled','gsap-mode','native-mode','light-chrome','dark-chrome');stage.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));stage.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));search.classList.remove('compact');engineTag.textContent='STATIC STORY';delete root.dataset.scene;}};
 }
 async function boot(forceNative=false){const id=++generation;instance?.destroy();const hasGsap=forceNative||document.documentElement.hasAttribute('data-native-preview')?false:await api.load('vendor/');if(id!==generation)return;instance=api.mount(root,create,hasGsap);}
 window.ResortStoryV2={get engine(){return instance?.engine||'static';},get progress(){return instance?.progress??null;},jump:p=>instance?.jump(p),destroy(){generation++;instance?.destroy();},boot};boot();
})();
