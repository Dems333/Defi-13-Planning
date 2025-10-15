# On n'avait pas cours avec McGonagall ?

**Difficulté :** ★★★☆☆  
**Prix :** 35 pts

## Description

Générer un exécutable Windows permettant à une fenêtre de récupérer votre emploi du temps par le biais de l'API de "wigorservices" avec vos credentials (username ou cookies).

Ce défi devra être entièrement documenté et testé unitairement (Coverage >80%).

Les technologies utilisées doivent être cohérentes et adaptées au défi.

Une justification est attendue.

## Fichiers

- `package.json` - manifest npm et scripts (start, pack, test)
- `main.js` - processus principal Electron (création de la fenêtre)
- `preload.js` - script preload (contextBridge exposant API minimales)
- `index.html` - page principale contenant le `<webview id="authView">` et l'overlay de chargement
- `renderer.js` - logique UI et gestion du webview (show/hide overlay, injection, observers)
- `src/utils.js` - utilitaires testables (génération du script d'injection et calcul du délai)
- `loading.html` / `loading.css` - page de chargement séparée et styles
- `logo.svg` (ou `logo.png`) - logo Patronus bleu/fantomatique utilisé dans la page de chargement
- `__tests__/utils.test.js` - tests unitaires pour `src/utils.js`

## Compilation/Exécution

Application Electron qui ouvre la page CAS dans un `webview` sécurisé et affiche une page de chargement lors du login puis pendant le chargement du planning.

Prerequis:

- Node.js 18+ (recommandé)

Install & run (développement):

```powershell
npm install
npm start
```

Tests unitaires (Jest) et couverture :

```powershell
npm test -- --coverage
```

Packaging (Windows) :

```powershell
npm run pack
```

L'exécutable produit se trouve ensuite à :
**_dist\cas-webview-app-win32-x64\cas-webview-app.exe_**

Notes importantes:

- `contextIsolation: true` et `nodeIntegration: false` sont activés pour la sécurité.
- Si l'injection rencontre des erreurs (CSP, pages en iframe, shadow DOM), ouvrir la console du renderer et activer des logs dans `preload.js`/`renderer.js` aide au diagnostic.

## Justification

Electron a été choisi pour produire rapidement un exécutable Windows et embarquer la page CAS/EDT dans un `webview` isolé. Le `preload.js` + `contextIsolation: true` limite l'exposition de l'API Node et n'expose qu'une interface minimale, ce qui renforce la sécurité. Les scripts/CSS d'injection (dans `src/utils.js`) rendent l'affichage de l'emploi du temps plus robuste (iframes, shadow DOM, mutations dynamiques). Enfin, Jest couvre les utilitaires testables pour garantir leur comportement.
