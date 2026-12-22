


(()=>{
 const trigger=document.getElementById('shawEditorialTrigger');
 const nav=document.getElementById('shawEditorialNav');
 if(!trigger||!nav)return;
 const label=document.getElementById('shawEditorialTriggerText');
 const accordions=[...nav.querySelectorAll('.shaw-editorial-accordion')];
 const root=document.documentElement;
 function setOpen(open){
   if(open && window.innerWidth>768)return;
   nav.classList.toggle('open',open);
   nav.setAttribute('aria-hidden',String(!open));
   trigger.setAttribute('aria-expanded',String(open));
   trigger.setAttribute('aria-label',open?'Close navigation':'Open navigation');
   label.textContent=open?'CLOSE':'MENU';
   root.classList.toggle('shaw-editorial-locked',open);
   document.body.classList.toggle('shaw-editorial-locked',open);
   if(window.lenis){if(open)window.lenis.stop();else if(!root.classList.contains('showcase-scroll-locked'))window.lenis.start();}
   if(!open){accordions.forEach(b=>{b.setAttribute('aria-expanded','false');document.getElementById(b.getAttribute('aria-controls')).classList.remove('open')});trigger.focus()}
 }
 function syncHeight(){const bar=document.querySelector('.bg');if(bar)root.style.setProperty('--shaw-nav-height',bar.getBoundingClientRect().height+'px')}
 trigger.addEventListener('click',()=>{syncHeight();setOpen(trigger.getAttribute('aria-expanded')!=='true')});
 accordions.forEach(b=>b.addEventListener('click',()=>{
  const opening=b.getAttribute('aria-expanded')!=='true';
  accordions.forEach(other=>{other.setAttribute('aria-expanded','false');document.getElementById(other.getAttribute('aria-controls')).classList.remove('open')});
  b.setAttribute('aria-expanded',String(opening));document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open',opening);
 }));
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});
 document.addEventListener('keydown',e=>{
  if(!nav.classList.contains('open'))return;
  if(e.key==='Escape'){setOpen(false);return}
  if(e.key==='Tab'){
   const els=[trigger,...nav.querySelectorAll('a,button')].filter(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden' && !el.closest('.shaw-editorial-submenu:not(.open)'));
   const first=els[0],last=els[els.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 });
 window.addEventListener('resize',()=>{syncHeight();if(window.innerWidth>768&&nav.classList.contains('open'))setOpen(false)});
 syncHeight();
})();