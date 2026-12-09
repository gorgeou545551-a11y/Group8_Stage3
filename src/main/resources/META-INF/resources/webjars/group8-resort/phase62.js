/* Phase 6.2 progressive enhancements; server remains authoritative. */
(() => {
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fmt=n=>Number.isFinite(n)?`CNY ${(n/100).toFixed(2)}`:'—';
  const day=86400000;
  const dateAdd=(s,n)=>{const d=new Date(Date.parse(s+'T00:00:00Z')+n*day);return Number.isFinite(d.getTime())?d.toISOString().slice(0,10):'';};
  const localToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(x=>x.type!=='literal').reduce((a,x)=>(a[x.type]=x.value,a),{});
  const p=localToday(), tomorrow=dateAdd(`${p.year}-${p.month}-${p.day}`,1);
  $$('form').forEach(form=>{
    const a=form.elements.namedItem('checkIn'), b=form.elements.namedItem('checkOut');
    if(a instanceof HTMLInputElement && b instanceof HTMLInputElement){
      a.min=tomorrow;
      const sync=()=>{if(!a.value)return;b.min=dateAdd(a.value,1);b.max=dateAdd(a.value,30);};
      a.addEventListener('change',()=>{sync();if(a.value&&(!b.value||b.value<b.min||b.value>b.max))b.value=b.min; b.dispatchEvent(new Event('change'));});sync();
    }
  });
  $$('.collection-results .room-card,.history-item,.staff-metrics>div').forEach((e,i)=>e.style.setProperty('--p62-delay',`${Math.min(i,5)*65}ms`));
  // Split only recognized, unambiguous lists. Preserve arbitrary staff-authored text verbatim.
  const knownAmenities=new Set(['wi-fi','wifi','twin beds','king bed','private bathroom','balcony','private balcony','two bedrooms','kitchenette','air conditioning','double bed','queen bed','television','tv','minibar','safe','desk','shower','bathtub','hair dryer','coffee maker']);
  $$('[data-amenities]').forEach(list=>{const original=list.textContent.trim();const items=original.split(/\s*[,;]\s*|\s+and\s+/i).map(x=>x.trim()).filter(Boolean);if(items.length<2||!items.every(x=>knownAmenities.has(x.toLowerCase())))return;list.replaceChildren(...items.map(x=>{const li=document.createElement('li');li.className='amenity-chip';li.textContent=x;return li;}));});
  // View Transition shared room photo (cross-document support is optional).
  const nameFrom=href=>{try{const match=new URL(href,location.href).pathname.match(/\/rooms\/(\d+)$/);return match?'room-photo-'+match[1]:null;}catch{return null;}};
  if(!reduced.matches){
    $$('.collection-results .room-card').forEach(card=>{const link=$('h3 a',card),img=$('img',card),name=link&&nameFrom(link.href);if(name&&img)img.style.viewTransitionName=name;});
    const detail=$('.detail-photo');if(detail){const n=nameFrom(location.href);if(n)detail.style.viewTransitionName=n;}
    const summary=$('.checkout-layout .summary-card>img');const id=$('input[name=roomId]')?.value;if(summary&&/^\d+$/.test(id||''))summary.style.viewTransitionName='room-photo-'+id;
  }
  // Local preview estimate: integer cents and same half-up rule; not submitted.
  const summary=$('[data-rate][data-member]');
  if(summary){const form=$('.checkout-layout form'),a=form?.elements.namedItem('checkIn'),b=form?.elements.namedItem('checkOut');
    const update=()=>{const nights=(Date.parse(b?.value)-Date.parse(a?.value))/day,rate=Math.round(Number(summary.dataset.rate)*100),valid=Number.isInteger(nights)&&nights>=1&&nights<=30&&Number.isSafeInteger(rate)&&Number.isSafeInteger(rate*nights),subtotal=valid?rate*nights:NaN,total=summary.dataset.member==='true'?Math.round(subtotal*9/10):subtotal;
      $('[data-est-nights]',summary).textContent=valid?`${nights} night(s)`:'—';$('[data-est-subtotal]',summary).textContent=fmt(subtotal);$('[data-est-total]',summary).textContent=fmt(total);const saving=$('[data-est-saving]',summary);if(saving)saving.textContent=fmt(subtotal-total);
    };a?.addEventListener('change',update);b?.addEventListener('change',update);update();}
  const note=$('#specialRequest');if(note){const count=document.createElement('p');count.className='field-count';note.after(count);const sync=()=>count.textContent=`${Array.from(note.value).length} / 500 characters`;note.addEventListener('input',sync);sync();}
  $$('input[type=password]').forEach(input=>{const wrap=document.createElement('div');wrap.className='password-toggle';const btn=document.createElement('button');btn.type='button';btn.textContent='Show password';btn.setAttribute('aria-pressed','false');wrap.append(btn);input.closest('label')?.after(wrap);btn.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';btn.textContent=show?'Hide password':'Show password';btn.setAttribute('aria-pressed',String(show));});if(input.autocomplete==='new-password'){const rules=$('#password-rules');if(rules){const update=()=>{const v=input.value;rules.textContent=`At least 8 characters (${Array.from(v).length>=8?'✓':'required'}), letter (${/\p{L}/u.test(v)?'✓':'required'}), number (${/\p{Nd}/u.test(v)?'✓':'required'}), up to 72 UTF-8 bytes (${new TextEncoder().encode(v).length}/72).`;};input.addEventListener('input',update);}}});
  $$('[data-method-tiles]').forEach(tiles=>{const select=tiles.parentElement.querySelector('select[name=method]');if(!select)return;tiles.hidden=false;const sync=()=>$$('[data-method]',tiles).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.method===select.value)));$$('[data-method]',tiles).forEach(btn=>btn.addEventListener('click',()=>{select.value=btn.dataset.method;select.dispatchEvent(new Event('change',{bubbles:true}));}));select.addEventListener('change',sync);sync();});
  // Server clock snapshot + monotonic elapsed time avoids local wall-clock skew. The server rechecks all payment requests.
  const hold=$('[data-deadline][data-server-now]');if(hold){const deadline=Date.parse(hold.dataset.deadline),now=Date.parse(hold.dataset.serverNow),start=performance.now();if(Number.isFinite(deadline)&&Number.isFinite(now)){const tick=()=>{const seconds=Math.max(0,Math.ceil((deadline-now-(performance.now()-start))/1000));const label=$('[data-hold-display]');if(label)label.textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;const circle=$('.dial-progress',hold);if(circle)circle.style.strokeDashoffset=String(326.726*(1-Math.min(600,seconds)/600));hold.dataset.urgent=String(seconds<=120);hold.dataset.expired=String(!seconds);if(!seconds){const msg=$('[data-hold-message]',hold);if(msg)msg.textContent='Hold elapsed. Refresh to verify the server state.';$$('[data-pay-action]').forEach(el=>{el.setAttribute('aria-disabled','true');if(el instanceof HTMLButtonElement)el.disabled=true;else{el.removeAttribute('href');el.tabIndex=-1;}});$$('[data-expired-action]').forEach(e=>e.hidden=false);}return seconds;};if(tick()){let timer=setInterval(()=>{if(!tick())clearInterval(timer);},250);addEventListener('pagehide',()=>clearInterval(timer));addEventListener('pageshow',e=>{if(e.persisted&&tick())timer=setInterval(()=>{if(!tick())clearInterval(timer);},250);});}}}
  const pending=new WeakSet();document.addEventListener('submit',e=>{const form=e.target;if(!(form instanceof HTMLFormElement)||form.getAttribute('method')?.toLowerCase()!=='post'||form.matches('[data-remove-room]')||form.closest('dialog'))return;if(pending.has(form)||form.querySelector('[data-pay-action][disabled]')){e.preventDefault();return;}if(e.defaultPrevented)return;pending.add(form);setTimeout(()=>pending.delete(form),15000);});addEventListener('pageshow',()=>$$('form').forEach(f=>pending.delete(f)));
  const filter=$('[data-history-filter]');if(filter){const sync=()=>{let count=0;$$('[data-booking-status]').forEach(row=>{row.hidden=filter.value!=='all'&&row.dataset.bookingStatus!==filter.value;if(!row.hidden)count++;});const empty=$('[data-history-empty]');if(empty)empty.hidden=count!==0;};filter.addEventListener('change',sync);sync();}
  $$('[data-print]').forEach(btn=>btn.addEventListener('click',()=>window.print()));
  const book=$('.detail-page .reservation-panel .btn-primary'),price=$('.detail-page .reservation-panel .quote-total strong');if(book&&price){const bar=document.createElement('div');bar.className='mobile-book-bar';const copy=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=price?.textContent||'';small.textContent='Estimated stay total';copy.append(strong,small);const link=book.cloneNode(true);link.classList.remove('w-100');bar.append(copy,link);$('.detail-page').append(bar);}
})();
