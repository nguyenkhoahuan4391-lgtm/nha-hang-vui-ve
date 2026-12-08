import React, { useRef } from 'react';
import { ActionDock } from './components/ActionDock';
import { BuildDrawer } from './components/BuildDrawer';
import { ExpansionModal } from './components/ExpansionModal';
import { GameCanvas } from './components/GameCanvas';
import { AchievementsModal } from './components/modals/AchievementsModal';
import { CookbookModal } from './components/modals/CookbookModal';
import { InventoryModal } from './components/modals/InventoryModal';
import { JournalModal } from './components/modals/JournalModal';
import { OfflineSummaryModal } from './components/modals/OfflineSummaryModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { ShopModal } from './components/modals/ShopModal';
import { StaffModal } from './components/modals/StaffModal';
import { VipPartyModal } from './components/modals/VipPartyModal';
import { NeighborBar } from './components/NeighborBar';
import { OrientationOverlay } from './components/OrientationOverlay';
import { StoveQuickPopover } from './components/StoveQuickPopover';
import { TopHud } from './components/TopHud';
import { VisitNeighborBanner } from './components/VisitNeighborBanner';
import { useGameStore } from './store/useGameStore';

// ============================================================================
// ROOT APP HOÀN CHỈNH — NHÀ HÀNG VUI VẺ HD (ZING ME 2009 REMAKE 100%)
// ============================================================================

export const App: React.FC = () => {
  const toastMessage = useGameStore((s) => s.toastMessage);
  const cameraActionRef = useRef<{
    zoomBy: (factor: number) => void;
    resetView: () => void;
  } | null>(null);

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden select-none bg-[#2B1910]">
      <OrientationOverlay />

      <TopHud
        onZoomIn={() => cameraActionRef.current?.zoomBy(1.18)}
        onZoomOut={() => cameraActionRef.current?.zoomBy(0.84)}
        onResetView={() => cameraActionRef.current?.resetView()}
      />

      <GameCanvas cameraActionRef={cameraActionRef} />

      <VisitNeighborBanner />
      <StoveQuickPopover />
      <BuildDrawer />
      <NeighborBar />
      <ActionDock />

      {/* Bộ 10 Modal 2 cột ngang đồng bộ Mobile Landscape 844x390 & Desktop 1280x720 */}
      <CookbookModal />
      <ShopModal />
      <InventoryModal />
      <StaffModal />
      <VipPartyModal />
      <AchievementsModal />
      <JournalModal />
      <ExpansionModal />
      <SettingsModal />
      <OfflineSummaryModal />

      {toastMessage && (
        <div
          role="status"
          aria-atomic="true"
          aria-live="polite"
          className="pointer-events-none fixed top-12 left-1/2 -translate-x-1/2 z-40 bg-[#4A2E1B] text-[#FFF8EC] border-2 border-[#F59E0B] px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-bold shadow-lg max-w-[92vw] text-center"
        >
          {toastMessage}
        </div>
      )}
    </main>
  );
};

export default App;
