import { useEffect } from 'react';
import { WS_PATH } from '../config';
import { useApp } from '../store';
import type { OccupancyEvent, ParkingSpot } from '../types/parking';

type WsMessage =
  | { type: 'spot.updated'; data: { spot: ParkingSpot; event: OccupancyEvent } }
  | { type: 'layout.updated'; data: unknown }
  | { type: 'layout.published'; data: { versionNumber: number } };

/** Connects once per app lifetime; reconnects with exponential backoff. */
export function useLiveUpdates(): void {
  useEffect(() => {
    let socket: WebSocket | null = null;
    let alive = true;
    let attempt = 0;

    const connect = () => {
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      socket = new WebSocket(`${proto}://${location.host}${WS_PATH}`);

      socket.onopen = () => {
        attempt = 0;
        useApp.getState().setWsConnected(true);
      };
      socket.onmessage = (e) => handleMessage(JSON.parse(e.data) as WsMessage);
      socket.onclose = () => {
        useApp.getState().setWsConnected(false);
        if (!alive) return;
        const delay = Math.min(1000 * 2 ** attempt++, 10_000);
        setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      alive = false;
      socket?.close();
    };
  }, []);
}

function handleMessage(msg: WsMessage): void {
  const s = useApp.getState();
  switch (msg.type) {
    case 'spot.updated': {
      // In designer mode local geometry edits win; status updates are still safe to merge.
      const { spot, event } = msg.data;
      s.patchSpot({
        ID: spot.ID,
        status: spot.status,
        lastChangedAt: spot.lastChangedAt,
        lastChangedBy: spot.lastChangedBy,
      });
      s.pushEvent(event);
      break;
    }
    case 'layout.updated':
    case 'layout.published':
      // Don't clobber unsaved designer edits; everyone else refreshes.
      if (s.mode !== 'designer') void s.loadAll();
      break;
  }
}
