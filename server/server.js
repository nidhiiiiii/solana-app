const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Sample charging station data (based on the JSON file)
const chargePoints = [
  {
    code: "BERSTD34",
    name: "3.3kW Charger",
    no_of_connectors: 2,
    location: {
      city: "Bengaluru",
      address: "12 MG Road, Bengaluru, KA",
      latitude: 12.9716,
      longitude: 77.5946
    },
    status: "active",
    pricing: {
      time_based: { rate: 2.0, unit: "INR_per_min" },
      energy_based: { rate: 19.0, unit: "INR_per_kWh" }
    },
    connectors: [
      { id: "C1", type: "Type-2 AC", power_kw: 3.3, status: "available" },
      { id: "C2", type: "Type-2 AC", power_kw: 3.3, status: "occupied" }
    ]
  },
  {
    code: "DELHINR12",
    name: "7.4kW Charger",
    no_of_connectors: 1,
    location: {
      city: "New Delhi",
      address: "Sector 18, Dwarka, New Delhi, DL",
      latitude: 28.6139,
      longitude: 77.2090
    },
    status: "active",
    pricing: {
      time_based: { rate: 2.5, unit: "INR_per_min" },
      energy_based: { rate: 20.0, unit: "INR_per_kWh" }
    },
    connectors: [
      { id: "C1", type: "CCS2 DC", power_kw: 7.4, status: "available" }
    ]
  },
  {
    code: "MUMBAI45",
    name: "11kW Charger",
    no_of_connectors: 2,
    location: {
      city: "Mumbai",
      address: "Andheri East, Mumbai, MH",
      latitude: 19.0760,
      longitude: 72.8777
    },
    status: "maintenance",
    pricing: {
      time_based: { rate: 1.5, unit: "INR_per_min" },
      energy_based: { rate: 17.0, unit: "INR_per_kWh" }
    },
    connectors: [
      { id: "C1", type: "Type-2 AC", power_kw: 11, status: "maintenance" },
      { id: "C2", type: "Type-2 AC", power_kw: 11, status: "maintenance" }
    ]
  },
  {
    code: "CHENNAI88",
    name: "22kW Dual Port Charger",
    no_of_connectors: 2,
    location: {
      city: "Chennai",
      address: "OMR Road, Chennai, TN",
      latitude: 13.0827,
      longitude: 80.2707
    },
    status: "active",
    pricing: {
      time_based: { rate: 3.0, unit: "INR_per_min" },
      energy_based: { rate: 21.5, unit: "INR_per_kWh" }
    },
    connectors: [
      { id: "C1", type: "CCS2 DC", power_kw: 22, status: "available" },
      { id: "C2", type: "CHAdeMO DC", power_kw: 22, status: "occupied" }
    ]
  },
  {
    code: "HYDPLX09",
    name: "DC Fast Charger 30kW",
    no_of_connectors: 1,
    location: {
      city: "Hyderabad",
      address: "Banjara Hills, Hyderabad, TS",
      latitude: 17.3850,
      longitude: 78.4867
    },
    status: "offline",
    pricing: {
      time_based: { rate: 3.5, unit: "INR_per_min" },
      energy_based: { rate: 22.0, unit: "INR_per_kWh" }
    },
    connectors: [
      { id: "C1", type: "CCS2 DC", power_kw: 30, status: "offline" }
    ]
  }
];

// Active charging sessions
let activeSessions = [];

// API Routes
app.get('/api/charge-points', (req, res) => {
  res.json({ charge_points: chargePoints });
});

app.get('/api/charge-points/:code', (req, res) => {
  const chargePoint = chargePoints.find(cp => cp.code === req.params.code);
  if (!chargePoint) {
    return res.status(404).json({ error: 'Charge point not found' });
  }
  res.json(chargePoint);
});

app.get('/api/sessions', (req, res) => {
  res.json({ sessions: activeSessions });
});

app.post('/api/sessions/start', (req, res) => {
  const { chargePointCode, connectorId, userId } = req.body;
  
  const chargePoint = chargePoints.find(cp => cp.code === chargePointCode);
  if (!chargePoint) {
    return res.status(404).json({ error: 'Charge point not found' });
  }

  const connector = chargePoint.connectors.find(c => c.id === connectorId);
  if (!connector || connector.status !== 'available') {
    return res.status(400).json({ error: 'Connector not available' });
  }

  const session = {
    id: uuidv4(),
    chargePointCode,
    connectorId,
    userId,
    startTime: new Date().toISOString(),
    status: 'charging',
    energyConsumed: 0,
    duration: 0,
    depointsEarned: 0,
    cost: 0
  };

  activeSessions.push(session);
  
  // Update connector status
  connector.status = 'occupied';
  
  // Emit session started event
  io.emit('sessionStarted', session);
  
  res.json(session);
});

app.post('/api/sessions/:sessionId/stop', (req, res) => {
  const { sessionId } = req.params;
  const session = activeSessions.find(s => s.id === sessionId);
  
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  // Calculate final values
  const endTime = new Date();
  const startTime = new Date(session.startTime);
  const duration = Math.floor((endTime - startTime) / 1000); // seconds
  
  // Simulate energy consumption (random between 5-50 kWh)
  const energyConsumed = Math.random() * 45 + 5;
  
  // Calculate DePoints (1 DePoint per kWh)
  const depointsEarned = Math.floor(energyConsumed);
  
  // Calculate cost based on energy consumed
  const chargePoint = chargePoints.find(cp => cp.code === session.chargePointCode);
  const cost = energyConsumed * chargePoint.pricing.energy_based.rate;

  // Update session
  session.endTime = endTime.toISOString();
  session.status = 'completed';
  session.duration = duration;
  session.energyConsumed = energyConsumed;
  session.depointsEarned = depointsEarned;
  session.cost = cost;

  // Update connector status
  const connector = chargePoint.connectors.find(c => c.id === session.connectorId);
  connector.status = 'available';

  // Emit session completed event
  io.emit('sessionCompleted', session);
  
  res.json(session);
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send current active sessions to new client
  socket.emit('activeSessions', activeSessions);

  // Simulate real-time charging updates
  const updateInterval = setInterval(() => {
    activeSessions.forEach(session => {
      if (session.status === 'charging') {
        // Update energy consumption and duration
        const now = new Date();
        const startTime = new Date(session.startTime);
        const duration = Math.floor((now - startTime) / 1000);
        
        // Simulate energy consumption (0.1-0.5 kWh per minute)
        const energyRate = 0.1 + Math.random() * 0.4;
        const newEnergyConsumed = session.energyConsumed + (energyRate / 60);
        
        session.duration = duration;
        session.energyConsumed = newEnergyConsumed;
        session.depointsEarned = Math.floor(newEnergyConsumed);
        
        // Emit update
        socket.emit('sessionUpdate', session);
      }
    });
  }, 1000); // Update every second

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    clearInterval(updateInterval);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready for connections`);
});

