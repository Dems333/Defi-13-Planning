const { contextBridge } = require("electron");
const path = require("path");

// Load testable utilities from src/utils.js
let utils = {};
try {
  utils = require(path.join(__dirname, "src", "utils.js"));
} catch (e) {
  // If utils not found, expose safe fallbacks
  utils = {
    makeIframeCss: () =>
      'iframe[src*="ws-edt-cd.wigorservices.net"]{height:100vh} :host iframe{height:100vh}',
    makeInjectionScript: () => "(()=>{})()",
    remainingDelay: (ts, md) => Math.max(0, (md || 5000) - (Date.now() - ts)),
  };
}

contextBridge.exposeInMainWorld("electronAPI", {
  log: (msg) => {
    try {
      console.log("[electronAPI]", msg);
    } catch (e) {}
  },
  utils: {
    makeIframeCss: () => utils.makeIframeCss(),
    makeInjectionScript: () => utils.makeInjectionScript(),
    remainingDelay: (submitTs, minDelay) =>
      utils.remainingDelay(submitTs, minDelay),
  },
});
