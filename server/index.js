require('dotenv').config();
const express = require('express');
const app = express();
const PORT = 5000;

const db = require('./db');

app.get('/', (req, res) => {
    res.send('Backend is working!');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
