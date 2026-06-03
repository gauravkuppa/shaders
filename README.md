# 100 Days of Shaders

One GLSL fragment shader a day, generated with Claude Code. Each day ships as an interactive webpage — live controls, no install.

**Follow along:** [@gauravkuppa](https://x.com/gauravkuppa) · [#100DaysOfShaders](https://x.com/search?q=%23100DaysOfShaders)

---

## Browse the series

| Day | Title | Live |
|-----|-------|------|
| [001](day-001/) | Breathing Gradient Field | [open](https://gauravkuppa.github.io/shaders/day-001/) |

---

## How it works

Each day:
1. Claude Code generates `shader.frag` from a pre-written prompt
2. `uniforms.json` declares which parameters to expose as sliders
3. `template/viewer.js` wires the controls to the WebGL canvas automatically
4. Push to GitHub → GitHub Pages serves the interactive page

**Stack:** [glsl-canvas-js](https://github.com/actarian/glsl-canvas) for WebGL · [Tweakpane](https://tweakpane.github.io/docs/) for controls · zero build step · zero server

---

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080/day-001/
```

No npm, no bundler. Just a static file server.

---

## Add a new day

```bash
./new-day.sh 002
```

Creates `day-002/` with `index.html`, `shader.frag`, `uniforms.json`, `notes.md`. Fill in the shader and controls, then push.

---

## Controls format

Each day's `uniforms.json` declares what sliders to show:

```json
{
  "controls": [
    { "uniform": "u_speed", "label": "Speed",  "type": "float", "min": 0.1, "max": 3.0, "default": 1.0 },
    { "uniform": "u_color", "label": "Color",  "type": "color", "default": "#ff6b35" },
    { "uniform": "u_mode",  "label": "Mode",   "type": "int", "options": ["Radial", "Linear"], "default": 0 },
    { "uniform": "u_invert","label": "Invert", "type": "bool", "default": false }
  ]
}
```

Supported types: `float` · `int` · `bool` · `color` · `vec2` · `mouse`

The GLSL shader declares matching uniforms:

```glsl
uniform float u_speed;
uniform vec3  u_color;   // color type → vec3 (RGB normalized 0–1)
uniform int   u_mode;
uniform float u_invert;  // bool type → float 0.0/1.0 for driver compat
```

`u_time` (float) and `u_resolution` (vec2) are always available — no need to declare in `uniforms.json`.

---

## Repo structure

```
shaders/
  template/
    index.html      ← base page, copied to each day-NNN/
    viewer.js       ← shared: uniforms.json → Tweakpane → glsl-canvas-js
  day-001/
    index.html      ← copy of template (has per-day og:title/og:image)
    shader.frag     ← the GLSL fragment shader
    uniforms.json   ← control declarations
    notes.md        ← techniques, learnings, variations
    preview.png     ← screenshot for Twitter card
  new-day.sh        ← scaffold script
```

---

## Posting to X

### One-time setup
Verify your card tags render correctly before your first post:
1. Push day-001 to GitHub, wait ~60s for Pages to deploy
2. Check og tags at [opengraph.xyz](https://www.opengraph.xyz) — paste your GitHub Pages URL, confirm title, description, and image all resolve
3. Post a test tweet with the link and check how X renders it. Player card embeds are approved per-domain by X — if it falls back to a static image card, DM [@XDevelopers](https://x.com/XDevelopers) and request player card whitelisting for `gauravkuppa.github.io`

### Every day
```
1. Finish shader, verify it looks good at localhost:8080/day-NNN/
2. Capture preview
   - Screenshot canvas → save as day-NNN/preview.png  (shown in tweet before user clicks)
   - Cmd+Shift+5 → screen-record 15s of the shader    (attach as video to the tweet)
3. Update day-NNN/index.html
   - og:title    → "Day NNN — Your Title"
   - og:description → one-line description of the effect
4. git add day-NNN/ && git commit -m "day NNN: title" && git push
5. Wait ~60s for GitHub Pages to deploy
6. Tweet:
   - Attach the 15s screen recording
   - Body: what's interesting about this one (technique, effect, variation to try)
   - End with: gauravkuppa.github.io/shaders/day-NNN/ #100DaysOfShaders
   - Do NOT paste the URL as a quote — type it inline so Twitter renders the player card
```

**What viewers see:** the video autoplays in feed (hook). Clicking the link card opens the shader in an interactive iframe — controls work without leaving Twitter.
