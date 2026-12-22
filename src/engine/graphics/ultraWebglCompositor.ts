import { BLUR_FS, BRIGHT_FS, FINAL_FS, FULLSCREEN_VS } from './ultraWebglShaders';

// ============================================================================
// ULTRA WEBGL2 GPU POST-PROCESSING COMPOSITOR V3.1.3 (60 FPS — GTX 1650 & FLAGSHIP)
// Nhận khung hình Canvas 2D gốc (Full HD / Retina DPR <= 3.0) làm Texture GPU:
// Multi-Pass Selective Bloom + CAS 5-tap + Volumetric Sunbeams + Wet Rain Sheen
// ============================================================================

interface FboTarget {
  fbo: WebGLFramebuffer;
  tex: WebGLTexture;
  w: number;
  h: number;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createLinearTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function createFboTarget(gl: WebGL2RenderingContext, w: number, h: number): FboTarget | null {
  const tex = createLinearTexture(gl);
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) {
    if (tex) gl.deleteTexture(tex);
    if (fbo) gl.deleteFramebuffer(fbo);
    return null;
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (!ok) {
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fbo);
    return null;
  }
  return { fbo, tex, w, h };
}

export class UltraWebglCompositor {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly vao: WebGLVertexArrayObject;
  private readonly srcTex: WebGLTexture;
  private readonly brightProg: WebGLProgram;
  private readonly blurProg: WebGLProgram;
  private readonly finalProg: WebGLProgram;
  private readonly uBrightSrc: WebGLUniformLocation | null;
  private readonly uBlurTex: WebGLUniformLocation | null;
  private readonly uBlurDir: WebGLUniformLocation | null;
  private readonly uFinalSrc: WebGLUniformLocation | null;
  private readonly uFinalBloom: WebGLUniformLocation | null;
  private readonly uFinalTexel: WebGLUniformLocation | null;
  private readonly uFinalTime: WebGLUniformLocation | null;
  private readonly uFinalSun: WebGLUniformLocation | null;
  private readonly uFinalRain: WebGLUniformLocation | null;
  private brightFbo: FboTarget | null = null;
  private blurAFbo: FboTarget | null = null;
  private blurBFbo: FboTarget | null = null;
  private srcW = 0;
  private srcH = 0;
  private lost = false;
  private readonly onContextLostHandler: (e: Event) => void;

  private constructor(
    canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    vao: WebGLVertexArrayObject,
    srcTex: WebGLTexture,
    brightProg: WebGLProgram,
    blurProg: WebGLProgram,
    finalProg: WebGLProgram,
    onContextLost: () => void
  ) {
    this.canvas = canvas;
    this.gl = gl;
    this.vao = vao;
    this.srcTex = srcTex;
    this.brightProg = brightProg;
    this.blurProg = blurProg;
    this.finalProg = finalProg;

    this.uBrightSrc = gl.getUniformLocation(brightProg, 'uSrc');
    this.uBlurTex = gl.getUniformLocation(blurProg, 'uTex');
    this.uBlurDir = gl.getUniformLocation(blurProg, 'uDir');
    this.uFinalSrc = gl.getUniformLocation(finalProg, 'uSrc');
    this.uFinalBloom = gl.getUniformLocation(finalProg, 'uBloom');
    this.uFinalTexel = gl.getUniformLocation(finalProg, 'uTexelSize');
    this.uFinalTime = gl.getUniformLocation(finalProg, 'uTime');
    this.uFinalSun = gl.getUniformLocation(finalProg, 'uSunWarmth');
    this.uFinalRain = gl.getUniformLocation(finalProg, 'uRainIntensity');

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);

    this.onContextLostHandler = (e: Event) => {
      e.preventDefault();
      this.lost = true;
      onContextLost();
    };
    canvas.addEventListener('webglcontextlost', this.onContextLostHandler, false);
  }

  public static create(canvas: HTMLCanvasElement, onContextLost: () => void): UltraWebglCompositor | null {
    try {
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl || gl.isContextLost()) return null;
      const vao = gl.createVertexArray();
      const srcTex = createLinearTexture(gl);
      const brightProg = createProgram(gl, FULLSCREEN_VS, BRIGHT_FS);
      const blurProg = createProgram(gl, FULLSCREEN_VS, BLUR_FS);
      const finalProg = createProgram(gl, FULLSCREEN_VS, FINAL_FS);
      if (!vao || !srcTex || !brightProg || !blurProg || !finalProg) {
        if (vao) gl.deleteVertexArray(vao);
        if (srcTex) gl.deleteTexture(srcTex);
        if (brightProg) gl.deleteProgram(brightProg);
        if (blurProg) gl.deleteProgram(blurProg);
        if (finalProg) gl.deleteProgram(finalProg);
        return null;
      }
      return new UltraWebglCompositor(canvas, gl, vao, srcTex, brightProg, blurProg, finalProg, onContextLost);
    } catch {
      return null;
    }
  }

  public isLost(): boolean {
    return this.lost || this.gl.isContextLost();
  }

  private ensureTargets(w: number, h: number): boolean {
    if (this.srcW === w && this.srcH === h && this.brightFbo && this.blurAFbo && this.blurBFbo) {
      return true;
    }
    this.releaseFbos();
    const bw = Math.max(64, w >> 1);
    const bh = Math.max(64, h >> 1);
    const qw = Math.max(32, w >> 2);
    const qh = Math.max(32, h >> 2);
    this.brightFbo = createFboTarget(this.gl, bw, bh);
    this.blurAFbo = createFboTarget(this.gl, qw, qh);
    this.blurBFbo = createFboTarget(this.gl, qw, qh);
    if (!this.brightFbo || !this.blurAFbo || !this.blurBFbo) {
      this.releaseFbos();
      return false;
    }
    this.srcW = w;
    this.srcH = h;
    return true;
  }

  public render(
    sourceCanvas: HTMLCanvasElement,
    timeSec: number,
    sunWarmth: number,
    rainIntensity: number
  ): boolean {
    if (this.isLost()) return false;
    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    if (w < 8 || h < 8) return false;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    if (!this.ensureTargets(w, h) || !this.brightFbo || !this.blurAFbo || !this.blurBFbo) {
      return false;
    }

    const gl = this.gl;
    gl.bindVertexArray(this.vao);

    // Dùng texImage2D trực tiếp trên HTMLCanvasElement để kích hoạt GPU-to-GPU mailbox zero-copy của Chromium ANGLE!
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

    // Pass 1: Bright Extract (1/2 res)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.brightFbo.fbo);
    gl.viewport(0, 0, this.brightFbo.w, this.brightFbo.h);
    gl.useProgram(this.brightProg);
    gl.uniform1i(this.uBrightSrc, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 2: Horizontal Gaussian 9-tap (1/4 res)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurAFbo.fbo);
    gl.viewport(0, 0, this.blurAFbo.w, this.blurAFbo.h);
    gl.useProgram(this.blurProg);
    gl.bindTexture(gl.TEXTURE_2D, this.brightFbo.tex);
    gl.uniform1i(this.uBlurTex, 0);
    gl.uniform2f(this.uBlurDir, 1.35 / this.blurAFbo.w, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: Vertical Gaussian 9-tap (1/4 res)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.blurBFbo.fbo);
    gl.viewport(0, 0, this.blurBFbo.w, this.blurBFbo.h);
    gl.bindTexture(gl.TEXTURE_2D, this.blurAFbo.tex);
    gl.uniform2f(this.uBlurDir, 0, 1.35 / this.blurBFbo.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 4: Final Composite (CAS + Bloom + Volumetric Sunbeams + Wet Rain Sheen)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.finalProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.uniform1i(this.uFinalSrc, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.blurBFbo.tex);
    gl.uniform1i(this.uFinalBloom, 1);
    gl.uniform2f(this.uFinalTexel, 1 / w, 1 / h);
    gl.uniform1f(this.uFinalTime, timeSec);
    gl.uniform1f(this.uFinalSun, sunWarmth);
    gl.uniform1f(this.uFinalRain, rainIntensity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    return true;
  }

  private releaseFbos(): void {
    for (const t of [this.brightFbo, this.blurAFbo, this.blurBFbo]) {
      if (!t) continue;
      this.gl.deleteFramebuffer(t.fbo);
      this.gl.deleteTexture(t.tex);
    }
    this.brightFbo = null;
    this.blurAFbo = null;
    this.blurBFbo = null;
  }

  public dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostHandler, false);
    this.releaseFbos();
    this.gl.deleteTexture(this.srcTex);
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteProgram(this.brightProg);
    this.gl.deleteProgram(this.blurProg);
    this.gl.deleteProgram(this.finalProg);
  }
}
