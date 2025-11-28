const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

let sensorData = [];

// endpoint datos
app.post('/api/data', (req, res) => {
  const { temperatura, humedad } = req.body;
  
  if (temperatura === undefined || humedad === undefined) {
    return res.status(400).json({ error: 'Faltan datos de temperatura o humedad' });
  }

  const dataPoint = {
    temperatura: parseFloat(temperatura),
    humedad: parseFloat(humedad),
    timestamp: new Date().toISOString(),
    time: new Date().toLocaleTimeString('es-ES')
  };

  sensorData.push(dataPoint);

  // mantener últimos 100
  if (sensorData.length > 100) {
    sensorData = sensorData.slice(-100);
  }

  console.log('Datos recibidos:', dataPoint);
  res.json({ success: true, data: dataPoint });
});

// endpoint todos datos
app.get('/api/data', (req, res) => {
  res.json(sensorData);
});

// endpoint ultimo dato
app.get('/api/latest', (req, res) => {
  const latest = sensorData.length > 0 ? sensorData[sensorData.length - 1] : null;
  res.json(latest);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌱 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📡 Esperando datos del ESP8266 en POST http://localhost:${PORT}/api/data`);
});

