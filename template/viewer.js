// viewer.js — shared across all day-NNN/ folders
// Loads shader.frag + uniforms.json, wires Tweakpane controls to glsl-canvas-js uniforms.

(async () => {
  const canvasEl = document.getElementById('glsl-canvas');
  const controlsEl = document.getElementById('controls');

  // ── 1. Fetch shader source + controls declaration in parallel ──────────────
  let shaderSrc, uniformsData;
  try {
    [shaderSrc, uniformsData] = await Promise.all([
      fetch('shader.frag').then(r => {
        if (!r.ok) throw new Error(`shader.frag not found (${r.status})`);
        return r.text();
      }),
      fetch('uniforms.json')
        .then(r => r.json())
        .catch(err => {
          console.warn('[viewer] uniforms.json missing or invalid — rendering with no controls:', err.message);
          return { controls: [] };
        })
    ]);
  } catch (err) {
    canvasEl.insertAdjacentHTML('afterend',
      `<p style="color:#f66;margin-top:12px;font-size:14px">⚠ ${err.message}</p>`);
    return;
  }

  // ── 2. Manual init — explicit GlslCanvas reference, no data-fragment-shader ─
  const glsl = new GlslCanvas(canvasEl);
  glsl.load(shaderSrc);

  // ── 3. Build default params object from controls spec ─────────────────────
  const controls = uniformsData.controls || [];
  const params = {};

  for (const ctrl of controls) {
    if (ctrl.type === 'mouse') continue; // handled by glsl-canvas natively
    if (ctrl.type === 'color') {
      params[ctrl.uniform] = ctrl.default ?? '#ffffff';
    } else if (ctrl.type === 'vec2') {
      params[ctrl.uniform] = {
        x: (ctrl.default ?? [0, 0])[0],
        y: (ctrl.default ?? [0, 0])[1]
      };
    } else if (ctrl.type === 'bool') {
      params[ctrl.uniform] = ctrl.default ?? false;
    } else {
      // float, int
      params[ctrl.uniform] = ctrl.default ?? 0;
    }
  }

  // ── 4. Set all defaults on the canvas once shader loads ───────────────────
  glsl.on('load', () => {
    const uniforms = {};
    for (const ctrl of controls) {
      if (ctrl.type === 'mouse') continue;
      if (ctrl.type === 'color') {
        uniforms[ctrl.uniform] = hexToVec3(params[ctrl.uniform]);
      } else if (ctrl.type === 'vec2') {
        const v = params[ctrl.uniform];
        uniforms[ctrl.uniform] = [v.x, v.y];
      } else if (ctrl.type === 'bool') {
        uniforms[ctrl.uniform] = params[ctrl.uniform] ? 1.0 : 0.0;
      } else {
        uniforms[ctrl.uniform] = params[ctrl.uniform];
      }
    }
    glsl.setUniforms(uniforms);
  });

  // ── 5. Wire Tweakpane controls ─────────────────────────────────────────────
  if (controls.length === 0) return;

  const pane = new Tweakpane.Pane({ container: controlsEl, title: 'Controls' });

  for (const ctrl of controls) {
    if (ctrl.type === 'mouse') continue;

    const name = ctrl.uniform;
    const label = ctrl.label ?? name;

    if (ctrl.type === 'float') {
      pane.addBinding(params, name, {
        label,
        min: ctrl.min ?? 0,
        max: ctrl.max ?? 1,
        step: ctrl.step ?? 0.01
      }).on('change', ({ value }) => glsl.setUniform(name, value));

    } else if (ctrl.type === 'int') {
      if (ctrl.options) {
        // Dropdown: map label → index
        const options = Object.fromEntries(ctrl.options.map((lbl, i) => [lbl, i]));
        pane.addBinding(params, name, { label, options })
          .on('change', ({ value }) => glsl.setUniform(name, value));
      } else {
        pane.addBinding(params, name, {
          label,
          min: ctrl.min ?? 0,
          max: ctrl.max ?? 10,
          step: 1
        }).on('change', ({ value }) => glsl.setUniform(name, value));
      }

    } else if (ctrl.type === 'bool') {
      pane.addBinding(params, name, { label })
        .on('change', ({ value }) => glsl.setUniform(name, value ? 1.0 : 0.0));

    } else if (ctrl.type === 'color') {
      pane.addBinding(params, name, { label })
        .on('change', ({ value }) => {
          const [r, g, b] = hexToVec3(value.toString !== undefined ? value.toString() : value);
          glsl.setUniform(name, r, g, b);
        });

    } else if (ctrl.type === 'vec2') {
      pane.addBinding(params, name, {
        label,
        x: { min: ctrl.x_min ?? -1, max: ctrl.x_max ?? 1 },
        y: { min: ctrl.y_min ?? -1, max: ctrl.y_max ?? 1 }
      }).on('change', ({ value }) => glsl.setUniform(name, value.x, value.y));
    }
  }
})();

// ── Helpers ──────────────────────────────────────────────────────────────────

function hexToVec3(hex) {
  // "#rrggbb" or "#rgb" → [r/255, g/255, b/255]
  const h = hex.replace('#', '');
  if (h.length === 3) {
    return [
      parseInt(h[0] + h[0], 16) / 255,
      parseInt(h[1] + h[1], 16) / 255,
      parseInt(h[2] + h[2], 16) / 255
    ];
  }
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255
  ];
}
