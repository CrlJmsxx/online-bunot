const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// In-memory storage (replace with a database in production)
let names = [
    "Carl", "Kean", "Rich", "CJ", "Harold", "Dexter", "Lance",
    "Bernadeth", "Camille", "Sheen", "Airies", "Marlee"
];

let pickedNames = [];

// API Endpoints
app.get('/api/names', (req, res) => {
    res.json({ names, pickedNames });
});

app.post('/api/pick', (req, res) => {
    if (names.length === 0) {
        return res.status(400).json({ error: 'No names left to pick' });
    }
    
    const randomIndex = Math.floor(Math.random() * names.length);
    const pickedName = names.splice(randomIndex, 1)[0];
    pickedNames.push(pickedName);
    
    res.json({ 
        pickedName,
        remaining: names.length,
        message: 'Name picked successfully' 
    });
});

app.post('/api/reset', (req, res) => {
    // Reset to default names
    names = [
        "Carl", "Kean", "Rich", "CJ", "Harold", "Dexter", "Lance",
        "Bernadeth", "Camille", "Sheen", "Airies", "Marlee"
    ];
    pickedNames = [];
    
    res.json({ 
        message: 'All names have been reset',
        names,
        pickedNames
    });
});

// Serve the main HTML file
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
