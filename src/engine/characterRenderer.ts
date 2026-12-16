import type { SceneAgent, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import {
  drawAgentEmoteOverlay,
  drawExpressiveChibiFace,
  type FaceExpressionKey,
  resolveAgentExpressionKey,
} from './characterEmotes';
import { drawAgentHeadgear } from './characterHeadgear';
import { drawMoodBubble, drawRoleOutfit } from './characterPropsAndBubbles';
import {
  type CachedCanvas,
  createOffscreenOrCanvas,
  drawCachedChibiHeadBase,
  drawCachedOwnerNameplate,
  drawRadialSprite,
  getCharacterShadowSprite,
  getRarityAuraSprite,
} from './fxSpriteCache';
import { tileCenterToWorld } from './isoMath';
import {
  drawStaffHandheldProp,
  drawStaffMicroHud,
  drawSubtleStaffFootRing,
} from './staffIdentityRenderer';

// ============================================================================
// RENDER NHÂN VẬT CHIBI 2.5D V2.2.3: 8 BIỂU CẢM, EMOTE NHẸ & NHẬN DIỆN NV 3 LỚP
// Toàn bộ sprite phần thân/đầu & vòng chân/badge cache bằng OffscreenCanvas 2x
// ============================================================================

const CHAR_SPRITE_W = 72;
const CHAR_SPRITE_H = 88;
const CHAR_ANCHOR_X = 36;
const CHAR_ANCHOR_BODY_Y = 66;
const CHAR_SPRITE_SCALE = 2;
const MAX_CHAR_SPRITE_CACHE = 260;
const charSpriteCache = new Map<string, CachedCanvas>();

function getOrBakeCharacterUpperSprite(
  agent: SceneAgent,
  showRearBackOnly: boolean,
  isSideSeated: boolean,
  dirSign: number,
  seasonId: SeasonId | null,
  expr: FaceExpressionKey
): CachedCanvas {
  const moodKey = showRearBackOnly ? 'rear' : expr;
  const a = agent.appearance;
  const key = `${agent.kind}|${agent.exclusiveSkillId ?? ''}|${agent.gachaRarity ?? ''}|${agent.isNobleCustomer ? 1 : 0}|${a.skinColor}|${a.hairColor}|${a.hairStyle}|${a.outfitColor}|${showRearBackOnly ? 1 : 0}|${isSideSeated ? 1 : 0}|${dirSign}|${moodKey}|${seasonId ?? ''}`;
  const hit = charSpriteCache.get(key);
  if (hit) return hit;

  const canvas = createOffscreenOrCanvas(
    CHAR_SPRITE_W * CHAR_SPRITE_SCALE,
    CHAR_SPRITE_H * CHAR_SPRITE_SCALE
  );
  const sCtx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (sCtx) {
    sCtx.scale(CHAR_SPRITE_SCALE, CHAR_SPRITE_SCALE);
    const bx = CHAR_ANCHOR_X;
    const by = CHAR_ANCHOR_BODY_Y;
    drawRoleOutfit(sCtx, bx, by, agent, showRearBackOnly, dirSign, seasonId);
    const hy = by - 20;
    drawCachedChibiHeadBase(sCtx, bx, hy, a.skinColor);
    if (showRearBackOnly || isSideSeated) {
      sCtx.fillStyle = a.skinColor;
      sCtx.beginPath();
      sCtx.ellipse(bx + dirSign * 12.2, hy + 2, 2.8, 3.6, 0, 0, Math.PI * 2);
      sCtx.fill();
      strokeHandDrawn(sCtx, 1.4, ART_PALETTE.outlineDark);
    }
    drawChibiHairAndHat(sCtx, bx, hy, agent, showRearBackOnly, isSideSeated, dirSign, seasonId);
    if (!showRearBackOnly) {
      const faceOffsetX = isSideSeated ? dirSign * 3.8 : dirSign * 2.2;
      drawExpressiveChibiFace(sCtx, bx + faceOffsetX, hy + 2, expr);
    }
  }
  if (charSpriteCache.size >= MAX_CHAR_SPRITE_CACHE) {
    const oldest = charSpriteCache.keys().next().value;
    if (oldest) charSpriteCache.delete(oldest);
  }
  charSpriteCache.set(key, canvas);
  return canvas;
}

export function renderSceneAgent(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  timeSec: number,
  offsetGx = 0,
  offsetGy = 0,
  seasonId: SeasonId | null = null,
  nowMs: number = Date.now(),
  camZoom = 1
): void {
  const world = tileCenterToWorld(agent.gx + offsetGx, agent.gy + offsetGy);
  const isWalking = agent.state === 'walking' || agent.state === 'leaving';
  const isSitting = agent.state === 'sitting' || agent.state === 'eating';
  const bobY = isWalking
    ? Math.abs(Math.sin(agent.animPhase * 9)) * 4.2
    : Math.sin(timeSec * 2.6 + agent.gx) * 0.9;
  const sitOffset = isSitting ? 5 : 0;

  const baseX = world.wx;
  const baseY = world.wy + sitOffset;

  ctx.save();

  // Lớp 2 nhận diện NV: Vòng chân Isometric bán trong suốt dịu (chỉ Chủ quán & Nhân viên)
  drawSubtleStaffFootRing(ctx, agent, baseX, world.wy + 4);

  if (agent.kind === 'owner') {
    drawRadialSprite(ctx, getRarityAuraSprite('owner'), baseX, world.wy + 4, 19, 9.5);
  }

  if (agent.gachaRarity || agent.isNobleCustomer) {
    const auraKey =
      agent.gachaRarity === 'gold'
        ? 'gold'
        : agent.gachaRarity === 'red'
          ? 'red'
          : agent.gachaRarity === 'purple'
            ? 'purple'
            : 'blue';
    const dotCol =
      auraKey === 'gold'
        ? '#FACC15'
        : auraKey === 'red'
          ? '#EF4444'
          : auraKey === 'purple'
            ? '#A855F7'
            : '#38BDF8';
    drawRadialSprite(ctx, getRarityAuraSprite(auraKey), baseX, world.wy + 4, 21, 10.5);

    ctx.fillStyle = dotCol;
    for (let k = 0; k < 2; k++) {
      const ang = timeSec * 2.4 + k * Math.PI;
      ctx.beginPath();
      ctx.arc(baseX + Math.cos(ang) * 16, world.wy - 22 + Math.sin(ang * 1.5) * 9, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const shR = isSitting ? 12.5 : 15.5;
  drawRadialSprite(ctx, getCharacterShadowSprite(), baseX, world.wy + 4, shR, shR * 0.48);

  const facingRight = agent.facing === 0 || agent.facing === 3;
  const isRearAngle = agent.facing === 2 || agent.facing === 3;
  const showRearBackOnly = isRearAngle && !isSitting;
  const isSideSeated = isRearAngle && isSitting;
  const dirSign = facingRight ? 1 : -1;

  const stride = isWalking ? Math.sin(agent.animPhase * 9) * 4.5 : 0;
  ctx.fillStyle = '#4A2E1B';
  ctx.beginPath();
  ctx.ellipse(baseX - 4.5 + stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(baseX + 4.5 - stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyY = baseY - 14 - bobY;
  const headY = bodyY - 20;
  const walkTilt = isWalking ? Math.sin(agent.animPhase * 9) * 0.045 : 0;
  const expr = resolveAgentExpressionKey(agent, nowMs);
  const charSprite = getOrBakeCharacterUpperSprite(
    agent,
    showRearBackOnly,
    isSideSeated,
    dirSign,
    seasonId,
    expr
  );

  if (walkTilt !== 0) {
    ctx.save();
    ctx.translate(baseX, bodyY + 8);
    ctx.rotate(walkTilt);
    ctx.translate(-baseX, -(bodyY + 8));
  }
  ctx.drawImage(
    charSprite,
    baseX - CHAR_ANCHOR_X,
    bodyY - CHAR_ANCHOR_BODY_Y,
    CHAR_SPRITE_W,
    CHAR_SPRITE_H
  );
  // Lớp 1 nhận diện NV: đạo cụ cầm tay cố định theo vai trò
  drawStaffHandheldProp(ctx, agent, baseX, bodyY, dirSign, showRearBackOnly, isWalking, timeSec);
  if (walkTilt !== 0) ctx.restore();

  if (agent.kind === 'owner') {
    drawCachedOwnerNameplate(ctx, baseX, headY - 29, agent.name);
  }

  // Bong bóng chờ 30s / Emote pop-up nhẹ -> nhường nhau gọn gàng
  const drewOverlay = drawAgentEmoteOverlay(ctx, agent, baseX, headY, nowMs);
  if (!drewOverlay && agent.bubble) {
    const bubbleY = agent.kind === 'owner' ? headY - 49 : headY - 33;
    drawMoodBubble(ctx, baseX, bubbleY, agent.bubble, timeSec);
  }

  // Lớp 3 nhận diện NV: Micro role badge + thanh thể lực < 40%
  drawStaffMicroHud(
    ctx,
    agent,
    baseX,
    world.wy + 4,
    headY,
    drewOverlay || Boolean(agent.bubble),
    camZoom
  );

  ctx.restore();
}

const hairToneCache = new Map<string, string>();
function getWarmHairFill(hair: string): string {
  const hit = hairToneCache.get(hair);
  if (hit) return hit;
  const col = shadeHex(hair, 8);
  hairToneCache.set(hair, col);
  return col;
}

function drawChibiHairAndHat(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  agent: SceneAgent,
  showRearBackOnly: boolean,
  isSideSeated: boolean,
  dirSign: number,
  seasonId: SeasonId | null
): void {
  const hair = agent.appearance.hairColor;
  const style = agent.appearance.hairStyle;
  const hairGrad = getWarmHairFill(hair);

  if (showRearBackOnly) {
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 1.2, hy - 2.2, 13.6, Math.PI * 0.72, Math.PI * 2.28);
    ctx.quadraticCurveTo(hx, hy + 10.5, hx - dirSign * 12, hy + 5.5);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 3.5, hy - 9.5, 5.8, 2.2, -0.25, 0.36);
  } else {
    if (style === 'bob') {
      ctx.fillStyle = hairGrad;
      ctx.beginPath();
      if (!isSideSeated) {
        ctx.ellipse(hx - 12.2, hy + 2, 3.4, 7.5, 0.12, 0, Math.PI * 2);
        ctx.ellipse(hx + 12.2, hy + 2, 3.4, 7.5, -0.12, 0, Math.PI * 2);
      } else {
        ctx.ellipse(hx - dirSign * 11.5, hy + 2.2, 4.2, 8, dirSign * 0.12, 0, Math.PI * 2);
      }
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    }

    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx, hy - 2.5, 14, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(hx + dirSign * 4, hy - 5.5, hx - 13.2, hy - 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 4.2, hy - 10.2, 5.8, 2.1, -0.28, 0.48);
    drawGlossHighlight(ctx, hx + 4.5, hy - 9.2, 2.4, 1.2, 0.3, 0.34);

    if (style === 'spiky') {
      ctx.fillStyle = hairGrad;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 13);
      ctx.lineTo(hx - 4, hy - 20);
      ctx.lineTo(hx, hy - 14);
      ctx.lineTo(hx + 5, hy - 20);
      ctx.lineTo(hx + 9, hy - 13);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    }
  }

  if (style === 'bun') {
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 3, hy - 15.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  } else if (style === 'ponytail') {
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.ellipse(hx - dirSign * 12.5, hy - 3.5, 4.6, 8, dirSign * 0.42, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }

  drawAgentHeadgear(ctx, hx, hy, agent, dirSign, seasonId);
}
