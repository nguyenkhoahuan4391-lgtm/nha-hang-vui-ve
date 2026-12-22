import React, { useEffect, useRef, useState } from 'react';
import { ActionDock } from './components/ActionDock';
import { ArchitectToolbar } from './components/architect/ArchitectToolbar';
import { ExpansionModal } from './components/ExpansionModal';
import { FloorInspectPopover } from './components/FloorInspectPopover';
import { GameCanvas } from './components/GameCanvas';
import { KitchenControlPopover } from './components/KitchenControlPopover';
import { AchievementsModal } from './components/modals/AchievementsModal';
import { CookbookModal } from './components/modals/CookbookModal';
import { CreateRestaurantModal } from './components/modals/CreateRestaurantModal';
import { GachaModal } from './components/modals/GachaModal';
import { InventoryModal } from './components/modals/InventoryModal';
import { IosFullscreenModal } from './components/modals/IosFullscreenModal';
import { OfflineSummaryModal } from './components/modals/OfflineSummaryModal';
import { SeasonCatalogModal } from './components/modals/SeasonCatalogModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { ShopModal } from './components/modals/ShopModal';
import { StaffModal } from './components/modals/StaffModal';
import { OrientationOverlay } from './components/OrientationOverlay';
import { PlacementToolbar } from './components/PlacementToolbar';
import { StartScreen } from './components/StartScreen';
import { TopHud } from './components/TopHud';
import { type CameraBridgeHandle, TutorialOverlay } from './components/TutorialOverlay';
import { useGameStore } from './store/useGameStore';
import { installVisualViewportSync } from './utils/fullscreen';

// ============================================================================
// ROOT APP V2.0.2 — SOLO EDITION, SCULTA-3D SVG, SẮP XẾP QUÁN & INSPECT BÀN/QUẦY
// ============================================================================

export const App: React.FC = () => {
  const appScreen = useGameStore((s) => s.appScreen);
  const architectMode = useGameStore((s) => s.architectMode);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const cameraActionRef = useRef<CameraBridgeHandle | null>(null);
  const [iosFsOpen, setIosFsOpen] = useState(false);

  useEffect(() => installVisualViewportSync(), []);

  return (
    <main className="relative app-viewport-shell overflow-hidden select-none bg-[#88BC5B]">
      <OrientationOverlay />

      {appScreen === 'title' ? (
        <>
          <StartScreen onOpenIosFullscreenGuide={() => setIosFsOpen(true)} />
          <CreateRestaurantModal />
        </>
      ) : (
        <>
          <TopHud
            onZoomIn={() => cameraActionRef.current?.zoomBy(1.18)}
            onZoomOut={() => cameraActionRef.current?.zoomBy(0.84)}
            onResetView={() => cameraActionRef.current?.resetView()}
            onOpenIosFullscreenGuide={() => setIosFsOpen(true)}
          />

          <GameCanvas cameraActionRef={cameraActionRef} />

          {!architectMode && <TutorialOverlay cameraActionRef={cameraActionRef} />}
          {!architectMode && <KitchenControlPopover />}
          {!architectMode && <FloorInspectPopover cameraActionRef={cameraActionRef} />}
          {!architectMode && <PlacementToolbar />}
          <ArchitectToolbar />
          <ActionDock />

          <CookbookModal />
          <ShopModal />
          <InventoryModal />
          <StaffModal />
          <AchievementsModal />
          <ExpansionModal />
          <SettingsModal />
          <SeasonCatalogModal />
          <GachaModal />
          <OfflineSummaryModal />
        </>
      )}

      <IosFullscreenModal open={iosFsOpen} onClose={() => setIosFsOpen(false)} />

      {/* Toast đặt góc dưới-phải phía trên ActionDock để TUYỆT ĐỐI không đè hộp thoại Tutorial */}
      {toastMessage && (
        <div
          role="status"
          aria-atomic="true"
          aria-live="polite"
          style={{
            right: 'var(--safe-right)',
            bottom: 'calc(var(--safe-bottom) + 3.45rem)',
          }}
          className="pointer-events-none fixed z-50 bg-[#4A2E1B]/96 text-[#FFF8EC] border-2 border-[#F59E0B] px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-bold shadow-lg max-w-[min(420px,90vw)]"
        >
          {toastMessage}
        </div>
      )}
    </main>
  );
};

export default App;
