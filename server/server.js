import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory operational store
const sessions = new Map();
const devices = new Map();

// Helper to get or create session
function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      masterState: null,
      history: [],
      lastActive: Date.now()
    });
  }
  return sessions.get(sessionId);
}

// REST Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: Date.now(), connectedDevices: devices.size });
});

app.get('/api/state/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId);
  res.json({
    state: session.masterState,
    historyCount: session.history.length,
    lastActive: session.lastActive
  });
});

app.post('/api/state/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId);
  session.masterState = req.body.state;
  session.lastActive = Date.now();
  session.history.push({
    timestamp: Date.now(),
    deviceId: req.body.deviceId,
    summary: req.body.summary || 'REST update'
  });
  res.json({ success: true, version: session.masterState?.meta?.version });
});

app.get('/api/devices', (req, res) => {
  res.json({
    devices: Array.from(devices.values())
  });
});

// Create HTTP and WebSocket Server
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const clients = new Map(); // ws -> { deviceId, deviceName, sessionId }

wss.on('connection', (ws) => {
  console.log('[Server] New WebSocket client connected');

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());

      if (msg.type === 'DEVICE_HELLO') {
        const devInfo = msg.payload;
        const requestedSession = devInfo.sessionId || 'default_session';
        devices.set(devInfo.deviceId, devInfo);
        clients.set(ws, {
          deviceId: devInfo.deviceId,
          deviceName: devInfo.deviceName,
          sessionId: requestedSession
        });

        // If the session already has a masterState, send it to the newly joined device
        const session = sessions.get(requestedSession);
        if (session?.masterState && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'STATE_UPDATE',
            senderDeviceId: session.masterState.meta?.lastModifiedByDeviceId || 'server',
            senderDeviceName: session.masterState.meta?.lastModifiedByDeviceName || 'Cloud Server',
            payload: { state: session.masterState },
            timestamp: Date.now()
          }));
        }

        // Broadcast updated device list to everyone
        broadcast({
          type: 'DEVICE_LIST',
          senderDeviceId: 'server',
          senderDeviceName: 'Cloud Server',
          payload: Array.from(devices.values()),
          timestamp: Date.now()
        });
      } else if (msg.type === 'REQUEST_LATEST_STATE') {
        const sId = msg.payload?.sessionId || 'default_session';
        const session = sessions.get(sId);
        if (session?.masterState && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'STATE_UPDATE',
            senderDeviceId: session.masterState.meta?.lastModifiedByDeviceId || 'server',
            senderDeviceName: session.masterState.meta?.lastModifiedByDeviceName || 'Cloud Server',
            payload: { state: session.masterState },
            timestamp: Date.now()
          }));
        }
      } else if (msg.type === 'DEVICE_HEARTBEAT') {
        const client = clients.get(ws);
        if (client && devices.has(client.deviceId)) {
          const d = devices.get(client.deviceId);
          d.lastActive = Date.now();
          if (msg.payload?.networkState) d.networkState = msg.payload.networkState;
        }
      } else if (msg.type === 'STATE_UPDATE') {
        const incomingState = msg.payload.state;
        const sId = incomingState.meta?.sessionId || 'default_session';
        const session = getSession(sId);
        session.masterState = incomingState;
        session.lastActive = Date.now();

        // Broadcast to all OTHER clients
        broadcastExcept(ws, msg);
      } else if (msg.type === 'CONFLICT_TRIGGER') {
        broadcastExcept(ws, msg);
      }
    } catch (err) {
      console.error('[Server] Error handling WS message:', err);
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    if (client) {
      console.log(`[Server] Device disconnected: ${client.deviceName} (${client.deviceId})`);
      if (devices.has(client.deviceId)) {
        const d = devices.get(client.deviceId);
        d.networkState = 'offline';
      }
      clients.delete(ws);

      broadcast({
        type: 'DEVICE_LIST',
        senderDeviceId: 'server',
        senderDeviceName: 'Cloud Server',
        payload: Array.from(devices.values()),
        timestamp: Date.now()
      });
    }
  });
});

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const client of clients.keys()) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

function broadcastExcept(senderWs, msg) {
  const data = JSON.stringify(msg);
  for (const client of clients.keys()) {
    if (client !== senderWs && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n=================================================`);
  console.log(` StateSync Cloud Server running on http://localhost:${PORT}`);
  console.log(` WebSocket server live on ws://localhost:${PORT}`);
  console.log(`=================================================\n`);
});

