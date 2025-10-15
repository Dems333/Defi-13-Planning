function makeIframeCss() {
  return `iframe[src*="ws-edt-cd.wigorservices.net"]{height:100vh !important; min-height:100% !important;} :host iframe[src*="ws-edt-cd.wigorservices.net"]{height:100vh !important; min-height:100% !important;}`;
}

function makeInjectionScript() {
  const css = makeIframeCss();
  return `(() => {
    try {
      const style = document.createElement('style');
      style.setAttribute('data-injected','iframe-height-fix');
      style.textContent = ${JSON.stringify(css)};
      document.head && document.head.appendChild(style);
      function fixIframes(root){
        const iframes = root.querySelectorAll ? root.querySelectorAll('iframe') : [];
        iframes.forEach(f => {
          try{
            if(f.src && f.src.includes('ws-edt-cd.wigorservices.net')){
              f.style.setProperty('height','100vh','important');
              f.style.setProperty('min-height','100%','important');
              f.style.setProperty('display','block','important');
            }
          }catch(e){}
        });
      }
      fixIframes(document);
      const mo = new MutationObserver((mutations)=>{
        for(const m of mutations){
          if(m.addedNodes){
            m.addedNodes.forEach(n=>{
              try{
                if(n.nodeType===1){
                  fixIframes(n);
                  if(n.shadowRoot){ try{ fixIframes(n.shadowRoot); }catch(e){} }
                }
              }catch(e){}
            });
          }
        }
      });
      mo.observe(document, { childList: true, subtree: true });
      const poll = setInterval(()=>{
        const all = Array.from(document.querySelectorAll('*'));
        all.forEach(el=>{ try{ if(el.shadowRoot){ fixIframes(el.shadowRoot); } }catch(e){} });
      },1000);
      window.addEventListener('beforeunload', ()=>{ mo.disconnect(); clearInterval(poll); });
    } catch (e) { console.warn('Injection failed', e); }
  })();`;
}

function remainingDelay(submitTimestamp, minDelay = 5000) {
  const elapsed = Date.now() - submitTimestamp;
  return Math.max(0, minDelay - elapsed);
}

module.exports = { makeIframeCss, makeInjectionScript, remainingDelay };
