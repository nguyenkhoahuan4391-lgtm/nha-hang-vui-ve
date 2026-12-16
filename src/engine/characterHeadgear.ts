import type { SceneAgent, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';

// ============================================================================
// MŨ & PHỤ KIỆN ĐẦU THEO VAI TRÒ, 7 MÙA LỄ HỘI (CHỦ QUÁN KHÁC HẲN NV) & GACHA
// ============================================================================

export function drawAgentHeadgear(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  agent: SceneAgent,
  dirSign: number,
  seasonId: SeasonId | null
): void {
  const isStaff = agent.kind === 'chef' || agent.kind === 'waiter' || agent.kind === 'janitor';

  if (agent.isNobleCustomer) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(hx - 9, hy - 12);
    ctx.lineTo(hx - 6, hy - 21);
    ctx.lineTo(hx, hy - 16);
    ctx.lineTo(hx + 6, hy - 21);
    ctx.lineTo(hx + 9, hy - 12);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    return;
  }

  if (agent.exclusiveSkillId === 'celestine_prism_butler') {
    // Vương miện trâm Kim Cương Lam Băng của Nữ Công Tước Celestine
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - 13);
    ctx.lineTo(hx - 6, hy - 22);
    ctx.lineTo(hx, hy - 26);
    ctx.lineTo(hx + 6, hy - 22);
    ctx.lineTo(hx + 10, hy - 13);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, '#0284C7');
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(hx, hy - 23.5);
    ctx.lineTo(hx + 3.2, hy - 18.5);
    ctx.lineTo(hx, hy - 14.5);
    ctx.lineTo(hx - 3.2, hy - 18.5);
    ctx.closePath();
    ctx.fill();
    drawGlossHighlight(ctx, hx - 2, hy - 20, 2.2, 1, -0.3, 0.8);
    return;
  }

  if (agent.exclusiveSkillId === 'orion_orbital_kitchen_balance') {
    // Mũ bếp trưởng xanh đêm sao đính trăng lưỡi liềm bạc của Thiên Văn Bếp Trưởng Orion
    ctx.fillStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.roundRect(hx - 10, hy - 18, 20, 7, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#BAE6FD');
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.arc(hx - 5, hy - 21, 5.5, 0, Math.PI * 2);
    ctx.arc(hx, hy - 23.5, 6.2, 0, Math.PI * 2);
    ctx.arc(hx + 5, hy - 21, 5.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, '#E0F2FE');
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(hx, hy - 15, 2.6, 0.4, Math.PI * 1.8);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'mateo_compress_overflow6') {
    // Nón Sombrero Fiesta đỏ-vàng gọn của Đầu Bếp Mateo
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 13, 15, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#FACC15');
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(hx, hy - 15.5, 6.5, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    return;
  }

  if (agent.exclusiveSkillId === 'yasmin_urgent_rescue' || agent.exclusiveSkillId === 'ut_hau_chain_recycle' || agent.exclusiveSkillId === 'bjorn_chain_pour_counter') {
    const bandFill = agent.exclusiveSkillId === 'ut_hau_chain_recycle' ? '#9333EA' : '#991B1B';
    const trimCol = agent.exclusiveSkillId === 'ut_hau_chain_recycle' ? '#FFFFFF' : '#FACC15';
    ctx.fillStyle = bandFill;
    ctx.beginPath();
    ctx.roundRect(hx - 11.5, hy - 15.5, 23, 5.2, 2.4);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, trimCol);
    ctx.fillStyle = trimCol;
    ctx.beginPath();
    ctx.arc(hx, hy - 13, 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'lorenzo_table_serenade') {
    // Mũ dạ hội lông vũ vàng & mặt nạ đỏ viền kim tuyến của Nhạc Công Lorenzo Venice
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 14.5, 11.8, 5, -0.1 * dirSign, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, '#FACC15');
    // Lông vũ vàng cong duyên dáng
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hx + 6 * dirSign, hy - 16);
    ctx.quadraticCurveTo(hx + 12 * dirSign, hy - 26, hx + 4 * dirSign, hy - 25);
    ctx.stroke();
    // Mặt nạ dạ hội nhỏ ngang mắt
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(hx - 7.5 + dirSign * 1.2, hy - 5.5, 15, 4.6, 2.2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, '#FACC15');
    return;
  }

  if (agent.exclusiveSkillId === 'imperial_gold_plate') {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - 13);
    ctx.lineTo(hx - 6, hy - 24);
    ctx.lineTo(hx, hy - 17);
    ctx.lineTo(hx + 6, hy - 24);
    ctx.lineTo(hx + 10, hy - 13);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(hx, hy - 15.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, hx - 3, hy - 20, 2.5, 1.1, -0.3, 0.75);
    return;
  }

  if (agent.exclusiveSkillId === 'wave_noble_summon') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(hx - 11, hy - 20, 22, 8, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, '#1D4ED8');
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(hx - 11, hy - 14, 22, 3);
    return;
  }

  if (agent.exclusiveSkillId === 'arthur_platinum_aura') {
    // Mũ Bếp Trưởng Chỉ Huy Bạch Kim đính ngọc bích của Tổng Quản Arthur
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(hx - 6, hy - 20, 7, 0, Math.PI * 2);
    ctx.arc(hx + 6, hy - 20, 7, 0, Math.PI * 2);
    ctx.arc(hx, hy - 24, 8.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, '#047857');
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.roundRect(hx - 11, hy - 15.5, 22, 5.5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(hx, hy - 13, 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'minjae_direct_table') {
    // Băng đô đầu bếp Hanok đỏ-đen của Bếp Trưởng Min-Jae Seoul
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.roundRect(hx - 11.5, hy - 15, 23, 5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#EF4444');
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(hx, hy - 12.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'elena_combo3_tip') {
    // Băng đô lam ngọc Địa Trung Hải của Quý Cô Elena Santorini
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 13.5, 11.5, 3.8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, '#FFFFFF');
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(hx + 7, hy - 15, 2.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'minhchau_clean_fortune') {
    // Trâm phượng hoàng vàng 24K của Tổng Quản Minh Châu
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 15, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, '#FACC15');
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy - 18);
    ctx.lineTo(hx, hy - 25);
    ctx.lineTo(hx + 5, hy - 18);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    return;
  }

  if (agent.exclusiveSkillId === 'mai_lemongrass_exp') {
    // Khăn trùm đầu tím hoa vàng của Chị Mai Chợ Đêm
    ctx.fillStyle = '#9333EA';
    ctx.beginPath();
    ctx.roundRect(hx - 11.5, hy - 15, 23, 5.5, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#FDE047');
    return;
  }

  if (agent.exclusiveSkillId === 'kenji_dual_prep') {
    // Băng đô trắng viền chỉ vàng của Nghệ Nhân Kenji Kyoto
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(hx - 11.5, hy - 14.5, 23, 4.5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, '#D97706');
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(hx, hy - 12.2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (agent.exclusiveSkillId === 'radius_clean_tip') {
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.moveTo(hx - 15, hy - 11);
    ctx.lineTo(hx, hy - 24);
    ctx.lineTo(hx + 15, hy - 11);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, '#9333EA');
    return;
  }

  if (agent.kind === 'owner') {
    // Chủ quán LUÔN có mũ thủ lĩnh viền kim tuyến + huy hiệu vương miện khác hẳn nhân viên
    const capCol =
      seasonId === 'christmas'
        ? '#B91C1C'
        : seasonId === 'halloween'
          ? '#4C1D95'
          : seasonId === 'tet'
            ? '#D97706'
            : '#E11D48';
    ctx.fillStyle = capCol;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 14.5, 12.2, 5.8, -0.08 * dirSign, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, '#FACC15');
    drawGlossHighlight(ctx, hx - 3.5, hy - 16.5, 4.2, 1.5, -0.2, 0.45);

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy - 18);
    ctx.lineTo(hx, hy - 24.5);
    ctx.lineTo(hx + 5, hy - 18);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(hx, hy - 20.3, 1.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (isStaff && seasonId === 'christmas' && !agent.gachaRarity) {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(hx - 11, hy - 12);
    ctx.lineTo(hx + 3, hy - 25);
    ctx.lineTo(hx + 11, hy - 12);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hx + 4, hy - 25, 3.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (isStaff && seasonId === 'halloween' && !agent.gachaRarity) {
    ctx.fillStyle = '#581C87';
    ctx.beginPath();
    ctx.moveTo(hx - 13, hy - 12);
    ctx.lineTo(hx, hy - 27);
    ctx.lineTo(hx + 13, hy - 12);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, '#FB923C');
    return;
  }

  if (agent.kind === 'chef') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hx - 5.5, hy - 19, 6.8, 0, Math.PI * 2);
    ctx.arc(hx + 5.5, hy - 19, 6.8, 0, Math.PI * 2);
    ctx.arc(hx, hy - 22.5, 8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    ctx.fillStyle = agent.exclusiveSkillId === 'double_plate_fire' ? '#DC2626' : '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(hx - 10.5, hy - 15.5, 21, 5.5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  } else if (agent.kind === 'janitor') {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(hx - 12.5, hy - 13, 25, 5, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  }
}
