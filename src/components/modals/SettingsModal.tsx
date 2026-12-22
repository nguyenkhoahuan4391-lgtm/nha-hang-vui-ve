import {
  AlertTriangle, Calendar, Download, Home, Monitor, Music,
  RotateCcw, Settings, Sparkles, Upload, Volume2,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { getGraphicsQualityConfig } from '../../engine/graphics/qualityPreset';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { GraphicsQualityPreset, OrbitalAuraQuality } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// CÀI ĐẶT ÂM THANH (BGM/SFX), XUẤT/NHẬP SAVE (.JSON) & RESET QUÁN 2 BƯỚC
// ============================================================================

type SettingsTab = 'audio' | 'backup' | 'manage';

export const SettingsModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const audio = useGameStore((s) => s.audio);
  const restaurantName = useGameStore((s) => s.restaurantName);
  const owner = useGameStore((s) => s.owner);

  const [tab, setTab] = useState<SettingsTab>('audio');
  const [nameDraft, setNameDraft] = useState(restaurantName);
  const [confirmResetStep, setConfirmResetStep] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (activeModal !== 'settings') return null;

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = gameActions.importSaveFromJsonText(text);
      setImportStatus(
        ok ? 'Đã nạp bản lưu thành công!' : 'File Save không hợp lệ, đã giữ nguyên quán hiện tại.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Tùy chỉnh hệ thống
      </div>
      {(
        [
          ['audio', 'Âm thanh & Hiển thị'],
          ['backup', 'Sao lưu Save (.json)'],
          ['manage', 'Quản lý & Tạo lại quán'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => {
            setTab(id);
            setConfirmResetStep(false);
          }}
          className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            tab === id
              ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
          }`}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => gameActions.setActiveModal('season_catalog')}
        className="mt-auto min-h-9 px-2.5 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#4A2E1B] border-2 border-[#D97706] text-left text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
      >
        <Calendar className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
        Catalog 7 Mùa Lễ Hội
      </button>
    </>
  );

  return (
    <LandscapeModal
      title="Cài Đặt Âm Thanh & Quản Lý Dữ Liệu Save"
      icon={<Settings className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {tab === 'audio' ? (
        <div className="space-y-3 max-w-lg">
          <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] flex items-center gap-1.5">
                <Music className="w-4 h-4 text-[#EA580C]" /> Nhạc nền Bossa-Nova (BGM)
              </span>
              <button
                type="button"
                onClick={() => gameActions.updateAudioSettings({ bgmEnabled: !audio.bgmEnabled })}
                className={`min-h-8 px-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  audio.bgmEnabled
                    ? 'bg-[#16A34A] text-white border-[#4A2E1B]'
                    : 'bg-[#E7E5E4] text-[#57534E] border-[#A8A29E]'
                }`}
              >
                {audio.bgmEnabled ? 'Đang BẬT' : 'Đang TẮT'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="bgm-volume-slider" name="bgmVolume" type="range" min={0} max={100}
                value={Math.round(audio.bgmVolume * 100)}
                onChange={(e) => gameActions.updateAudioSettings({ bgmVolume: Number(e.target.value) / 100 })}
                aria-label="Âm lượng nhạc nền" className="flex-1 accent-[#EA580C] cursor-pointer"
              />
              <span className="text-xs font-extrabold w-10 text-right">{Math.round(audio.bgmVolume * 100)}%</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-[#0284C7]" /> Hiệu ứng Âm thanh (SFX)
              </span>
              <button
                type="button"
                onClick={() => gameActions.updateAudioSettings({ sfxEnabled: !audio.sfxEnabled })}
                className={`min-h-8 px-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  audio.sfxEnabled
                    ? 'bg-[#16A34A] text-white border-[#4A2E1B]'
                    : 'bg-[#E7E5E4] text-[#57534E] border-[#A8A29E]'
                }`}
              >
                {audio.sfxEnabled ? 'Đang BẬT' : 'Đang TẮT'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="sfx-volume-slider" name="sfxVolume" type="range" min={0} max={100}
                value={Math.round(audio.sfxVolume * 100)}
                onChange={(e) => gameActions.updateAudioSettings({ sfxVolume: Number(e.target.value) / 100 })}
                aria-label="Âm lượng hiệu ứng" className="flex-1 accent-[#0284C7] cursor-pointer"
              />
              <span className="text-xs font-extrabold w-10 text-right">{Math.round(audio.sfxVolume * 100)}%</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3 border-2 border-[#5C3A21]/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-[#EA580C]" /> Chất lượng đồ họa (Blender + WebGL2)
              </span>
              <span className="text-[10px] font-bold text-[#7C5134]">Chuyển mượt ngay</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['medium', 'high', 'ultra'] as readonly GraphicsQualityPreset[]).map((preset) => {
                const active = (audio.graphicsQuality ?? 'high') === preset;
                const activeClass =
                  preset === 'ultra'
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#EA580C] text-white border-[#4A2E1B] shadow-sm'
                    : 'bg-[#EA580C] text-white border-[#4A2E1B]';
                const label = preset === 'medium' ? 'Medium (Full HD)' : preset === 'high' ? 'High (Full HD+)' : 'Ultra (WebGL2)';
                return (
                  <button
                    key={preset}
                    type="button"
                    data-testid={`graphics-quality-${preset}`}
                    onClick={() => gameActions.updateAudioSettings({ graphicsQuality: preset })}
                    className={`min-h-8 px-1.5 rounded-xl border text-[11px] sm:text-xs font-extrabold cursor-pointer ${
                      active ? activeClass : 'bg-[#FFF8EC] text-[#4A2E1B] border-[#5C3A21]/35 hover:bg-[#FEF3C7]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] font-medium text-[#5C3A21] leading-snug">
              {getGraphicsQualityConfig(audio.graphicsQuality ?? 'high').description}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3 border-2 border-[#5C3A21]/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#10B981]" /> Hiệu ứng Hào Quang bay (2.5D)
              </span>
              <span className="text-[10px] font-bold text-[#7C5134]">Tối ưu 60 FPS</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([['high', 'Cao'], ['compact', 'Tinh gọn'], ['off', 'Tắt']] as readonly [OrbitalAuraQuality, string][]).map(([qVal, qLabel]) => (
                <button
                  key={qVal}
                  type="button"
                  data-testid={`aura-quality-${qVal}`}
                  onClick={() => gameActions.updateAudioSettings({ orbitalAuraQuality: qVal })}
                  className={`min-h-8 rounded-xl border text-xs font-extrabold cursor-pointer ${
                    (audio.orbitalAuraQuality ?? 'high') === qVal
                      ? 'bg-[#047857] text-white border-[#022C22]'
                      : 'bg-[#FFF8EC] text-[#4A2E1B] border-[#5C3A21]/35 hover:bg-[#FEF3C7]'
                  }`}
                >
                  {qLabel}
                </button>
              ))}
            </div>
          </div>

          <label className="rounded-2xl bg-white p-3 border-2 border-[#5C3A21]/30 flex items-center justify-between gap-2 cursor-pointer">
            <span className="text-xs font-extrabold text-[#4A2E1B]">Tự động nhắc xoay ngang trên điện thoại cầm dọc</span>
            <input
              id="orientation-hint-toggle" name="orientationHintEnabled" type="checkbox"
              checked={audio.orientationHintEnabled}
              onChange={(e) => gameActions.updateAudioSettings({ orientationHintEnabled: e.target.checked })}
              className="w-5 h-5 accent-[#EA580C] cursor-pointer"
            />
          </label>
        </div>
      ) : tab === 'backup' ? (
        <div className="space-y-3 max-w-lg">
          <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30 space-y-2">
            <h3 className="font-extrabold text-sm text-[#4A2E1B]">
              Xuất Bản Lưu Nhà Hàng (.json)
            </h3>
            <p className="text-xs text-[#5C3A21]">
              Game tự động lưu mỗi 5 giây vào trình duyệt. Bạn có thể tải thêm file `.json` về máy để cất giữ lâu dài hoặc chuyển sang thiết bị khác.
            </p>
            <button
              type="button"
              onClick={() => gameActions.exportSaveToJson()}
              className="min-h-10 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Xuất Save (.json)
            </button>
          </div>

          <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30 space-y-2">
            <h3 className="font-extrabold text-sm text-[#4A2E1B]">Nhập Bản Lưu (.json có kiểm tra an toàn)</h3>
            <p className="text-xs text-[#5C3A21]">
              Hệ thống sẽ kiểm tra cấu trúc và chữ ký file trước khi nạp, bảo vệ quán không bị lỗi nếu chọn nhầm file.
            </p>
            <input ref={fileInputRef} id="import-save-file-input" name="importSaveFile" type="file" accept="application/json,.json" onChange={handleFileImport} className="hidden" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="min-h-10 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white border-2 border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" /> Chọn File Save (.json) Để Nạp
            </button>
            {importStatus && <div className="text-xs font-bold text-[#9A3412] pt-1">{importStatus}</div>}
          </div>
        </div>
      ) : (
        <div className="space-y-3 max-w-lg">
          <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30 space-y-2">
            <label
              htmlFor="settings-rest-name"
              className="block font-extrabold text-xs sm:text-sm text-[#4A2E1B]"
            >
              Đổi nhanh tên nhà hàng
            </label>
            <div className="flex items-center gap-2">
              <input
                id="settings-rest-name"
                name="settingsRestaurantName"
                type="text"
                maxLength={28}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl bg-[#FFF8EC] border-2 border-[#5C3A21] text-xs font-bold"
              />
              <button
                type="button"
                onClick={() =>
                  gameActions.updateOwnerProfile(owner.name, nameDraft, owner.appearance)
                }
                className="min-h-10 px-4 rounded-xl bg-[#EA580C] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
              >
                Lưu tên
              </button>
            </div>
            <div className="pt-1 border-t border-[#5C3A21]/15">
              <button
                type="button"
                onClick={() => gameActions.returnToTitleScreen()}
                className="min-h-9 px-3.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#4A2E1B] border-2 border-[#5C3A21] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-[#EA580C]" /> Về Màn Hình Chào
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFF1F2] p-3.5 border-2 border-[#E11D48]/50 space-y-2">
            <div className="font-extrabold text-sm text-[#9F1239] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Mở Lại Quán Mới Từ Cấp 1 (Xác nhận 2 bước)
            </div>
            <p className="text-xs text-[#881337]">
              Thao tác này sẽ xóa tiến trình hiện tại để bắt đầu lại từ đầu. Hãy Xuất Save `.json` trước nếu muốn giữ bản cũ.
            </p>
            {!confirmResetStep ? (
              <button
                type="button"
                onClick={() => setConfirmResetStep(true)}
                className="min-h-10 px-4 rounded-xl bg-white hover:bg-[#FFE4E6] text-[#9F1239] border-2 border-[#E11D48] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Tạo lại quán mới...
              </button>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    gameActions.resetRestaurantToNew();
                    setConfirmResetStep(false);
                  }}
                  className="min-h-10 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
                >
                  Xác nhận xóa & Tạo lại ngay
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetStep(false)}
                  className="min-h-10 px-3 rounded-xl bg-white border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] cursor-pointer"
                >
                  Hủy bỏ
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </LandscapeModal>
  );
};
