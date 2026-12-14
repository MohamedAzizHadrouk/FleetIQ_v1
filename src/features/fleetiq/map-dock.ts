import type L from 'leaflet';

/** Measure the shared dock, which contains the fleet list, detail view or map tools.
 * When a mobile panel covers the map, centre behind it for the return to the map. */
export function leftPanelCoveredWidth(map: L.Map): number {
  const bounds = map.getContainer().getBoundingClientRect();
  const panel = document.querySelector('[data-left-panel]')?.getBoundingClientRect();
  const inset = panel?.width ? Math.max(0, panel.right - bounds.left) : 0;
  return bounds.width - inset > 180 ? inset : 0;
}

// TripReplay uses this name when the vehicle card is visible.
export const cardCoveredWidth = leftPanelCoveredWidth;

