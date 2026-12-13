import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  FileText,
  ShieldAlert,
  Pin,
  Move,
  PanelRightClose,
  PanelRightOpen,
  PanelLeft,
  PanelRight,
  GripVertical,
  RotateCcw,
} from 'lucide-react';

export type RailMode = 'pinned' | 'floating' | 'collapsed';
export type RailDockSide = 'right' | 'left';
export type RailModule = 'ai' | 'docs' | 'overrides';

export interface AdminRailPreferences {
  mode: RailMode;
  dockSide: RailDockSide;
  pinnedWidth: number;
  floatX: number;
  floatY: number;
  floatWidth: number;
  floatHeight: number;
  module: RailModule;
}

const RAIL_STORAGE_KEY = 'apac_vis_admin_rail_prefs_v1';
const NAVBAR_OFFSET = 98;
const MIN_WIDTH = 320;
const MAX_WIDTH = 720;
const MIN_FLOAT_HEIGHT = 380;

export function loadRailPreferences(): AdminRailPreferences {
  const defaultX =
    typeof window !== 'undefined' ? Math.max(24, window.innerWidth - 460) : 820;
  const defaultHeight =
    typeof window !== 'undefined'
      ? Math.min(680, Math.max(460, window.innerHeight - NAVBAR_OFFSET - 40))
      : 600;

  const defaults: AdminRailPreferences = {
    mode: 'pinned',
    dockSide: 'right',
    pinnedWidth: 400,
    floatX: defaultX,
    floatY: NAVBAR_OFFSET + 16,
    floatWidth: 440,
    floatHeight: defaultHeight,
    module: 'ai',
  };

  try {
    const raw = localStorage.getItem(RAIL_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AdminRailPreferences>;
    return {
      ...defaults,
      ...parsed,
      pinnedWidth: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, parsed.pinnedWidth ?? defaults.pinnedWidth)),
      floatWidth: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, parsed.floatWidth ?? defaults.floatWidth)),
      floatHeight: Math.max(MIN_FLOAT_HEIGHT, parsed.floatHeight ?? defaults.floatHeight),
    };
  } catch {
    return defaults;
  }
}

export function saveRailPreferences(prefs: AdminRailPreferences): void {
  try {
    localStorage.setItem(RAIL_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

interface AdminControlRailProps {
  prefs: AdminRailPreferences;
  setPrefs: React.Dispatch<React.SetStateAction<AdminRailPreferences>>;
  pendingRecusalCount: number;
  renderContent: (module: RailModule) => React.ReactNode;
}

export const AdminControlRail: React.FC<AdminControlRailProps> = ({
  prefs,
  setPrefs,
  pendingRecusalCount,
  renderContent,
}) => {
  const [isInteracting, setIsInteracting] = useState(false);
  const dragSessionRef = useRef<{
    type: 'pin-resize' | 'float-move' | 'float-resize';
    startX: number;
    startY: number;
    origWidth: number;
    origHeight: number;
    origLeft: number;
    origTop: number;
    dockSide: RailDockSide;
  } | null>(null);

  // Keep floating panel & pinned width safely inside viewport on window resize
  useEffect(() => {
    const clampToViewport = () => {
      setPrefs((prev) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const maxAllowedPinned = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.floor(vw * 0.55)));
        const maxFloatW = Math.min(MAX_WIDTH, vw - 24);
        const maxFloatH = Math.max(MIN_FLOAT_HEIGHT, vh - NAVBAR_OFFSET - 20);
        const nextFloatW = Math.min(maxFloatW, Math.max(MIN_WIDTH, prev.floatWidth));
        const nextFloatH = Math.min(maxFloatH, Math.max(MIN_FLOAT_HEIGHT, prev.floatHeight));
        const nextX = Math.min(Math.max(12, prev.floatX), Math.max(12, vw - nextFloatW - 12));
        const nextY = Math.min(
          Math.max(NAVBAR_OFFSET + 8, prev.floatY),
          Math.max(NAVBAR_OFFSET + 8, vh - 120)
        );

        return {
          ...prev,
          pinnedWidth: Math.min(maxAllowedPinned, Math.max(MIN_WIDTH, prev.pinnedWidth)),
          floatWidth: nextFloatW,
          floatHeight: nextFloatH,
          floatX: nextX,
          floatY: nextY,
        };
      });
    };

    clampToViewport();
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, [setPrefs]);

  // Global pointer move / up listeners for silky-smooth resizing and panning
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (session.type === 'pin-resize') {
        const delta = session.dockSide === 'right' ? -dx : dx;
        const maxAllowed = Math.min(MAX_WIDTH, Math.floor(vw * 0.58));
        const nextW = Math.min(maxAllowed, Math.max(MIN_WIDTH, session.origWidth + delta));
        setPrefs((prev) => ({ ...prev, pinnedWidth: Math.round(nextW) }));
      } else if (session.type === 'float-move') {
        const nextX = Math.min(
          Math.max(12, session.origLeft + dx),
          Math.max(12, vw - session.origWidth - 12)
        );
        const nextY = Math.min(
          Math.max(NAVBAR_OFFSET + 6, session.origTop + dy),
          Math.max(NAVBAR_OFFSET + 6, vh - 96)
        );
        setPrefs((prev) => ({
          ...prev,
          floatX: Math.round(nextX),
          floatY: Math.round(nextY),
        }));
      } else if (session.type === 'float-resize') {
        const maxW = Math.min(MAX_WIDTH, vw - session.origLeft - 12);
        const maxH = Math.max(MIN_FLOAT_HEIGHT, vh - session.origTop - 12);
        const nextW = Math.min(maxW, Math.max(MIN_WIDTH, session.origWidth + dx));
        const nextH = Math.min(maxH, Math.max(MIN_FLOAT_HEIGHT, session.origHeight + dy));
        setPrefs((prev) => ({
          ...prev,
          floatWidth: Math.round(nextW),
          floatHeight: Math.round(nextH),
        }));
      }
    };

    const handlePointerUp = () => {
      if (!dragSessionRef.current) return;
      dragSessionRef.current = null;
      setIsInteracting(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [setPrefs]);

  const startDrag = (
    type: 'pin-resize' | 'float-move' | 'float-resize',
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    dragSessionRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      origWidth: type === 'pin-resize' ? prefs.pinnedWidth : prefs.floatWidth,
      origHeight: prefs.floatHeight,
      origLeft: prefs.floatX,
      origTop: prefs.floatY,
      dockSide: prefs.dockSide,
    };
    setIsInteracting(true);
    document.body.style.userSelect = 'none';
    document.body.style.cursor =
      type === 'pin-resize'
        ? 'col-resize'
        : type === 'float-move'
        ? 'grabbing'
        : 'nwse-resize';
  };

  const handleToggleFloat = () => {
    setPrefs((prev) => {
      if (prev.mode === 'floating') {
        return { ...prev, mode: 'pinned' };
      }
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, prev.pinnedWidth));
      const h = Math.min(680, Math.max(460, vh - NAVBAR_OFFSET - 32));
      return {
        ...prev,
        mode: 'floating',
        floatWidth: w,
        floatHeight: h,
        floatX:
          prev.dockSide === 'left'
            ? 24
            : Math.max(24, vw - w - 24),
        floatY: NAVBAR_OFFSET + 16,
      };
    });
  };

  const handleResetLayout = () => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    setPrefs((prev) => ({
      ...prev,
      mode: 'pinned',
      dockSide: 'right',
      pinnedWidth: 400,
      floatWidth: 440,
      floatHeight: Math.min(660, Math.max(460, vh - NAVBAR_OFFSET - 36)),
      floatX: Math.max(24, vw - 464),
      floatY: NAVBAR_OFFSET + 16,
    }));
  };

  // Collapsed Pull-Tab (Docked cleanly on the side edge)
  if (prefs.mode === 'collapsed') {
    return (
      <div
        className={`fixed top-1/2 -translate-y-1/2 z-30 ${
          prefs.dockSide === 'left' ? 'left-0' : 'right-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setPrefs((prev) => ({ ...prev, mode: 'pinned' }))}
          className={`flex flex-col items-center gap-2 py-4 px-2.5 bg-neutral-900 text-white hover:bg-neutral-800 border-neutral-900 shadow-md transition-colors ${
            prefs.dockSide === 'left' ? 'border-r border-y' : 'border-l border-y'
          }`}
          title="Open & Pin Admin Control Rail"
        >
          <PanelRightOpen className="w-4 h-4" />
          <span
            className="text-[10px] font-mono uppercase tracking-[0.2em]"
            style={{ writingMode: 'vertical-rl' }}
          >
            Control Rail
          </span>
          {pendingRecusalCount > 0 && (
            <span className="px-1.5 py-0.5 bg-white text-neutral-900 text-[10px] font-mono font-bold">
              {pendingRecusalCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  const railInner = (
    <>
      {/* Header Bar (Draggable in Floating mode) */}
      <div
        onPointerDown={
          prefs.mode === 'floating' ? (e) => startDrag('float-move', e) : undefined
        }
        className={`px-3.5 py-3 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between gap-2 shrink-0 ${
          prefs.mode === 'floating' ? 'cursor-grab active:cursor-grabbing select-none' : ''
        }`}
      >
        <div className="min-w-0 flex items-center gap-2">
          {prefs.mode === 'floating' && (
            <Move className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 truncate">
                Admin Control Rail
              </p>
              <span className="px-1.5 py-0.5 border border-neutral-300 bg-white text-[9px] font-mono uppercase text-neutral-700">
                {prefs.mode === 'pinned' ? `Pinned ${prefs.dockSide}` : 'Floating'}
              </span>
            </div>
            <h3 className="text-xs font-serif font-semibold text-neutral-900 truncate">
              AI Assistant, Documents &amp; Recusals
            </h3>
          </div>
        </div>

        {/* Ergonomic Rail Controls */}
        <div
          className="flex items-center gap-1 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {prefs.mode === 'pinned' && (
            <button
              type="button"
              onClick={() =>
                setPrefs((prev) => ({
                  ...prev,
                  dockSide: prev.dockSide === 'right' ? 'left' : 'right',
                }))
              }
              className="p-1.5 border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-700 hover:text-neutral-900 transition-colors"
              title={
                prefs.dockSide === 'right'
                  ? 'Dock Rail to Left Side'
                  : 'Dock Rail to Right Side'
              }
            >
              {prefs.dockSide === 'right' ? (
                <PanelLeft className="w-3.5 h-3.5" />
              ) : (
                <PanelRight className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleFloat}
            className={`inline-flex items-center gap-1 px-2 py-1.5 border text-[10px] font-mono uppercase transition-colors ${
              prefs.mode === 'floating'
                ? 'bg-neutral-900 text-white border-neutral-900'
                : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-900'
            }`}
            title={
              prefs.mode === 'floating'
                ? 'Pin back into side workspace rail'
                : 'Undock into a movable floating panel'
            }
          >
            {prefs.mode === 'floating' ? (
              <>
                <Pin className="w-3 h-3" />
                <span>Pin</span>
              </>
            ) : (
              <>
                <Move className="w-3 h-3" />
                <span>Move</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetLayout}
            className="p-1.5 border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-700 hover:text-neutral-900 transition-colors"
            title="Reset Rail Width & Position"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setPrefs((prev) => ({ ...prev, mode: 'collapsed' }))}
            className="p-1.5 border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-700 hover:text-neutral-900 transition-colors"
            title="Collapse Rail"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Module Switcher Tabs */}
      <div className="grid grid-cols-3 border-b border-neutral-200 text-xs font-mono shrink-0 bg-white">
        <button
          type="button"
          onClick={() => setPrefs((prev) => ({ ...prev, module: 'ai' }))}
          className={`py-2.5 px-2 text-center border-r border-neutral-200 transition-colors inline-flex items-center justify-center gap-1.5 ${
            prefs.module === 'ai'
              ? 'bg-neutral-900 text-white'
              : 'bg-white text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          <Bot className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">AI Copilot</span>
        </button>

        <button
          type="button"
          onClick={() => setPrefs((prev) => ({ ...prev, module: 'docs' }))}
          className={`py-2.5 px-2 text-center border-r border-neutral-200 transition-colors inline-flex items-center justify-center gap-1.5 ${
            prefs.module === 'docs'
              ? 'bg-neutral-900 text-white'
              : 'bg-white text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Documents</span>
        </button>

        <button
          type="button"
          onClick={() => setPrefs((prev) => ({ ...prev, module: 'overrides' }))}
          className={`py-2.5 px-2 text-center transition-colors inline-flex items-center justify-center gap-1 ${
            prefs.module === 'overrides'
              ? 'bg-neutral-900 text-white'
              : 'bg-white text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Recusals</span>
          {pendingRecusalCount > 0 && (
            <span
              className={`px-1 py-0.2 text-[10px] font-bold ${
                prefs.module === 'overrides'
                  ? 'bg-white text-neutral-900'
                  : 'bg-neutral-900 text-white'
              }`}
            >
              {pendingRecusalCount}
            </span>
          )}
        </button>
      </div>

      {/* Scrollable Module Body */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-white">
        {renderContent(prefs.module)}
      </div>

      {/* Subtle Footer Hint */}
      <div className="px-3 py-1.5 border-t border-neutral-200 bg-neutral-50 flex items-center justify-between text-[10px] font-mono text-neutral-500 shrink-0">
        <span>
          {prefs.mode === 'pinned'
            ? 'Drag inner border to resize · Double-click to reset'
            : 'Drag header bar to pan · Drag corner to resize'}
        </span>
        <span>
          {prefs.mode === 'pinned'
            ? `${prefs.pinnedWidth}px`
            : `${prefs.floatWidth}×${prefs.floatHeight}`}
        </span>
      </div>
    </>
  );

  // FLOATING / MOVABLE MODE
  if (prefs.mode === 'floating') {
    return (
      <aside
        aria-label="Floating Admin Control Rail"
        style={{
          left: `${prefs.floatX}px`,
          top: `${prefs.floatY}px`,
          width: `${prefs.floatWidth}px`,
          height: `${prefs.floatHeight}px`,
        }}
        className={`fixed z-[45] bg-white border-2 border-neutral-900 shadow-2xl flex flex-col ${
          isInteracting ? 'ring-2 ring-neutral-900/20' : ''
        }`}
      >
        {railInner}

        {/* Corner Resize Handle */}
        <div
          onPointerDown={(e) => startDrag('float-resize', e)}
          title="Drag to resize panel"
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 text-neutral-400 hover:text-neutral-900"
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
            <path d="M11 1L1 11M11 5L5 11M11 9L9 11" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </aside>
    );
  }

  // PINNED DOCKED WORKSPACE RAIL (Desktop side-by-side sticky pane + mobile slide-over below navbar)
  return (
    <>
      {/* Desktop Sticky Pinned Pane with Drag-to-Resize Splitter */}
      <div
        className={`hidden lg:flex sticky top-[98px] h-[calc(100vh-98px)] shrink-0 z-20 bg-white ${
          prefs.dockSide === 'right' ? 'flex-row' : 'flex-row-reverse'
        }`}
      >
        {/* Interactive Splitter Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize Admin Control Rail"
          onPointerDown={(e) => startDrag('pin-resize', e)}
          onDoubleClick={() => setPrefs((prev) => ({ ...prev, pinnedWidth: 400 }))}
          title="Drag horizontally to resize rail (double-click to reset)"
          className={`w-2.5 cursor-col-resize flex items-center justify-center bg-neutral-100 hover:bg-neutral-200 transition-colors border-neutral-300 shrink-0 group ${
            prefs.dockSide === 'right' ? 'border-l border-r' : 'border-r border-l'
          } ${isInteracting ? 'bg-neutral-900 text-white' : 'text-neutral-400 hover:text-neutral-900'}`}
        >
          <GripVertical className="w-3 h-3" />
        </div>

        <aside
          aria-label="Pinned Admin Control Rail"
          style={{ width: `${prefs.pinnedWidth}px` }}
          className="h-full bg-white flex flex-col overflow-hidden"
        >
          {railInner}
        </aside>
      </div>

      {/* Tablet / Mobile Drawer (Positioned cleanly BELOW the sticky Navbar) */}
      <aside
        aria-label="Admin Control Rail"
        className="lg:hidden fixed top-[98px] right-0 z-[45] h-[calc(100vh-98px)] w-full sm:w-[420px] bg-white border-l-2 border-neutral-900 shadow-2xl flex flex-col"
      >
        {railInner}
      </aside>
    </>
  );
};
