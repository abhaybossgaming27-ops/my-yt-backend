const express = require('express');
const cors = require('cors');

const app = express();

const PORT = process.env.PORT || 3000;
const COBALT_API_URL = 'https://api.cobalt.tools/api/json';

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept']
}));

app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
    res.json({
        ok: true,
        message: 'YT backend is running'
    });
});

app.post('/api/json', async (req, res) => {
    try {
        const {
            url,
            vQuality,
            filenamePattern,
            isAudioOnly,
            aFormat
        } = req.body;

        if (!url) {
            return res.status(400).json({
                error: 'url is required'
            });
        }

        const payload = {
            url,
            vQuality: vQuality || '1080',
            filenamePattern: filenamePattern || 'classic',
            isAudioOnly: Boolean(isAudioOnly),
            aFormat: aFormat || 'best'
        };

        const cobaltResponse = await fetch(COBALT_API_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0'
            },
            body: JSON.stringify(payload)
        });

        const text = await cobaltResponse.text();

        let data;
        try {
            data = JSON.parse(text);
        } catch (error) {
            return res.status(502).json({
                error: 'Invalid response from Cobalt API',
                details: text
            });
        }

        if (!cobaltResponse.ok) {
            return res.status(cobaltResponse.status).json({
                error: 'Cobalt API request failed',
                details: data
            });
        }

        return res.json(data);

    } catch (error) {
        console.error('Backend Error:', error);

        return res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
