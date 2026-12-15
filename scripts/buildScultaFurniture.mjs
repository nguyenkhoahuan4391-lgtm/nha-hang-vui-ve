import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCULTA_GACHA_MODELS } from './scultaGachaModels.mjs';
import { SCULTA_FURNITURE_MODELS } from './scultaModels.mjs';

// ============================================================================
// XƯỞNG XUẤT SPRITE SVG ISOMETRIC 2:1 TỪ SCULTA-3D WASM (CPU, 18 MẪU × 4 GÓC)
// Chạy: node scripts/buildScultaFurniture.mjs
// ============================================================================

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '../public/assets/furniture');
const SPRITE_W = 196;
const SPRITE_H = 196;
const ANCHOR_X = 98;
const ANCHOR_Y = 128;
const HALF_W = 44;
const HALF_H = 22;
const Z_SCALE = 44;
const OUTLINE_COLOR = '#4A2E1B';

// Bộ màu giữ chỗ chuẩn ấm để mỗi file .svg xem độc lập đã đẹp và tint O(1) theo 126 món Shop
const MAT_SHADES = {
  p: { top: '#E2A269', left: '#C88247', right: '#A96630', alpha: 1 },
  s: { top: '#A96B3D', left: '#8B5027', right: '#6E3B19', alpha: 1 },
  a: { top: '#FBE06B', left: '#E5BE3B', right: '#C59B1F', alpha: 1 },
  c: { top: '#FFFDF7', left: '#F7EFE0', right: '#E8DAC2', alpha: 1 },
  i: { top: '#57534E', left: '#44403C', right: '#292524', alpha: 1 },
  f: { top: '#FEF08A', left: '#FB923C', right: '#EA580C', alpha: 1 },
  w: { top: '#8B5A3C', left: '#6D4226', right: '#512E18', alpha: 1 },
  m: { top: '#FDE047', left: '#F59E0B', right: '#B45309', alpha: 1 },
  r: { top: '#F87171', left: '#DC2626', right: '#991B1B', alpha: 1 },
  g: { top: '#E0F2FE', left: '#BAE6FD', right: '#7DD3FC', alpha: 0.42 },
};

function parseObjParts(objText) {
  const verts = [];
  const parts = [];
  let curPart = null;

  for (const rawLine of objText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('o ') || line.startsWith('g ')) {
      const name = line.slice(2).trim();
      curPart = { name, faces: [] };
      parts.push(curPart);
    } else if (line.startsWith('v ')) {
      const [, xs, ys, zs] = line.split(/\s+/);
      verts.push([parseFloat(xs), parseFloat(ys), parseFloat(zs)]);
    } else if (line.startsWith('f ')) {
      if (!curPart) {
        curPart = { name: 'l1_p_default', faces: [] };
        parts.push(curPart);
      }
      const idxs = line
        .slice(2)
        .trim()
        .split(/\s+/)
        .map((tok) => parseInt(tok.split('/')[0], 10) - 1);
      if (idxs.length >= 3) curPart.faces.push(idxs);
    }
  }
  return { verts, parts };
}

function rotatePointZ(v, rotStep) {
  const [x, y, z] = v;
  if (rotStep === 1) return [-y, x, z];
  if (rotStep === 2) return [-x, -y, z];
  if (rotStep === 3) return [y, -x, z];
  return [x, y, z];
}

function computePolygonNormal(pts) {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function parsePartMeta(name) {
  const m = /^l(\d+)_([a-z])_/.exec(name);
  if (!m) return { layer: 1, mat: 'p' };
  return { layer: parseInt(m[1], 10), mat: MAT_SHADES[m[2]] ? m[2] : 'p' };
}

function shadeForNormal(matCode, n) {
  const pal = MAT_SHADES[matCode] ?? MAT_SHADES.p;
  if (n[2] > 0.55) return { fill: pal.top, alpha: pal.alpha };
  if (n[0] >= n[1]) return { fill: pal.right, alpha: pal.alpha };
  return { fill: pal.left, alpha: pal.alpha };
}

function fmt(n) {
  return Number(n.toFixed(1));
}

function projectToIsoSvg(verts, parts, spanX, spanY, rotStep) {
  const effSpanX = rotStep % 2 === 1 ? spanY : spanX;
  const effSpanY = rotStep % 2 === 1 ? spanX : spanY;
  const cx = ANCHOR_X + (effSpanX - effSpanY) * (HALF_W * 0.5);
  const cy = ANCHOR_Y + (effSpanX + effSpanY) * (HALF_H * 0.5);

  const rotVerts = verts.map((v) => rotatePointZ(v, rotStep));
  const project = ([x, y, z]) => [cx + (x - y) * HALF_W, cy + (x + y) * HALF_H - z * Z_SCALE];

  const renderParts = [];

  for (const part of parts) {
    const { layer, mat } = parsePartMeta(part.name);
    const isGlass = mat === 'g';
    const edgeMap = new Map();
    const faceInfos = [];

    let partSumDepth = 0;
    let partVertCount = 0;

    for (const idxs of part.faces) {
      const pts3 = idxs.map((idx) => rotVerts[idx]);
      const normal = computePolygonNormal(pts3);
      const viewDot = normal[0] + normal[1] + normal[2];
      const front = viewDot > 0.001;

      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;
      for (const p of pts3) {
        sumX += p[0];
        sumY += p[1];
        sumZ += p[2];
        partSumDepth += p[0] + p[1] + p[2] * 0.35;
        partVertCount++;
      }
      const inv = 1 / pts3.length;
      const depth = (sumX + sumY + sumZ * 0.38) * inv;

      const info = { idxs, pts3, normal, front, depth, mat };
      faceInfos.push(info);

      for (let i = 0; i < idxs.length; i++) {
        const a = idxs[i];
        const b = idxs[(i + 1) % idxs.length];
        const key = a < b ? `${a}_${b}` : `${b}_${a}`;
        if (!edgeMap.has(key)) edgeMap.set(key, { a, b, faces: [] });
        edgeMap.get(key).faces.push(info);
      }
    }

    const visibleFaces = faceInfos
      .filter((f) => f.front || isGlass)
      .sort((a, b) => a.depth - b.depth);

    const creaseEdges = [];
    for (const edge of edgeMap.values()) {
      const [f1, f2] = edge.faces;
      if (!f1) continue;
      const isSilhouette = f2 ? f1.front !== f2.front : f1.front;
      const dotN = f2
        ? f1.normal[0] * f2.normal[0] + f1.normal[1] * f2.normal[1] + f1.normal[2] * f2.normal[2]
        : -1;
      const isSharpCrease = f2 && f1.front && f2.front && dotN < 0.78;
      if (isSilhouette || isSharpCrease) {
        const pA = project(rotVerts[edge.a]);
        const pB = project(rotVerts[edge.b]);
        if (Math.hypot(pA[0] - pB[0], pA[1] - pB[1]) > 0.8) {
          creaseEdges.push({ pA, pB, bold: isSilhouette });
        }
      }
    }

    renderParts.push({
      name: part.name,
      layer,
      isGlass,
      partDepth: partVertCount > 0 ? partSumDepth / partVertCount : 0,
      visibleFaces,
      creaseEdges,
    });
  }

  renderParts.sort((a, b) => a.layer - b.layer || a.partDepth - b.partDepth);

  const shadowRx = Math.round(24 * Math.max(effSpanX, effSpanY));
  const shadowRy = Math.round(12 * Math.max(effSpanX, effSpanY));
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SPRITE_W} ${SPRITE_H}" width="${SPRITE_W}" height="${SPRITE_H}">`,
    `<ellipse cx="${fmt(cx)}" cy="${fmt(cy + 3)}" rx="${shadowRx}" ry="${shadowRy}" fill="rgba(74,46,27,0.20)"/>`,
  ];

  for (const rp of renderParts) {
    lines.push(`<g data-part="${rp.name}">`);
    for (const f of rp.visibleFaces) {
      const { fill, alpha } = shadeForNormal(f.mat, f.normal);
      const effAlpha = rp.isGlass && !f.front ? 0.16 : alpha;
      const ptsStr = f.pts3
        .map((p) => {
          const [sx, sy] = project(p);
          return `${fmt(sx)},${fmt(sy)}`;
        })
        .join(' ');
      const opAttr = effAlpha < 0.99 ? ` fill-opacity="${effAlpha}"` : '';
      lines.push(`<polygon points="${ptsStr}" fill="${fill}"${opAttr}/>`);
    }

    // Vệt phản chiếu chéo sáng nhẹ trên mặt tủ kính Vitrine
    if (rp.isGlass) {
      lines.push(
        `<line x1="${fmt(cx - 12)}" y1="${fmt(cy - 24)}" x2="${fmt(cx - 6)}" y2="${fmt(cy - 33)}" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round"/>`,
        `<line x1="${fmt(cx + 7)}" y1="${fmt(cy - 23)}" x2="${fmt(cx + 13)}" y2="${fmt(cy - 32)}" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round"/>`
      );
    }

    const boldSegs = [];
    const thinSegs = [];
    for (const e of rp.creaseEdges) {
      const seg = `M${fmt(e.pA[0])} ${fmt(e.pA[1])}L${fmt(e.pB[0])} ${fmt(e.pB[1])}`;
      if (e.bold) boldSegs.push(seg);
      else thinSegs.push(seg);
    }
    const stroke = rp.isGlass ? '#7C5134' : OUTLINE_COLOR;
    if (thinSegs.length > 0) {
      lines.push(
        `<path d="${thinSegs.join('')}" fill="none" stroke="${stroke}" stroke-width="${rp.isGlass ? 1.05 : 1.15}" stroke-linecap="round"/>`
      );
    }
    if (boldSegs.length > 0) {
      lines.push(
        `<path d="${boldSegs.join('')}" fill="none" stroke="${stroke}" stroke-width="${rp.isGlass ? 1.25 : 1.85}" stroke-linecap="round"/>`
      );
    }
    lines.push('</g>');
  }

  lines.push('</svg>');
  return lines.join('\n');
}

async function loadScultaEngine() {
  const candidates = [
    'sculta-3d',
    'file:///D:/.npm-global/node_modules/sculta-3d/lib/index.mjs',
  ];
  for (const spec of candidates) {
    try {
      const mod = await import(spec);
      return await mod.loadSculta();
    } catch {
      // Thử nguồn tiếp theo
    }
  }
  throw new Error('Không tìm thấy gói sculta-3d (hãy cài npm i -g sculta-3d trên ổ D:)');
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const engine = await loadScultaEngine();
  let totalFiles = 0;
  let totalBytes = 0;

  const allModels = [...SCULTA_FURNITURE_MODELS, ...SCULTA_GACHA_MODELS];
  for (const model of allModels) {
    const sess = engine.createSession();
    const obs = sess.eval(model.code, { strict: true });
    if (!obs.ok) {
      throw new Error(`[SCULTA EVAL FAILED] ${model.variant}: ${obs.text}`);
    }

    for (const [partName, inv] of Object.entries(obs.parts)) {
      if (!inv.watertight || inv.non_manifold_edges > 0) {
        throw new Error(
          `[SCULTA MANIFOLD FAILED] ${model.variant}.${partName}: WT=${inv.watertight}, NM=${inv.non_manifold_edges}`
        );
      }
    }

    const lint = sess.lint();
    const hardWarns = lint.findings.filter((f) => f.severity === 'warn');
    if (hardWarns.length > 0) {
      console.warn(
        `[SCULTA LINT INFO] ${model.variant}: ${hardWarns.map((w) => `${w.code}(${w.part})`).join(', ')}`
      );
    }

    const objBytes = sess.exportSceneBytes('obj');
    const objText = new TextDecoder().decode(objBytes);
    const { verts, parts } = parseObjParts(objText);
    sess.free();

    for (let rot = 0; rot < 4; rot++) {
      const svg = projectToIsoSvg(verts, parts, model.spanX, model.spanY, rot);
      const outPath = resolve(OUT_DIR, `${model.variant}_r${rot}.svg`);
      writeFileSync(outPath, svg, 'utf8');
      totalFiles++;
      totalBytes += Buffer.byteLength(svg, 'utf8');
    }
  }

  console.log(
    `[SCULTA-3D BUILD PASS] Đã kiểm tra watertight & xuất ${totalFiles} file Isometric SVG (${(totalBytes / 1024).toFixed(1)} KB) tại public/assets/furniture/`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
