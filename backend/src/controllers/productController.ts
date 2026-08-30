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
            message: "Failed to fetrch products",
        });
    }
  
};