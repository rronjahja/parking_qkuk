'use strict';

/**
 * Tiny WebSocket hub. All connected clients (visitor + monitor apps)
 * receive every broadcast; messages are read-only notifications, so no
 * per-client authorization is required for the MVP.
 */
const clients = new Set();

/** Attach the hub to a `ws` WebSocketServer instance. */
function attach(wss) {
  wss.on('connection', (socket) => {
    clients.add(socket);
    socket.on('close', () => clients.delete(socket));
    socket.on('error', () => clients.delete(socket));
  });
}

/** Broadcast a typed JSON message to every connected client. */
function broadcast(type, data) {
  const message = JSON.stringify({ type, data, ts: Date.now() });
  for (const socket of clients) {
    if (socket.readyState === socket.OPEN) socket.send(message);
  }
}

module.exports = { attach, broadcast };
