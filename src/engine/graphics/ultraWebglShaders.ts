// ============================================================================
// GLSL ES 3.00 SHADERS CHO ULTRA WEBGL2 COMPOSITOR V3.1.3
// 1. Selective Bright Extract | 2. 9-tap Separable Gaussian Blur
// 3. Final Pass: GPU CAS 5-tap + Bloom + Volumetric Sunbeams + Wet Rain Sheen
// ============================================================================

export const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}`;

export const BRIGHT_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uSrc;
out vec4 fragColor;
void main() {
  vec3 col = texture(uSrc, vUv).rgb;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float maxC = max(col.r, max(col.g, col.b));
  float minC = min(col.r, min(col.g, col.b));
  float sat = maxC - minC;
  float brightMask = smoothstep(0.91, 0.995, luma) * (0.26 + 0.74 * smoothstep(0.05, 0.26, sat));
  float emissiveStar = smoothstep(0.62, 0.88, maxC) * smoothstep(0.28, 0.65, sat) * 0.92;
  float weight = clamp(max(brightMask, emissiveStar), 0.0, 1.0);
  fragColor = vec4(col * weight, 1.0);
}`;

export const BLUR_FS = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
out vec4 fragColor;
void main() {
  vec3 acc = texture(uTex, vUv).rgb * 0.227027;
  acc += texture(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
  acc += texture(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
  acc += texture(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
  acc += texture(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
  fragColor = vec4(acc, 1.0);
}`;

export const FINAL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSrc;
uniform sampler2D uBloom;
uniform vec2 uTexelSize;
uniform float uTime;
uniform float uSunWarmth;
uniform float uRainIntensity;
out vec4 fragColor;

vec3 applyCasSharpen(vec2 uv, vec2 px) {
  vec3 c = texture(uSrc, uv).rgb;
  vec3 n = texture(uSrc, uv + vec2(0.0, px.y)).rgb;
  vec3 s = texture(uSrc, uv - vec2(0.0, px.y)).rgb;
  vec3 e = texture(uSrc, uv + vec2(px.x, 0.0)).rgb;
  vec3 w = texture(uSrc, uv - vec2(px.x, 0.0)).rgb;

  vec3 mn = min(c, min(min(n, s), min(e, w)));
  vec3 mx = max(c, max(max(n, s), max(e, w)));
  vec3 amp = sqrt(clamp(min(mn, 2.0 - mx) / max(mx, vec3(0.001)), 0.0, 1.0));
  vec3 wgt = amp * (-0.115);
  vec3 sharpened = (c + (n + s + e + w) * wgt) / (1.0 + 4.0 * wgt);
  return clamp(sharpened, mn * 0.96, mx * 1.04);
}

void main() {
  vec3 baseCol = applyCasSharpen(vUv, uTexelSize);
  vec3 bloom = texture(uBloom, vUv).rgb;
  vec3 col = baseCol + bloom * 0.38;

  if (uSunWarmth > 0.01) {
    float diag = vUv.x * 0.78 + (1.0 - vUv.y) * 0.56;
    float shaftA = pow(max(0.0, sin(diag * 11.5 - uTime * 0.22) * 0.5 + 0.5), 3.2);
    float shaftB = pow(max(0.0, sin(diag * 21.0 + 1.4 - uTime * 0.14) * 0.5 + 0.5), 4.0);
    float falloff = smoothstep(1.15, 0.08, (1.0 - vUv.y) * 0.78 + vUv.x * 0.42);
    float sunGlow = (shaftA * 0.62 + shaftB * 0.38) * falloff * uSunWarmth;
    col += vec3(1.0, 0.94, 0.78) * sunGlow * 0.072;
    col = mix(col, col * vec3(1.018, 1.008, 0.985), uSunWarmth * 0.42);
  }

  if (uRainIntensity > 0.02) {
    float groundBand = smoothstep(0.58, 0.04, vUv.y);
    float ripple = sin(vUv.x * 46.0 + uTime * 2.4) * sin(vUv.y * 34.0 - uTime * 3.1);
    float luma = dot(baseCol, vec3(0.299, 0.587, 0.114));
    float wetSpec = smoothstep(0.45, 0.88, luma) * (0.55 + 0.45 * ripple) * groundBand * uRainIntensity;
    col += vec3(0.74, 0.88, 1.0) * wetSpec * 0.085;
  }

  col = col / (1.0 + max(vec3(0.0), col - vec3(0.92)) * 0.28);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
