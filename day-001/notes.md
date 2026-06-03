# Day 001 — Breathing Gradient Field

## Techniques
- UV normalization to [-1,1] with aspect ratio correction
- `sin(dist - t)` pattern for radial breathing motion
- Three-color mix via two independent sine waves
- Smoothstep vignette at the edges

## What I learned
- glsl-canvas-js uses `u_time` (seconds) and `u_resolution` (vec2) as built-in uniforms
- Color uniforms need to be `vec3` — pass RGB normalized 0–1 from Tweakpane's hex picker
- `length(uv)` gives distance from center; multiplying by a scale uniform lets you zoom in/out the pattern

## Variations
- Replace radial `length(uv)` with `uv.y` for horizontal breathing stripes
- Add a fourth color stop tied to mouse position
- Try `sin(dist * 5.0 - t)` for tighter, faster rings
