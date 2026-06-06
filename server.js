const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Main Download API Endpoint
app.post('/api/download', async (req, res) => {
    const { url, vQuality, isAudioOnly } = req.body;

    if (!url) {
        return res.status(400).json({ error: "URL is required" });
    }

    try {
        // Cobalt API backup engine with rotation mechanism
        const apiEndpoints = [
            'https://api.cobalt.tools/api/json',
            'https://co.wuk.sh/api/json'
        ];
        
        let apiResponse;
        let lastError;

        // Try different API endpoints if one fails
        for (const endpoint of apiEndpoints) {
            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        url: url,
                        vQuality: vQuality || '1080',
                        filenamePattern: 'classic',
                        isAudioOnly: !!isAudioOnly,
                        aFormat: isAudioOnly ? 'mp3' : 'best'
                    })
                });

                if (response.ok) {
                    apiResponse = await response.json();
                    break; 
                }
            } catch (err) {
                lastError = err;
            }
        }

        if (apiResponse && apiResponse.url) {
            return res.json({ url: apiResponse.url, status: 'success' });
        } else {
            throw new Error(lastError || "All backend streaming engines are busy.");
        }

    } catch (error) {
        console.error("Backend Error:", error);
        res.status(500).json({ error: "Server error. Please try again later." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));