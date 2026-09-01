// Import types for TypeScript
import { Request, Response } from "express";
import { db } from "../prisma/db";

export const getProducts = async (_req: Request, res: Response) => {
    try {
        const products = await db.orm.public.Product
            .select(
                "id",
                "name",
                "description",
                "price",
                "stock",
                "imageUrl",
                "isAvailable",
                "categoryId"
            )
            .all();

        res.json({
            success: true,
            products,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
        });
    }
  
};

export const createProduct = async (req: Request, res: Response) => {
    try {
        const {
            name,
            description,
            price,
            stock,
            imageUrl,
            categoryId,
        } = req.body;

        const products = await db.orm.public.Product.create({
            name,
            description,
            price,
            stock,
            imageUrl,
            categoryId,
        });

        res.status(201).json({
            success: true,
            products,
        });
    } catch (error) {
        console.error("Error creating product:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create product",
        });
    }
};

// Find a product by its ID
export const getProductById = async (req: Request, res: Response) => {
    try {
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await db.orm.public.Product
            .select(
                "id",
                "name",
                "description",
                "price",
                "stock",
                "imageUrl",
                "isAvailable",
                "categoryId"
            )
            .where({ id: productId })
            .first();

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found",
                });
            }

            return res.json({
                success: true,
                product,
            });

    } catch (error) {

        console.error("Error fetching product:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch product"
        });
    }
};

// Update a product
export const updateProduct = async (req: Request, res: Response) => {
    try {
        
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
        }

        const existingProduct = await db.orm.public.Product
            .where({ id: productId })
            .first();

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        const {
            name,
            description,
            price,
            stock,
            imageUrl,
            isAvailable,
            categoryId,
        } = req.body

        const product = await db.orm.public.Product
            .where({ id: productId })
            .update({
                name,
                description,
                price,
                stock,
                imageUrl,
                isAvailable,
                categoryId,
            });

        return res.json({
            success: true,
            message: "Product updated successfully",
            product,
        });

    } catch (error) {

        console.error("Error fetching product:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch product"
        });
    }
};

// Delete a product by id
export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
        }

        const existingProduct = await db.orm.public.Product
            .where({ id: productId })
            .first();

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        await db.orm.public.Product
            .where({ id: productId })
            .delete();

        return res.json({
            success: true,
            message: "Product deleted successfully",
        });

    } catch (error) {
        console.error("Error deleting product:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete product",
        });
    }
};