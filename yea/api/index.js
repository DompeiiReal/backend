// index.js - PlayFab Proxy Server with SessionTicket for Client APIs

const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');

const app = express.Router();
const PORT = 3000;

// Load PlayFab config
const PLAYFAB_TITLE_ID = "19044";

if (!PLAYFAB_TITLE_ID) {
    console.error("ERROR: PLAYFAB_TITLE_ID is required.");
    process.exit(1);
}

app.use(bodyParser.json());

// -------------------------
// Helpers
// -------------------------

// Client-level request (user APIs, using SessionTicket)
async function proxyPlayFabClient(endpoint, body, sessionTicket) {
    try {
        const url = `https://${PLAYFAB_TITLE_ID}.playfabapi.com/${endpoint}`;

        const headers = {
            'Content-Type': 'application/json'
        };

        // Only attach session ticket if provided
        if (sessionTicket) {
            headers['X-Authorization'] = sessionTicket;
        }

        const response = await axios.post(url, body, { headers });
        return response.data;
    } catch (err) {
        return err.response ? err.response.data : { error: err.message };
    }
}


app.use(async (req, res, next) => {
    let sessionTicket;
    if (req.headers['x-sessionticket']) {
        sessionTicket = req.headers['x-sessionticket'];
    } else if (req.body && req.body.SessionTicket) {
        sessionTicket = req.body.SessionTicket;
    }

    const data = await proxyPlayFabClient(req.path, req.body, sessionTicket);
    res.json(data);
});

// -------------------------
// Start server
// -------------------------
module.exports = app;