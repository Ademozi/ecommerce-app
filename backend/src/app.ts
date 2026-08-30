import express = require('express');
import cors = require('cors');
import productRoutes from "./routes/productRoutes";

const app = express();

app.use(cors());
app.use(express.json());

// request not used
app.get('/', (_req, res) => {
    res.send('Online Shop API is running !');
});

app.use("/api/products", productRoutes);

export default app;