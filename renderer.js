const { log } = window.electronAPI || { log: () => {} };

const authView = document.getElementById("authView");
const overlay = document.getElementById("overlay");

// Load minimal content into overlay (will load loading.html via fetch)
let loadingHtml = null;
async function loadLoadingHtml() {
  try {
    const resp = await fetch("loading.html");
    loadingHtml = await resp.text();
  } catch (e) {
    loadingHtml =
      '<div style="text-align:center;color:#fff">Chargement...</div>';
  }
}

loadLoadingHtml();

let submitTimestamp = 0;
let minDelay = 5000; // 5s

function showLoading() {
  if (loadingHtml) overlay.innerHTML = loadingHtml;
  overlay.classList.add("visible");
  overlay.setAttribute("aria-hidden", "false");
}

function hideLoading() {
  overlay.classList.remove("visible");
  overlay.setAttribute("aria-hidden", "true");
}

function ensureMinDelayThenHide() {
  let remaining;
  try {
    if (
      window.electronAPI &&
      window.electronAPI.utils &&
      typeof window.electronAPI.utils.remainingDelay === "function"
    ) {
      remaining = window.electronAPI.utils.remainingDelay(
        submitTimestamp,
        minDelay
      );
    } else {
      const elapsed = Date.now() - submitTimestamp;
      remaining = Math.max(0, minDelay - elapsed);
    }
  } catch (e) {
    const elapsed = Date.now() - submitTimestamp;
    remaining = Math.max(0, minDelay - elapsed);
  }

  setTimeout(() => {
    hideLoading();
  }, remaining);
}

// Inject CSS and MutationObserver into webview to fix internal iframes
function prepareInjectionScript() {
  try {
    if (
      window.electronAPI &&
      window.electronAPI.utils &&
      typeof window.electronAPI.utils.makeInjectionScript === "function"
    ) {
      return window.electronAPI.utils.makeInjectionScript();
    }
  } catch (e) {}

  // fallback: small no-op
  return `(() => { try{ /* no-op fallback */ }catch(e){} })();`;
}

// When the user submits the CAS form, we need to detect the click on submit inside the webview.
// We'll listen for 'did-start-navigation' / 'will-navigate' events as an approximation and also inject a click-listener into the page to detect submit events.

authView.addEventListener("dom-ready", async () => {
  try {
    // Do not enable node integration inside webview; just inject scripts
    // Inject script to listen for form submissions / button clicks
    const submitDetector = `(() => {
      try{
        function onSubmit() {
          // Post message to host
          window.parent && window.parent.postMessage({type:'cas-submit'}, '*');
          try{ window.postMessage({type:'cas-submit'}, '*'); }catch(e){}
        }

        // Attach to forms and buttons
        document.querySelectorAll('form').forEach(f=>{
          f.addEventListener('submit', onSubmit, {capture:true});
        });
        document.querySelectorAll('button,input[type=submit]').forEach(b=>{
          b.addEventListener('click', ()=> setTimeout(onSubmit,10), {capture:true});
        });

        // In case of SPA replace, observe for new forms
        const mo = new MutationObserver((ms)=>{ ms.forEach(m=>{ m.addedNodes.forEach(n=>{ if(n.querySelectorAll){ n.querySelectorAll('form').forEach(f=>f.addEventListener('submit', onSubmit, {capture:true})); n.querySelectorAll('button,input[type=submit]').forEach(b=>b.addEventListener('click', ()=> setTimeout(onSubmit,10), {capture:true})); }); }); });
        mo.observe(document, { childList:true, subtree:true });
      } catch(e) {}
    })();`;

    // Execute submit detector
    authView.executeJavaScript(submitDetector).catch((e) => {});

    // Inject iframe CSS and MutationObserver
    authView.executeJavaScript(prepareInjectionScript()).catch((e) => {});

    // Listen for messages from guest page via postMessage
    authView.addEventListener("ipc-message", (e) => {
      // not used
    });

    // Also setup message event on host window to receive postMessage from webview content
    window.addEventListener("message", (ev) => {
      try {
        if (ev.data && ev.data.type === "cas-submit") {
          submitTimestamp = Date.now();
          showLoading();
        }
      } catch (e) {}
    });
  } catch (e) {
    log("dom-ready failed");
  }
});

// When a navigation starts, if it's due to CAS submit, show loading immediately
authView.addEventListener("will-navigate", (e) => {
  // Most form submits will trigger navigation
  submitTimestamp = submitTimestamp || Date.now();
  showLoading();
});

// If navigation to host containing ws-edt-cd.wigorservices.net occurs, keep overlay until page finishes and min 5s passed
authView.addEventListener("did-navigate-in-page", (e) => {
  if (e && e.url && e.url.includes("ws-edt-cd.wigorservices.net")) {
    // show loading until did-stop-loading
    showLoading();
  }
});

authView.addEventListener("did-start-loading", () => {
  // show loading during load of edt host
  showLoading();
});

authView.addEventListener("did-stop-loading", () => {
  try {
    // Check current url
    authView.getURL && authView.getURL().then
      ? authView
          .getURL()
          .then((url) => {
            if (url && url.includes("ws-edt-cd.wigorservices.net")) {
              ensureMinDelayThenHide();
            }
          })
          .catch(() => {
            // fallback: hide after min delay
            ensureMinDelayThenHide();
          })
      : ensureMinDelayThenHide();
  } catch (e) {
    ensureMinDelayThenHide();
  }
});

// Extra: if webview opens new window, load in same webview
authView.addEventListener("new-window", (e) => {
  e.preventDefault();
  authView.loadURL(e.url);
});
