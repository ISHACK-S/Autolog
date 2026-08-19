const express = require('express');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const path = require('path');

// Load .env from project root if present
dotenv.config({ path: path.resolve(__dirname, '.env') });

const webhookHandler = require('./webhookHandler');
const axios = require('axios');

const app = express();

// Parse JSON bodies
app.use(bodyParser.json({ limit: '1mb' }));

// POST /webhook - GitHub App webhook endpoint
app.post('/webhook', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || Object.keys(payload).length === 0) {
      // payload missing
      return res.status(400).json({ ok: false, error: 'Missing webhook payload' });
    }

    // Pass payload to modular handler and return its structured response
    const result = await webhookHandler(payload);
    return res.status(200).json(result);
  } catch (err) {
    console.error('Error handling webhook:', err);
    return res.status(500).json({ ok: false, error: 'Internal Server Error' });
  }
});

app.get('/test-gemini', async (req, res) => {  try {    const ai = require('./ai');    const result = await ai.generateReleaseNotes({      repoName: 'LogSmite',      commits: [        { message: 'feat: added webhook integration' },        { message: 'fix: resolved README update bug' }      ],      changedFiles: [        'server.js',        'webhookHandler.js'      ]    });    res.json({      ok: true,      result    });  } catch (err) {    console.error(err);    res.status(500).json({      ok: false,      error: err.message    });  }});

// Export the app for testing or server startup
module.exports = app;

// If this file is run directly, start the server
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`GitHub App webhook server listening on port ${port}`);
  });
}
