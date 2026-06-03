// Day 001 — Breathing Gradient Field
// Techniques: UV normalization, time animation, sine/cosine waves, color mixing

#ifdef GL_ES
precision mediump float;
#endif

uniform float u_time;
uniform vec2 u_resolution;

// Tweakable uniforms
uniform float u_speed;    // animation speed multiplier
uniform float u_scale;    // gradient scale / frequency
uniform vec3 u_color_a;   // first color stop
uniform vec3 u_color_b;   // second color stop
uniform vec3 u_color_c;   // third color stop

void main() {
    // Normalize UV to [-1, 1] range, correcting for aspect ratio
    vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

    float t = u_time * u_speed;

    // Breathing: sine wave on the distance from center, phase-shifted over time
    float dist = length(uv * u_scale);
    float breath = sin(dist * 3.0 - t * 1.5) * 0.5 + 0.5;

    // Secondary slow wave for color shifting
    float wave = sin(uv.x * u_scale * 1.2 + t * 0.7) * cos(uv.y * u_scale - t * 0.5) * 0.5 + 0.5;

    // Mix three color stops based on the two waves
    vec3 color = mix(u_color_a, u_color_b, breath);
    color = mix(color, u_color_c, wave * 0.4);

    // Subtle vignette at the edges
    float vignette = 1.0 - smoothstep(0.6, 1.4, dist);
    color *= vignette;

    gl_FragColor = vec4(color, 1.0);
}
