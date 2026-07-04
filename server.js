'use strict';

/**
 * Custom CAP server bootstrap.
 * CAP picks this file up automatically. We only add one thing on top of the
 * default server: a WebSocket endpoint on /ws for live occupancy updates.
 * (Behind SAP BTP AppRouter, enable `websockets: true` on the backend route.)
 */
const cds = require('@sap/cds');
const { WebSocketServer } = require('ws');
const hub = require('./srv/lib/hub');

cds.on('listening', ({ server }) => {
  const wss = new WebSocketServer({ server, path: '/ws' });
  hub.attach(wss);
  cds.log('websocket').info('Live-update hub listening on /ws');
});

module.exports = cds.server;
