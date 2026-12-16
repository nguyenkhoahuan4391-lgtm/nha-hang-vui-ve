import type { AgentMoodBubble, SceneAgent, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';

// ============================================================================
// ĐỒNG PHỤC 4 VAI TRÒ + 7 MÙA LỄ HỘI (CHỦ QUÁN KHÁC HẲN NHÂN VIÊN) + GACHA AURA
// ============================================================================

const SEASON_STAFF_OUTFIT: Readonly<Record<SeasonId, { body: string; trim: string }>> = {
  christmas: { body: '#15803D', trim: '#EF4444' },
  new_year: { body: '#1D4ED8', trim: '#FACC15' },
  tet: { body: '#DC2626', trim: '#FDE047' },
  valentine: { body: '#EC4899', trim: '#FFF1F2' },
  reunification: { body: '#DC2626', trim: '#FACC15' },
  mid_autumn: { body: '#D97706', trim: '#FEF08A' },
  halloween: { body: '#6D28D9', trim: '#FB923C' },
};

const SEASON_OWNER_OUTFIT: Readonly<Record<SeasonId, { body: string; sash: string }>> = {
  christmas: { body: '#991B1B', sash: '#FEF3C7' },
  new_year: { body: '#0F172A', sash: '#FACC15' },
  tet: { body: '#F59E0B', sash: '#DC2626' },
  valentine: { body: '#881337', sash: '#FBCFE8' },
  reunification: { body: '#FFFBEB', sash: '#DC2626' },
  mid_autumn: { body: '#1E3A8A', sash: '#FACC15' },
  halloween: { body: '#1E1B4B', sash: '#F59E0B' },
};

export function drawRoleOutfit(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  agent: SceneAgent,
  facingBack: boolean,
  dirSign: number,
  seasonId: SeasonId | null = null
): void {
  const isStaff = agent.kind === 'chef' || agent.kind === 'waiter' || agent.kind === 'janitor';
  let baseCol = agent.kind === 'chef' && !agent.gachaRarity ? '#FFFDF8' : agent.appearance.outfitColor;
  if (agent.isNobleCustomer) {
    baseCol = '#0369A1';
  } else if (agent.kind === 'owner' && seasonId) {
    baseCol = SEASON_OWNER_OUTFIT[seasonId].body;
  } else if (isStaff && seasonId && !agent.gachaRarity) {
    baseCol = SEASON_STAFF_OUTFIT[seasonId].body;
  }

  const bodyGrad = ctx.createLinearGradient(bx - 10, by - 10, bx + 10, by + 12);
  bodyGrad.addColorStop(0, shadeHex(baseCol, 18));
  bodyGrad.addColorStop(0.55, baseCol);
  bodyGrad.addColorStop(1, shadeHex(baseCol, -16));

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(bx - 10.5, by - 9, 21, 20, [8, 8, 5, 5]);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  // Ánh sáng bắt vai trên & hai cánh tay nhỏ tự nhiên
  drawGlossHighlight(ctx, bx - 4, by - 6.5, 4.5, 1.4, -0.15, 0.32);
  ctx.fillStyle = shadeHex(baseCol, -6);
  ctx.beginPath();
  ctx.ellipse(bx - 10.5, by + 1, 2.8, 4.6, 0.2, 0, Math.PI * 2);
  ctx.ellipse(bx + 10.5, by + 1, 2.8, 4.6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);

  if (facingBack) return;

  if (agent.isNobleCustomer) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(bx - 5, by - 8, 10, 18, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    return;
  }

  if (agent.kind === 'owner') {
    // Chủ quán luôn nổi bật với áo khoác thủ lĩnh + dải băng hoàng kim riêng biệt hoàn toàn với nhân viên
    const sashCol = seasonId ? SEASON_OWNER_OUTFIT[seasonId].sash : '#FACC15';
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.roundRect(bx - 6.5, by - 2, 13, 12, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);

    ctx.strokeStyle = sashCol;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by - 7);
    ctx.lineTo(bx + 8, by + 7);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(bx + dirSign * 4.5, by - 4.5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    return;
  }

  if (isStaff && seasonId && !agent.gachaRarity) {
    // Điểm nhấn đồng phục mùa riêng cho Nhân viên (nơ/ngôi sao/tim/khăn mùa)
    ctx.fillStyle = SEASON_STAFF_OUTFIT[seasonId].trim;
    ctx.beginPath();
    ctx.roundRect(bx - 7, by + 1, 14, 9, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    if (seasonId === 'reunification') {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(bx, by - 3.5, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (seasonId === 'valentine') {
      ctx.fillStyle = '#FFF1F2';
      ctx.beginPath();
      ctx.arc(bx, by - 3.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (agent.kind === 'chef') {
    ctx.fillStyle = agent.gachaRarity === 'gold' ? '#FACC15' : '#DC2626';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by - 8);
    ctx.lineTo(bx + 5, by - 8);
    ctx.lineTo(bx + dirSign * 1.5, by - 2);
    ctx.closePath();
    ctx.fill();

    // Đường chỉ thêu ánh kim tinh tế cho Đầu bếp độc quyền (Vua Bếp / Sư Phụ Hỏa Long)
    if (agent.gachaRarity) {
      ctx.strokeStyle = agent.gachaRarity === 'gold' ? '#D97706' : '#FACC15';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(bx - 5.5, by - 7.5);
      ctx.lineTo(bx - 5.5, by + 9.5);
      ctx.moveTo(bx + 5.5, by - 7.5);
      ctx.lineTo(bx + 5.5, by + 9.5);
      ctx.stroke();
      // Nghệ Nhân Kenji Kyoto: dải sóng vàng ngang áo Happi đen & vỏ dao Yanagiba bên hông
      if (agent.exclusiveSkillId === 'kenji_dual_prep') {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(bx + dirSign * 6.5, by + 2, 3, 9);
        strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
      }
    }

    ctx.fillStyle = agent.gachaRarity === 'gold' ? '#D97706' : '#4A2E1B';
    for (const ky of [0, 4.5]) {
      ctx.beginPath();
      ctx.arc(bx - 2.5, by + ky, 1.15, 0, Math.PI * 2);
      ctx.arc(bx + 2.5, by + ky, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (agent.kind === 'waiter') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by - 8.5);
    ctx.lineTo(bx + 4.5, by - 8.5);
    ctx.lineTo(bx, by + 1);
    ctx.closePath();
    ctx.fill();

    // Cầu vai vàng mảnh cho Hải Vương / Quản Gia Henri (găng tay trắng + kính một mắt vàng)
    if (agent.gachaRarity) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx - 9.5, by - 8.2, 4, 2);
      ctx.fillRect(bx + 5.5, by - 8.2, 4, 2);
      if (agent.exclusiveSkillId === 'henri_multitask_heal') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(bx - 10.5, by + 4.5, 2.4, 0, Math.PI * 2);
        ctx.arc(bx + 10.5, by + 4.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(bx + 3.5, by - 16.5, 2.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = agent.exclusiveSkillId === 'dual_tray_carry' ? '#FACC15' : '#E11D48';
    ctx.beginPath();
    ctx.ellipse(bx - 2, by - 6.2, 2.2, 1.3, 0.2, 0, Math.PI * 2);
    ctx.ellipse(bx + 2, by - 6.2, 2.2, 1.3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(bx - 7, by + 2, 14, 8.5, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, agent.gachaRarity ? '#D97706' : ART_PALETTE.outlineMid);
  } else if (agent.kind === 'janitor') {
    ctx.fillStyle = agent.exclusiveSkillId === 'radius_clean_tip' ? '#F3E8FF' : '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(bx - 7, by - 3, 14, 13, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, agent.gachaRarity ? '#9333EA' : ART_PALETTE.outlineMid);
  }
}

export function drawWaiterTray(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  dishColor?: string
): void {
  // Bàn tay đỡ khay & vệt sáng bóng trên mâm inox
  ctx.fillStyle = '#FCD5B5';
  ctx.beginPath();
  ctx.arc(tx - 1, ty + 3.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#F1F5F9';
  ctx.beginPath();
  ctx.ellipse(tx, ty, 8.6, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  if (dishColor) {
    ctx.fillStyle = dishColor;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 2, 5.4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, tx - 1.8, ty - 3, 2, 0.9, -0.3, 0.65);
  }
}

export function drawJanitorBroom(ctx: CanvasRenderingContext2D, bx: number, by: number): void {
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx, by - 12);
  ctx.lineTo(bx + 2, by + 11);
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(bx - 3, by + 9);
  ctx.lineTo(bx + 7, by + 9);
  ctx.lineTo(bx + 5, by + 16);
  ctx.lineTo(bx - 2, by + 16);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
}

export function drawMoodBubble(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bubble: NonNullable<AgentMoodBubble>,
  timeSec: number
): void {
  const bounce = Math.sin(timeSec * 7) * 2.8;
  const y = by + bounce;
  const isAlert = bubble === 'blocked' || bubble === 'angry';

  ctx.fillStyle = 'rgba(54, 30, 14, 0.2)';
  ctx.beginPath();
  ctx.roundRect(bx - 12, y - 11, 26, 22, 9);
  ctx.fill();

  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFDF5';
  ctx.beginPath();
  ctx.roundRect(bx - 13, y - 13, 26, 22, 9);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFBEB';
  ctx.beginPath();
  ctx.moveTo(bx - 3.5, y + 8);
  ctx.lineTo(bx, y + 13.5);
  ctx.lineTo(bx + 3.5, y + 8);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  if (bubble === 'blocked') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(bx - 2.3, y - 9.5, 4.6, 10, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, y + 4.2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (bubble === 'heart') {
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(bx, y + 4.5);
    ctx.bezierCurveTo(bx - 9, y - 2, bx - 5, y - 10, bx, y - 4.5);
    ctx.bezierCurveTo(bx + 5, y - 10, bx + 9, y - 2, bx, y + 4.5);
    ctx.fill();
    drawGlossHighlight(ctx, bx - 2.5, y - 4.5, 1.6, 1, -0.4, 0.85);
  } else if (bubble === 'angry') {
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx - 5, y - 5);
    ctx.lineTo(bx - 1, y - 2);
    ctx.moveTo(bx + 5, y - 5);
    ctx.lineTo(bx + 1, y - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, y + 4, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (bubble === 'sleep') {
    ctx.fillStyle = '#2563EB';
    ctx.textAlign = 'center';
    ctx.font = '800 8px "Segoe UI", sans-serif';
    ctx.fillText('z', bx - 5, y + 3);
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.fillText('Z', bx + 2, y + 0.5);
  } else {
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(bx, y - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
