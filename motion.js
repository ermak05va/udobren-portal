/* Classic scripts for the portal and local file:// previews. */
(() => {
  if (window.gsap) start(window.gsap);
  else {
    const local = document.createElement('script');
    local.src = 'gsap.min.js';
    local.onload = () => window.gsap && start(window.gsap);
    document.head.append(local);
  }

  function start(gsap) {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const css = document.createElement('style');
      css.textContent = [
        'button {transition-property:background-color,color,border-color}',
        'button:active {transform:none}',
        '.demoThread>div, #visitGarden svg {animation:none}',
        '.frame [role=button] {transition:none}'
      ].join('\n');
      document.head.append(css);
      const all = (root, selector) => Array.from(root.querySelectorAll(selector));
      const shown = el => !el.closest('[hidden]');
      const cards = {
        home: '#grid > article',
        catalogPage: '.service',
        requests: '[data-l="94"] > [role=button]',
        thanks: '[data-l="107"] > div, [data-l="269"], [data-l="289"], #ranking [data-l="122"] > [role=button], #pending > [data-l="110"]',
        compose: '[data-l="118"], [data-l="152"], [data-l="179"], [data-l="207"]',
        garden: '[data-l="82"], [data-l="222"] > div, [data-l="370"] > div',
        mug: '[data-l="69"], [data-l="106"]',
        checkout: '[data-l="73"], [data-l="117"]'
      };
      const panels = all(document,'section.frame, #catalogPage, .hero');
      const thread = document.querySelector('.demoThread');
      const screen = () => panels.find(shown);
      const interactive = 'nav button, button, .service, .frame [role=button], .widget-0 .row[role=button], .tiles button';
      let current, hovered, pressed, entrance;
      const touched = new Map();
      function keep(el) {
        if (!touched.has(el)) touched.set(el, [el.style.transform,el.style.opacity]);
      }
      function restore(el) {
        const original = touched.get(el);
        if (!original) return;
        gsap.killTweensOf(el,'opacity,y,scale');
        [el.style.transform,el.style.opacity] = original;
        gsap.core.getCache(el).uncache = 1;
        touched.delete(el);
      }
      function reveal(els, delay=0, message=false) {
        if (!els.length) return;
        els.forEach(keep);
        gsap.fromTo(els, {opacity:0,y:message?10:12}, {
          opacity:1,y:0,duration:message ? .43 : .36, delay,
          stagger:message ? .3 : .06,ease:message?'back.out(1.2)':'power2.out',
          overwrite:'auto',onComplete:()=>els.forEach(el=>{
            if(el!==hovered && el!==pressed && !gsap.isTweening(el)) restore(el);
          })
        });
      }
      function messages() {
        const chat = document.getElementById('chat');
        const nodes = all(chat,'[data-l="114"], [data-l="119"], .demoThread > div')
          .filter(el=>shown(el) && el.textContent!=='…');
        reveal(nodes.slice(-2),0,true);
      }
      function enter() {
        const next=screen();
        if (!next || next===current) return;
        hovered=pressed=null;
        entrance?.kill();
        [...touched.keys()].forEach(restore);
        current=next;
        const home=next.classList.contains('hero');
        const panel=home?next.parentElement:next;
        const id=home?'home':next.id;
        const delay=home && document.querySelector('.intro') && performance.now()<1100 ?
          Math.max(0,1.05-performance.now()/1000):0;
        keep(panel);
        entrance=gsap.fromTo(panel,{opacity:0,y:16},{
          opacity:1,y:0,duration:.45,ease:'power2.out',delay,onComplete:()=>restore(panel)
        });
        if (id==='chat') messages();
        else if(cards[id]) reveal(all(panel,cards[id]).filter(shown),delay+.06);
      }
      const visibility=new MutationObserver(enter);
      panels.concat(document.querySelector('main')).forEach(el=>
        visibility.observe(el,{attributes:true,attributeFilter:['hidden']}));
      const chatUpdates=new MutationObserver(records=>{
        if(current?.id!=='chat' || !shown(thread)) return;
        const fresh=new Set();
        for(const record of records) {
          if(record.target===thread) {
            for(const node of record.addedNodes) if(node.nodeType===1) fresh.add(node);
          } else if(record.target.parentNode===thread && record.removedNodes[0]?.textContent==='…'){
            fresh.add(record.target);
          }
        }
        reveal([...fresh].filter(el=>el.isConnected && el.textContent!=='…'),0,true);
      });
      chatUpdates.observe(thread,{childList:true,subtree:true});
      const lists=new MutationObserver(records=>{
        for(const record of records){
          if(!shown(record.target))continue;
          const els=[...record.addedNodes].filter(n=>n.nodeType===1 && n.matches('.service,article'));
          if(els.length && !entrance?.isActive()) reveal(els);
        }
      });
      for(const id of ['matches','grid']) lists.observe(document.getElementById(id),{childList:true});

      // Opacity on SVG use elements preserves the source transform attributes.
      all(document,'.art use').forEach((el,i)=>gsap.to(el,{
        opacity:.68,duration:3.1+i*.16,delay:i*.24,yoyo:true,repeat:-1,ease:'sine.inOut'
      }));
      all(document,'.bob, #chat [data-l="90"] > svg, #chat [data-l="66"] > svg:not(:first-child), #visitGarden svg')
        .forEach((el,i)=>gsap.to(el,{
          y:i%2?4:-5,duration:3.2+i%4*.2,delay:i*.13,yoyo:true,repeat:-1,ease:'sine.inOut'
        }));
      function target(e) {
        const el=e?.closest?.(interactive);
        return el && !el.disabled && !el.matches('svg,.switch,.grip') ? el : null;
      }
      function scale(el) {
        if(!el)return;
        keep(el);
        const value=pressed===el ? .97 : hovered===el ? 1.03 : 1;
        gsap.to(el,{scale:value,duration:.2,ease:'power2.out',overwrite:'auto',
          onComplete:()=>{if(value===1 && !gsap.isTweening(el))restore(el)}
        });
      }
      const listeners=new AbortController();
      const on=(type,fn)=>window.addEventListener(type,fn,{signal:listeners.signal});
      function hover(next) {
        if(next===hovered)return;
        const old=hovered;hovered=next;scale(old);scale(next);
      }
      on('pointerover',e=>{if(e.pointerType!=='touch')hover(target(e.target))});
      on('pointerout',e=>{if(e.pointerType!=='touch')hover(target(e.relatedTarget))});
      on('pointerdown',e=>{if(e.button===0){pressed=target(e.target);scale(pressed)}});
      function release(){const old=pressed;pressed=null;scale(old)}
      on('pointerup',release);on('pointercancel',release);
      on('blur',()=>{hover(null);release()});
      enter();
      return ()=>{
        listeners.abort();visibility.disconnect();chatUpdates.disconnect();lists.disconnect();
        [...touched.keys()].forEach(restore);css.remove();
      };
    });
  }
})();
