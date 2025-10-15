const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
      sandbox: false,
      nodeIntegration: false,
      enableRemoteModule: false,
      webviewTag: true,
    },
  });

  win.removeMenu();
  win.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  // Ensure logo.png exists (write SVG into a file named logo.png so loading.html can use it)
  try {
    const logoPath = path.join(__dirname, "logo.png");
    if (!fs.existsSync(logoPath)) {
      const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">\n  <defs>\n    <linearGradient id="g" x1="0" x2="1">\n      <stop offset="0" stop-color="#6fb3ff" />\n      <stop offset="1" stop-color="#1e90ff" />\n    </linearGradient>\n  </defs>\n  <rect width="100%" height="100%" rx="20" fill="none" />\n  <g transform="translate(100,100)">\n    <path d="M0-60 C30 -60, 60 -30, 60 0 C60 30, 30 60, 0 60 C-30 60, -60 30, -60 0 C-60 -30, -30 -60, 0 -60 Z" fill="url(#g)" opacity="0.95" />\n    <circle cx="0" cy="-20" r="6" fill="#fff" opacity="0.85" />\n    <circle cx="12" cy="6" r="4" fill="#fff" opacity="0.6" />\n  </g>\n</svg>`;
      fs.writeFileSync(logoPath, svg, "utf8");
    }
  } catch (e) {
    console.warn("Could not write logo.png", e);
  }

  createWindow();

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});
