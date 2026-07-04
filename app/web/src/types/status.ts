import type { SpotStatus } from './parking';

/** Exactly two statuses: green free, red occupied. Vivid, theme-independent. */
export const STATUS_HEX: Record<SpotStatus, string> = {
  FREE: '#22c55e',
  OCCUPIED: '#ef4444',
};

export const STATUS_COLOR: Record<SpotStatus, number> = {
  FREE: 0x22c55e,
  OCCUPIED: 0xef4444,
};

export const STATUS_LABEL: Record<SpotStatus, string> = {
  FREE: 'E lirë',
  OCCUPIED: 'E zënë',
};
