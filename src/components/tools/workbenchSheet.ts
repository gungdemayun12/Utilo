import { useSyncExternalStore } from "react";

type WorkbenchSheetState = {
  open: boolean;
  stickyCount: number;
};

let sheetState: WorkbenchSheetState = { open: false, stickyCount: 0 };
const sheetListeners = new Set<() => void>();

function updateSheetState(patch: Partial<WorkbenchSheetState>) {
  sheetState = { ...sheetState, ...patch };
  sheetListeners.forEach((listener) => listener());
}

function subscribeSheet(listener: () => void) {
  sheetListeners.add(listener);
  return () => {
    sheetListeners.delete(listener);
  };
}

function getSheetSnapshot() {
  return sheetState;
}

export function useWorkbenchSheetState() {
  return useSyncExternalStore(
    subscribeSheet,
    getSheetSnapshot,
    getSheetSnapshot,
  );
}

export function openWorkbenchSheet() {
  if (!sheetState.open) updateSheetState({ open: true });
}

export function closeWorkbenchSheet() {
  if (sheetState.open) updateSheetState({ open: false });
}

export function registerWorkbenchStickyBar() {
  updateSheetState({ stickyCount: sheetState.stickyCount + 1 });
  return () => {
    updateSheetState({
      stickyCount: Math.max(0, sheetState.stickyCount - 1),
    });
  };
}

export function resetWorkbenchSheet() {
  if (sheetState.open || sheetState.stickyCount !== 0) {
    updateSheetState({ open: false, stickyCount: 0 });
  }
}
