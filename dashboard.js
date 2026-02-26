const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 1754;

app.use(express.json());

// Serve static files (for a simple frontend)
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint to get current config
app.get('/api/config', (req, res) => {
  try {
    const config = require('./config.json');
    res.json(config);
  } catch (e) {
    res.json({});
  }
});

// Endpoint to update config
app.post('/api/config', (req, res) => {
  const config = req.body;
  fs.writeFileSync(path.join(__dirname, 'config.json'), JSON.stringify(config, null, 2));
  res.json({ success: true });
});

// Endpoint to get current bot status (for dashboard)
app.get('/api/status', (req, res) => {
  // Try to get current state from memory if possible
  let status = {
    details: '',
    state: '',
    time: '',
    asset: '',
  };
  try {
    // Read config for displayName and link
    const config = require('./config.json');
    status.details = config.displayName || '';
    status.link = config.link || '';
  } catch (e) {}
  // Try to read from a status.json file if exists (to be updated by bot)
  try {
    const s = JSON.parse(fs.readFileSync(path.join(__dirname, 'status.json')));
    status = { ...status, ...s };
  } catch (e) {}
  res.json(status);
});

app.listen(PORT, () => {
  console.log(`Web dashboard running at http://localhost:${PORT}`);
});
