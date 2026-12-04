# Jai Surya Murari | Portfolio

A cinematic, dark-themed personal portfolio with an interactive 3D atom in the background. Built with plain HTML, CSS and JavaScript, plus Three.js and GSAP loaded from a CDN. No build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page structure and CDN script tags |
| `style.css` | Design tokens, layout, cards, responsive rules |
| `script.js` | Three.js atom scene, GSAP animations, card tilt |

## Run locally

1. Keep the three files in the same folder.
2. Open `index.html` in a browser. An internet connection is needed for the CDN libraries and Google Fonts.

For a local server instead (optional):

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Libraries (pinned CDN versions)

- Three.js r128: `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`
- GSAP 3.12.5: `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js`
- ScrollTrigger 3.12.5: `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js`
- Fonts: Syne and Instrument Sans (Google Fonts)

## How the 3D works

The fixed `<canvas id="bg">` renders a wireframe nucleus with three orbit rings, an electron on each, and a particle field.

- **Mouse:** the atom rotates toward the cursor, smoothed each frame.
- **Scroll:** the atom spins, moves from the right side to the centre, and recedes while the canvas fades slightly.
- **Low-end devices:** phones and machines with under 4 CPU cores or 4 GB memory get fewer particles, no antialiasing and a lower pixel ratio.
- **Fallbacks:** if WebGL or the CDN fails, the canvas is hidden and the page still works. With `prefers-reduced-motion`, the atom renders as a single still frame and scroll animations are skipped.

## Customising

- **Colours and fonts:** edit the variables at the top of `style.css` (`:root`). The atom colours are `ION` and `COPPER` in `script.js`; keep them in sync with `--ion` and `--copper`.
- **Content:** edit the text in `index.html`. Skills, experience and goals are plain list and card markup.
- **Atom size and position:** change `atom.position.x`, the camera `z` value and the ring radii in `script.js`.
- **Particle count:** change `N` in `script.js`.
- **Contact links:** update the three links in the `#contact` footer.

## Deploying

The site is static, so it works on GitHub Pages, Netlify or Vercel. Upload the three files (plus this README if you like) to the root of the repo or site.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari, on desktop and mobile.
