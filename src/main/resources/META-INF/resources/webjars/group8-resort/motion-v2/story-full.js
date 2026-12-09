/* Phase 5: editorial composition and deterministic narrative state. One hero, one avatar, one Deluxe photo.
   Both engines drive the same timeline; examples are DOM only, never business requests. */
(() => {
 'use strict';
 const api=window.ResortMotionV2,root=document.querySelector('[data-story]'); if(!api||!root)return;
 const single=new Map(),multiple=new Map();
 const q=s=>{if(!single.has(s))single.set(s,root.querySelector(s));return single.get(s);},qa=s=>{if(!multiple.has(s))multiple.set(s,[...root.querySelectorAll(s)]);return multiple.get(s);},stage=q('[data-stage]'),hero=q('[data-hero]'),avatar=q('[data-avatar]'),deluxe=q('[data-deluxe]'),account=q('[data-account]'),search=q('[data-search]'),gallery=q('[data-gallery]'),cards=qa('[data-room]'),buttons=qa('[data-jump]'),engineTag=q('[data-engine]');
 const {clamp,mix,ease}=api, stops=[0,1.32,2.46,3.455,4.92,5.68,6.48,7.48,8.86,9.95,10.72];
 const ramp=(t,a,b)=>ease((t-a)/(b-a)), pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
 const interpolate=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p));
 const text=(e,v)=>{if(e.textContent!==v)e.textContent=v;};
 let instance,generation=0,splitMotion=null,methodFlip=null,dimensions=null;
 const chapterNames=["ESCAPE","IDENTITY","SEARCH","COLLECTION","INSIDE","DETAILS","HOLD","MEMBERSHIP & PAYMENT","CONFIRM","ARRIVE","BEGIN"];
 let headingMotions=[];
 let styleValues=new WeakMap();
 const put=(el,key,val)=>{let cache=styleValues.get(el);if(!cache){cache=new Map();styleValues.set(el,cache);}if(cache.get(key)===val)return;cache.set(key,val);el.style[key]=val;};
 const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
 const custom=(el,key,value)=>{if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);};
 const tweenProgress=(motion,value)=>{if(motion&&Math.abs(motion.progress()-value)>0.00001)motion.progress(value);};
 const imageHero=hero.querySelector('img'),imageDeluxe=deluxe.querySelector('img'),heroShade=hero.querySelector('.hero-shade'),deluxeShade=deluxe.querySelector('.deluxe-shade');
 const payPose=[.34,.27,.32,.54,12], receiptCenter=[.31,.27,.38,.51,10];
 const deluxeIndex=cards.findIndex(card=>card.dataset.room==='1');
 const captions=cards.map(card=>card.classList.contains('gallery-concept')
  ? 'Original room concept · AI-generated imagery'
  : card.querySelector('.gallery-body p').textContent);
 const galleryTravel=t=>mix(0,deluxeIndex,clamp((t-3.10)/.98));
 function render(p){
  const t=p*11; const {W,H}=dimensions??={W:stage.clientWidth,H:stage.clientHeight};
  const pose=(el,v,extra='')=>{put(el,'transform',`translate3d(${Math.round(v[0]*W*100)/100}px,${Math.round(v[1]*H*100)/100}px,0)${extra}`);put(el,'width',`${Math.round(v[2]*W*100)/100}px`);put(el,'height',`${Math.round(v[3]*H*100)/100}px`);put(el,'borderRadius',`${v[4]||0}px`);};
  const fade=(el,o,y=0)=>{put(el,'opacity',String(+o.toFixed(4)));if(y)put(el,'transform',`translateY(${(1-o)*y}px)`);const hidden=o<.5?'true':'false';if(el.getAttribute('aria-hidden')!==hidden)el.setAttribute('aria-hidden',hidden);};
  const full=[0,0,1,1,0],auth=[.045,.105,.51,.77,8];
  pose(hero,t<10?interpolate(full,auth,ramp(t,.55,1.04)):full);fade(hero,Math.max(1-ramp(t,1.83,2.12),ramp(t,10.12,10.52)));put(heroShade,'opacity',t>=10?'.95':'.85');put(imageHero,'filter',`sepia(${.22*ramp(t,10.15,10.66)}) saturate(${1-.14*ramp(t,10.15,10.66)})`);
  put(imageHero,'transform',`scale(${1+.13*pulse(t,.13,.65,.72,1.1)}) translateY(${-1.5*pulse(t,.13,.65,.72,1.1)}%)`);
  const opening=q('[data-opening]');fade(opening,1-ramp(t,.43,.82),-35);
  qa('.opening h1 i').forEach((el,i)=>{put(el,'transform',`translateY(${-ramp(t,.40+i*.03,.72+i*.03)*105}%)`);});
  const logo=q('[data-logo]');put(logo,'strokeDasharray','80');put(logo,'strokeDashoffset',String(80*(1-ramp(t,-.35,0))));
  fade(q('[data-identity-copy]'),pulse(t,.77,1.09,1.78,2.05),25);
  const authOpacity=pulse(t,.82,1.12,1.78,2.02);pose(account,interpolate([.60,.22,.35,.62,8],[.60,.17,.35,.65,8],ramp(t,.82,1.18)));fade(account,authOpacity);
  const signed=t>=1.60,login=t>=1.38;
  text(q('[data-account-title]'),signed?'Welcome, Alex.':login?'Welcome back.':'Create your account.');text(q('[data-account-desc]'),signed?'Your journey is saved in one place.':login?'Sign in to continue your journey.':'One place for every stay.');
  const n=q('[data-name]');put(n,'height',login?'0px':'');put(n,'marginBottom',login?'0px':'');put(n,'borderWidth',login?'0px':'');put(n,'opacity',login?'0':'1');
  const fill=(s,v,a,b)=>text(q(`[data-val="${s}"]`),v.slice(0,Math.round(v.length*ramp(t,a,b))));
  fill('name','Alex Morgan',1.01,1.13);fill('email','alex@example.test',login?1.39:1.12,login?1.48:1.23);fill('password','••••••••',login?1.46:1.21,login?1.52:1.30);
  text(q('[data-auth-button]'),signed?'Signed in · example ✓':login?'Sign in ↗':'Create account ↗');put(q('[data-auth-button]'),'transform',`scale(${1-.025*(pulse(t,1.30,1.34,1.34,1.38)+pulse(t,1.53,1.57,1.57,1.61))})`);
  text(q('[data-auth-foot]'),signed?'Demonstration only — no account created.':login?'New here? Create an account.':'Already registered? Sign in.');
  const av=ramp(t,1.64,2.03);put(avatar,'transform',`translate3d(${mix(.65,.70,av)*W}px,${mix(.68,.018,av)*H}px,0)`);fade(avatar,ramp(t,1.59,1.68)*(1-ramp(t,10.00,10.25)));put(avatar,'color',((t>2.15&&t<2.78)||(t>4.38&&t<5.22)||(t>=6.0&&t<8.51))?'var(--ivory)':'var(--green)');
  fade(q('[data-search-copy]'),pulse(t,1.99,2.18,2.75,2.98),24);fade(q('[data-search-scenery]'),pulse(t,1.95,2.20,2.75,3.04));
  const shrink=ramp(t,2.78,2.98),searchOpacity=ramp(t,2.00,2.19)*(1-shrink);
  const calendar=q('[data-calendar]'),cal=pulse(t,2.18,2.28,2.54,2.67),calendarHeight=6*Math.max(19,Math.min(27,H*.03))+48;
  pose(search,[.19,.31-.035*cal,.62,((H<780?150:168)+(calendarHeight+10)*cal)/H,8]);fade(search,searchOpacity);
  put(calendar,'maxHeight',`${cal*calendarHeight}px`);put(calendar,'opacity',String(cal));put(calendar,'marginTop',`${cal*8}px`);put(calendar,'paddingBlock',`${cal*8}px`);
  fade(q('[data-stay-caption]'),pulse(t,2.94,3.15,4.04,4.34),12);
  text(q('[data-in]'),t>=2.34?'15 Jan 2027':'Choose date');text(q('[data-out]'),t>=2.48?'17 Jan 2027':'Choose date');const count=ramp(t,2.54,2.62);text(q('[data-guests]'),`${Math.round(1+count)} ${count<.5?'guest':'guests'}`);put(q('[data-guests]'),'transform',`translateY(${-3*Math.sin(count*Math.PI)}px)`);custom(q('[data-type]'),'--type-select',String(pulse(t,2.61,2.64,2.70,2.75)));text(q('[data-type]'),t>=2.64&&t<2.72?'Deluxe':'All types');
  qa('[data-day]').forEach(el=>{const day=Number(el.dataset.day),amount=ramp(t,2.32+(day-15)*.055,2.38+(day-15)*.055);el.classList.toggle('active',amount>=.999);custom(el,'--date-fill',`${amount*100}%`);});
  const sb=q('[data-search-button]');text(sb,t>=2.84?'3 sample rooms found ✓':t>=2.75?'Searching…':'Check availability ↗');put(sb,'opacity',String(1-shrink));put(sb,'transform',`scale(${1-.035*pulse(t,2.70,2.74,2.74,2.79)})`);search.classList.remove('compact');
  const gOpacity=pulse(t,2.86,3.07,4.09,4.48),gTravel=galleryTravel(t);fade(gallery,gOpacity);
  const cap=t>=4.08?'Deluxe 201 — selected for Alex.':captions[Math.round(gTravel)];
  text(q('[data-gallery-caption]'),cap);fade(q('[data-collection]'),pulse(t,2.93,3.12,4.04,4.36),20);
  let deluxePose;
  cards.forEach((card,i)=>{const distance=i-gTravel,visible=Math.abs(distance)<2.25;
  put(card,'visibility',visible?'visible':'hidden');
  if(!visible&&i!==deluxeIndex)return;
  const focus=1-clamp(Math.abs(distance)),w=mix(.32,.54,focus),h=mix(.44,.61,focus),x=.5+distance*.49-w/2,y=.26+(.61-h)/2;pose(card,[x,y,w,h,4]);put(card,'opacity',String(mix(.56,1,focus)*ramp(t,2.84+i*.045,3.02+i*.045)));put(card,'filter',`brightness(${mix(.78,1,focus)})`);const titleReveal=ramp(t,2.84+i*.045,3.10+i*.045);put(card.querySelector('h3'),'clipPath',titleReveal>=1?'none':`inset(-.15em -.1em ${mix(100,-30,titleReveal)}% -.1em)`);if(i===deluxeIndex)deluxePose=[x,y,w,h*.73,4];});
  const expand=ramp(t,4.12,4.52);const summaryPose=[.075,.15,.39,.38,6], receiptPose=[.565,.315,.105,.072,5];let roomPose=interpolate(deluxePose,full,expand);if(t>=5)roomPose=interpolate(full,summaryPose,ramp(t,5,5.36));if(t>=8.15)roomPose=interpolate(summaryPose,receiptPose,ramp(t,8.28,8.67));if(t>=9.03)roomPose=interpolate(receiptPose,[.795,.275,.10,.065,4],ramp(t,9.03,9.32));pose(deluxe,roomPose);put(deluxe,'zIndex',t>=5?9:4);fade(deluxe,ramp(t,2.91,3.10)*(1-ramp(t,5.84,6.15))+pulse(t,8.40,8.70,9.25,9.44));put(deluxe,'filter',`brightness(${mix(.84,1,Math.max(1-clamp(Math.abs(deluxeIndex-gTravel)),expand))})`);put(deluxeShade,'opacity',String(expand*.9*(1-ramp(t,5,5.35))));put(imageDeluxe,'transform',`scale(${1+.06*ramp(t,4.52,5)})`);
  fade(q('[data-detail]'),ramp(t,4.44,4.75)*(1-ramp(t,5.0,5.25)),24);qa('[data-feature]').forEach((e,i)=>{const f=ramp(t,4.55+i*.08,4.72+i*.08);put(e,'opacity',String(f));put(e,'transform',`translateY(${(1-f)*14}px)`);});
  // Lower story: all states derived from scroll position, reversible without side effects.
  const show=(name,o,y=0)=>fade(q(`[data-${name}]`),o,y);
  const place=(name,v)=>pose(q(`[data-${name}]`),v);
  const words=(name,v,a,b)=>text(q(`[data-${name}]`),v.slice(0,Math.round(v.length*ramp(t,a,b))));
  const dark=pulse(t,5.82,6.12,8.36,8.67);
  put(q('.stage-bg'),'background',`rgb(${Math.round(mix(247,16,dark))},${Math.round(mix(244,39,dark))},${Math.round(mix(236,30,dark))})`);
  show('book-copy',pulse(t,5.05,5.28,5.78,6.02),18);
  place('book',[.51,.18,.41,.63,8]);show('book',pulse(t,5.12,5.35,5.79,6.02));
  place('summary',[.06,.13,.42,.68,8]);show('summary',pulse(t,5.05,5.32,5.78,6.03));
  words('guest-name','Alex Morgan',5.31,5.43);words('guest-email','alex@example.test',5.43,5.55);words('guest-request','Quiet room, if available',5.55,5.68);
  text(q('[data-book-button]'),t>=5.83?'Creating example hold…':'Hold room for 10 minutes ↗');
  show('hold-copy',pulse(t,5.92,6.16,6.82,7.07),20);
  const largeClock=[.5-.25*H/W,.29,.50*H/W,.50,0],navClock=[.435,.095,.085,.115,0],payClock=[.695,.40,.15,.22,0];
  const ringPose=t<7.2?interpolate(largeClock,navClock,ramp(t,6.78,7.10)):t<8.25?interpolate(navClock,payClock,ramp(t,7.72,8.02)):interpolate(payClock,[.195,.38,.095,.14,0],ramp(t,8.28,8.60));
  place('clock',ringPose);show('clock',pulse(t,6.0,6.23,9.03,9.22));
  const seconds=600-Math.round(75*ramp(t,6.20,8.36)), processed=t>=8.42, confirmed=ramp(t,8.50,8.72);
  text(q('[data-time]'),processed?'':`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`);
  text(q('[data-clock-label]'),processed?'': 'TIME REMAINING');put(q('[data-clock-face]'),'opacity',processed?'0':'1');
  const ring=q('[data-ring]');put(ring,'strokeDasharray','603.19');put(ring,'strokeDashoffset',String(processed?603.19*(1-ramp(t,8.40,8.51)):(1-seconds/600)*603.19+603.19*(1-ramp(t,6.05,6.25))));put(ring,'opacity',String(1-confirmed));
  q('[data-clock]').classList.toggle('compact',t>=6.98);q('[data-clock]').classList.toggle('confirmed',t>=8.50);const tick=q('[data-tick]');put(tick,'strokeDasharray','110');put(tick,'strokeDashoffset',String(110*(1-confirmed)));put(tick,'opacity',String(confirmed));
  show('member-copy',pulse(t,6.92,7.13,7.63,7.88),20);pose(q('[data-member-card]'),[.55,.16,.38,.34,12],` perspective(1000px) rotateY(${mix(-70,0,ramp(t,6.94,7.22))}deg) rotateX(${mix(12,0,ramp(t,6.94,7.22))}deg)`);show('member-card',pulse(t,6.94,7.18,7.64,7.90));put(q('[data-shine]'),'transform',`translateX(${mix(-150,180,ramp(t,7.20,7.63))}%) skewX(-24deg)`);
  place('compare',[.55,.54,.38,.28,8]);show('compare',pulse(t,7.18,7.38,7.65,7.90));text(q('[data-saving]'),`¥${Math.round(84*ramp(t,7.35,7.55))}`);
  show('pay-copy',pulse(t,7.72,7.99,8.35,8.58),20);place('pay',interpolate(payPose,receiptCenter,ramp(t,8.35,8.70)));show('pay',pulse(t,7.79,8.02,8.39,8.64));
  qa('[data-method]').forEach(e=>{const chosen=t>=8.04&&(t>=8.11?e.dataset.method==='Alipay':e.dataset.method==='Wechat');e.classList.toggle('chosen',chosen);text(e.querySelector('span'),chosen?'●':'○');});const select=ramp(t,8.07,8.17);if(methodFlip)tweenProgress(methodFlip,select);else put(q('[data-method-indicator]'),'transform',`translateY(${(1-select)*49}px)`);put(q('[data-method-indicator]'),'opacity',String(pulse(t,8.04,8.09,8.39,8.52)));text(q('[data-pay-button]'),t>=8.35?'Processing example…':'Submit payment ↗');
  show('confirm-copy',pulse(t,8.40,8.70,8.93,9.13),16);
  const receiptMove=ramp(t,9.03,9.32);const reveal=ramp(t,8.44,8.72);place('receipt',interpolate(interpolate(payPose,receiptCenter,reveal),[.61,.23,.30,.45,8],receiptMove));show('receipt',pulse(t,8.43,8.70,9.36,9.58));put(q('[data-receipt]'),'clipPath',`inset(0 0 ${(1-reveal)*100}% 0 round 10px)`);
  q('[data-receipt]').classList.toggle('in-history',receiptMove>.70);qa('[data-receipt-line]').forEach((e,i)=>{put(e,'opacity',String(ramp(t,8.53+i*.04,8.68+i*.04)));});
  show('history',pulse(t,9.13,9.24,9.38,9.56),20);
  show('service-copy',pulse(t,9.32,9.53,10.00,10.24),18);place('phone',[.35,.15,.23,.63,22]);show('phone',pulse(t,9.30,9.52,10.00,10.22));place('staff',[.61,.20,.35,.49,8]);show('staff',pulse(t,9.40,9.62,10.00,10.22));
  put(q('[data-mail]'),'opacity',String(ramp(t,9.49,9.72)));const ack=t>=9.84;text(q('[data-guest-status]'),ack?'ACKNOWLEDGED':'PENDING');text(q('[data-staff-status]'),ack?'ACKNOWLEDGED':'PENDING');text(q('[data-staff-save]'),ack?'Acknowledgement recorded ✓':'Record acknowledgement ↗');
  const requestMove=ramp(t,9.59,9.78);place('request-chip',t<6?interpolate([.53,.81,.37,.045,4],[.08,.81,.36,.045,4],ramp(t,5.65,5.91)):interpolate([.375,.73,.18,.055,4],[.63,.49,.30,.05,4],requestMove));show('request-chip',Math.max(pulse(t,5.60,5.68,5.91,6.02),pulse(t,9.53,9.62,9.79,9.84)));qa('.staff-row').forEach((e,i)=>{const a=ramp(t,9.45+i*.07,9.64+i*.07);put(e,'opacity',String(a));put(e,'transform',`translateY(${(1-a)*12}px)`);});show('flow',pulse(t,9.60,9.75,10.0,10.23));qa('[data-flow-path]').forEach((e,i)=>{put(e,'strokeDashoffset',String(1-ramp(t,9.65+i*.05,9.83+i*.05)));});
  show('end-copy',ramp(t,10.30,10.60),28);tweenProgress(splitMotion,ramp(t,10.30,10.65));q('[data-end-link]').tabIndex=t>=10.60?0:-1;put(q('[data-end-link]'),'pointerEvents',t>=10.60?'auto':'none');
  const light=t<.78||(t>2.15&&t<2.78)||(t>4.38&&t<5.22)||(t>6.03&&t<8.51)||t>10.30;root.classList.toggle('light-chrome',light);root.classList.toggle('dark-chrome',!light);put(q('[data-meter]'),'transform',`scaleX(${p})`);
  const bounds=[.86,1.96,2.93,4.35,5.18,6.05,6.98,8.52,9.49,10.32];const idx=bounds.findIndex(b=>t<b);const active=idx<0?10:idx;buttons.forEach((b,i)=>{if(i===active)attr(b,'aria-current','step');else if(b.hasAttribute('aria-current'))b.removeAttribute('aria-current');});
  if(root.dataset.scene!==String(active+1))root.dataset.scene=String(active+1);
  text(q('[data-current-chapter]'),`${String(active+1).padStart(2,'0')} / 11 · ${chapterNames[active]}`);
  headingMotions.forEach(({motion,start,end})=>tweenProgress(motion,ramp(t,start,end)));
  custom(stage,'--hold-halo',String(pulse(t,6.04,6.25,6.74,7.02)));
 }
 function create(engine){
  let progress=0,lastRendered=NaN,frame=0,disposed=false,tl,trigger;styleValues=new WeakMap();const state={p:0};root.classList.add('motion-enabled',engine+'-mode');engineTag.textContent=engine==='gsap'?'GSAP 3.13.0 / SCROLL':'NATIVE FALLBACK / SCROLL';
  const update=p=>{progress=clamp(p);if(progress===lastRendered&&dimensions)return;render(progress);lastRendered=progress;};
  const resize=()=>{dimensions=null;};addEventListener('resize',resize,{passive:true});
  function nativeUpdate(){frame=0;if(!disposed)update(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-stage.offsetHeight));}
  function schedule(){if(!frame)frame=requestAnimationFrame(nativeUpdate);}
  function jump(p){const start=trigger?trigger.start:root.getBoundingClientRect().top+scrollY,end=trigger?trigger.end:start+Math.max(1,root.offsetHeight-stage.offsetHeight);window.scrollTo({top:start+(end-start)*clamp(p),behavior:'instant'});if(trigger)window.ScrollTrigger.update();else nativeUpdate();}
  const onJump=e=>jump(stops[Number(e.currentTarget.dataset.jump)]/11);buttons.forEach(b=>b.addEventListener('click',onJump));
  if(engine==='gsap'){
   const g=window.gsap;
   // SplitText's own reversible tween, scrubbed by the deterministic renderer.
   const split=window.SplitText.create(q('[data-end-copy] h2'),{type:'words',wordsClass:'end-word',aria:'auto'});
   splitMotion=g.fromTo(split.words,{yPercent:110,opacity:0},{yPercent:0,opacity:1,stagger:.12,duration:.65,ease:'power3.out',paused:true});
   root._phase5Split=split;
   headingMotions=[['[data-collection] h2',2.94,3.20],['[data-hold-copy] h2',5.98,6.25],['[data-confirm-copy] h2',8.43,8.73]].map(([selector,start,end])=>{const split=window.SplitText.create(q(selector),{type:'words',wordsClass:'chapter-word',aria:'auto'});const motion=g.fromTo(split.words,{y:12,opacity:0},{y:0,opacity:1,stagger:.10,duration:.5,ease:'power2.out',paused:true});return {split,motion,start,end};});
   // FLIP a real indicator between two fixed row anchors, rather than restarting a tween on scroll.
   render(8.12/11);const indicator=q('[data-method-indicator]');indicator.classList.add('from-second');const flipState=window.Flip.getState(indicator);indicator.classList.remove('from-second');methodFlip=window.Flip.from(flipState,{duration:1,ease:'power2.inOut',paused:true});
   tl=g.timeline({paused:true,onUpdate:()=>update(state.p)}).fromTo(state,{p:0},{p:1,duration:11,ease:'none',immediateRender:false});['escape','identity','search','collection','inside','details','hold','pay','confirm','arrive','begin'].forEach((s,i)=>tl.addLabel(s,stops[i]));
   trigger=window.ScrollTrigger.create({id:'resort-story-phase3',trigger:root,pin:stage,start:'top top',end:()=>'+='+Math.round(innerHeight*22),scrub:true,animation:tl,invalidateOnRefresh:true,onRefresh:()=>{dimensions=null;update(state.p);}});update(state.p);
  }else{addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});nativeUpdate();}
  return {engine,get progress(){return progress;},jump,destroy(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);removeEventListener('resize',resize);dimensions=null;styleValues=new WeakMap();headingMotions.forEach(({motion,split})=>{motion.kill();split.revert();});headingMotions=[];stage.style.removeProperty('--hold-halo');splitMotion?.kill();splitMotion=null;root._phase5Split?.revert();root._phase5Split=null;methodFlip?.kill();methodFlip=null;buttons.forEach(b=>{b.removeEventListener('click',onJump);b.removeAttribute('aria-current');});trigger?.kill(true);tl?.kill();root.classList.remove('motion-enabled','gsap-mode','native-mode','light-chrome','dark-chrome');stage.querySelectorAll('[style]').forEach(e=>e.removeAttribute('style'));stage.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));search.classList.remove('compact');q('[data-receipt]').classList.remove('in-history');qa('.chosen').forEach(e=>e.classList.remove('chosen'));q('[data-clock]').classList.remove('compact','confirmed');q('[data-end-link]').tabIndex=-1;engineTag.textContent='STATIC STORY';delete root.dataset.scene;}};
 }
 async function boot(forceNative=false){const id=++generation;instance?.destroy();const hasGsap=forceNative||document.documentElement.hasAttribute('data-native-preview')?false:await api.load('vendor/');if(id!==generation)return;instance=api.mount(root,create,hasGsap,'(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');}
 const mobileMotion=matchMedia('(max-width:999px) and (prefers-reduced-motion:no-preference), (max-height:699px) and (prefers-reduced-motion:no-preference)');let mobileObserver;
 const mobileSetup=()=>{mobileObserver?.disconnect();if(!mobileMotion.matches||!('IntersectionObserver'in window))return;mobileObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.dataset.mobileEntered='';mobileObserver.unobserve(e.target);}}),{threshold:.12});qa('.static-story article').forEach(e=>{if(!e.hasAttribute('data-mobile-entered'))mobileObserver.observe(e);});};mobileMotion.addEventListener('change',mobileSetup);mobileSetup();
 window.ResortStoryV2={get engine(){return instance?.engine||'static';},get progress(){return instance?.progress??null;},jump:p=>instance?.jump(p),destroy(){generation++;instance?.destroy();},boot};boot();
})();

/* Phase 6: interruptible autoplay uses actual scroll position, never a second story timeline. */
(() => {
 'use strict';
 const finish=document.getElementById('finish'),story=document.querySelector('[data-story]');if(!finish||!story)return;
 const controls=[...document.querySelectorAll('[data-autoplay-toggle]')],motion=matchMedia('(prefers-reduced-motion: reduce)');
 let running=false,frame=0,last=null,expected=scrollY,startTimer=0,manual=false,plan=null,elapsed=0;
 const sceneEnds=[.86,1.96,2.93,4.35,5.18,6.05,6.98,8.52,9.49,10.32,11];
 const sceneSeconds=[3,6,7,10,5,7,5,8,6,5,4];
 const endY=()=>Math.max(0,Math.min(finish.getBoundingClientRect().top+scrollY,document.documentElement.scrollHeight-innerHeight));
 const sync=()=>controls.forEach(b=>{b.hidden=motion.matches;b.textContent=running?'Pause autoplay':'Play journey';b.setAttribute('aria-pressed',String(running));});
 // Monotone cubic wall-clock curve with harmonic tangents for smooth speed changes.
 function makePlan(){
  const target=endY(),top=story.getBoundingClientRect().top+scrollY;
  const trigger=window.ScrollTrigger?.getById('resort-story-phase3');
  const desktop=story.classList.contains('motion-enabled');
  let positions;
  if(desktop){const start=trigger?.start??top,end=trigger?.end??(top+story.offsetHeight-story.querySelector('[data-stage]').offsetHeight);positions=sceneEnds.map(x=>start+(end-start)*x/11);}
  else {const articles=[...story.querySelectorAll('.static-story article')];positions=articles.map((el,i)=>i+1<articles.length?articles[i+1].getBoundingClientRect().top+scrollY:finish.getBoundingClientRect().top+scrollY);}
  const xs=[0],ys=[0];
  positions.forEach((y,i)=>{y=Math.min(target,Math.max(ys.at(-1),y));if(y>ys.at(-1)+.01){xs.push(xs.at(-1)+sceneSeconds[i]);ys.push(y);}});
  if(target>ys.at(-1)+.01){xs.push(xs.at(-1)+1.5);ys.push(target);}
  const slopes=ys.slice(1).map((y,i)=>(y-ys[i])/(xs[i+1]-xs[i]));
  const tangents=ys.map((_,i)=>i===0?slopes[0]:i===ys.length-1?slopes.at(-1):2/(1/slopes[i-1]+1/slopes[i]));
  const duration=xs.at(-1);
  function at(time){if(time<=0)return 0;if(time>=duration)return target;let i=xs.findIndex(x=>x>time)-1;const h=xs[i+1]-xs[i],u=(time-xs[i])/h,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*ys[i]+(u3-2*u2+u)*h*tangents[i]+(-2*u3+3*u2)*ys[i+1]+(u3-u2)*h*tangents[i+1];}
  function timeAt(y){let lo=0,hi=duration;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(at(mid)<y)lo=mid;else hi=mid;}return (lo+hi)/2;}
  return {duration,at,timeAt,points:xs.map((seconds,i)=>({seconds,y:ys[i]}))};
 }
 function stop(interrupted=false){if(interrupted)manual=true;clearTimeout(startTimer);cancelAnimationFrame(frame);running=false;frame=0;last=null;sync();}
 function step(now){if(!running)return;if(document.hidden||motion.matches){stop();return;}if(Math.abs(scrollY-expected)>5){stop(true);return;}const dt=last===null?0:Math.min(now-last,50);last=now;elapsed=Math.min(plan.duration,elapsed+dt/1000);expected=plan.at(elapsed);window.scrollTo({top:expected,behavior:'instant'});if(elapsed>=plan.duration){stop();return;}frame=requestAnimationFrame(step);}
 function play(){if(motion.matches)return;stop();if(scrollY>=endY()-5)window.scrollTo({top:0,behavior:'instant'});plan=makePlan();if(!plan.duration)return;expected=scrollY;elapsed=plan.timeAt(expected);running=true;sync();frame=requestAnimationFrame(step);}
 // Any direct scroll gesture interrupts without preventing normal browser behavior.
 for(const ev of ['wheel','touchstart','pointerdown'])window.addEventListener(ev,e=>{if(e.target.closest?.('[data-autoplay-toggle]'))return;stop(true);},{passive:true,capture:true});
 window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Tab'].includes(e.key))stop(true);});
 window.addEventListener('scroll',()=>{if(running&&Math.abs(scrollY-expected)>5)stop(true);else if(!running&&Math.abs(scrollY)>5)manual=true;},{passive:true});
 window.addEventListener('resize',()=>{if(running){expected=scrollY;plan=makePlan();elapsed=plan.timeAt(expected);last=null;}},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true);});window.addEventListener('pagehide',()=>stop(true));motion.addEventListener('change',()=>stop(true));
 controls.forEach(b=>b.addEventListener('click',()=>running?stop(true):play()));
 document.querySelector('[data-replay]')?.addEventListener('click',e=>{if(motion.matches)return;e.preventDefault();window.scrollTo({top:0,behavior:'instant'});play();});
 sync();
 // Allow fonts/pin setup before starting; respect deep links and restored positions.
 const arm=()=>{if(document.documentElement.hasAttribute('data-autoplay-disabled')||manual||motion.matches||location.hash||new URLSearchParams(location.search).get('autoplay')==='0'||scrollY>5)return;startTimer=setTimeout(()=>{if(!manual&&!motion.matches&&scrollY<=5)play();},650);};
 if(document.readyState==='complete')arm();else window.addEventListener('load',arm,{once:true});
 window.ResortAutoplay={get running(){return running;},get timing(){return makePlan().points;},play,stop:()=>stop(true)};
 const voices=document.querySelector('.guest-voices'),reviewButton=document.querySelector('[data-review-toggle]');if(!voices||!reviewButton)return;
 const configure=()=>{voices.classList.toggle('marquee-ready',!motion.matches);reviewButton.hidden=motion.matches;};configure();motion.addEventListener('change',configure);
 if('IntersectionObserver' in window){const visibility=new IntersectionObserver(entries=>entries.forEach(e=>voices.classList.toggle('is-visible',e.isIntersecting)),{threshold:.05});visibility.observe(voices);}else voices.classList.add('is-visible');
 reviewButton.addEventListener('click',()=>{const paused=voices.classList.toggle('is-paused');reviewButton.textContent=paused?'Resume':'Pause';reviewButton.setAttribute('aria-pressed',String(paused));});
})();
