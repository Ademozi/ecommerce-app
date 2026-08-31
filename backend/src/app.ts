import express = require('express');
import cors = require('cors');
import productRoutes from "./routes/productRoutes";
import categoryRoutes from "./routes/categoryRoutes"
import orderRoutes from "./routes/orderRoutes"


const app = express();

app.use(cors());
app.use(express.json());

// request not used
app.get('/', (_req, res) => {
    res.send('Online Shop API is running !');
});

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

export default app;