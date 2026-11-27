const express = require('express');
function createApp() {
  const app = express();
  app.get('/health', (req, res) => res.json({
    estado: 'ok', revision: process.env.BUILD_SHA || 'local'
  }));
  return app;
}
module.exports = { createApp };
