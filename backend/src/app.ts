import express = require('express');
import cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Online Shop API is running !');
});

export default app;