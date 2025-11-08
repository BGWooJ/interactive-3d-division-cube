# Interactive 3D Infographic Cube (POC)

A Three.js proof-of-concept showing an interactive 3D knowledge map for eight technology divisions (banking/financial services). It features a 2×4 grid of glossy tiles, floating icons with idle motion, hover glow, and click-to-open captions. Built with Vite for blazing-fast local dev — perfect for GitHub Codespaces.

## 🧰 Stack
- [Three.js](https://threejs.org/) for 3D
- Vite for dev server & build
- Vanilla JS + CSS overlays for captions
- Optional OrbitControls for a subtle orbit/pan experience

## ▶️ Run in GitHub Codespaces (recommended)
1. Create a new repo and upload these files (or unzip the provided `.zip` and push it).
2. Click **Code → Codespaces → Create codespace on main**.
3. In the Codespace terminal, run:
   ```bash
   npm install
   npm run dev
   ```
4. Click the forwarded port (defaults to **5173**) to open the app.

## 🖱 How it works
- **Hover** a tile or its icon: the icon tilts and a soft additive glow appears.
- **Click** an icon: a **caption** opens (HTML overlay) near the icon. Multiple captions can stay open.
- **Close** a caption: use the **✕ Close** button.
- **Orbit** the scene: drag to slightly rotate; scroll to zoom.

## 🧩 Divisions (sample content)
- Information Security (shield/exclamation)
- Application Development (terminal)
- Digital Adoption & Training (laptop)
- Financial Planning & Analysis (bar chart)
- Infrastructure / Networking (node graph)
- Data Management & Governance (database stack)
- Risk & Compliance (shield)
- Innovation / Research (atom)

You can edit the `divisions` array in `src/main.js` to modify names, colors, glow colors, and descriptions.

## 🏗 Structure
```
interactive-3d-division-cube/
├─ index.html
├─ package.json
├─ vite.config.js
├─ src/
│  ├─ main.js
│  └─ style.css
└─ public/
```

## 🧾 Build production bundle
```bash
npm run build
npm run preview
```

## 🔧 Customization ideas
- Replace primitive icons with GLTF models (loaders) for higher fidelity.
- Convert captions into in-scene 3D panels using `THREE.Sprite` + custom shaders.
- Add postprocessing bloom for stronger glows.
- Add keyboard navigation for accessibility.
- Switch layout to 4×2 by swapping rows/cols and placement math.
