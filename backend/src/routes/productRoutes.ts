import { Router } from "express";
import { getProducts, createProduct, getProductById, updateProduct } from "../controllers/productController";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.put("/:id", updateProduct);

export default router;