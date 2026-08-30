import { Request, Response } from "express";
import { db } from "../prisma/db";

export const getCategories = async (_req: Request, res: Response) => {
    try {
        const categories = await db.orm.public.Category
            .select("id", "name", "slug")
            .all();

            res.json({
                success: true,
                categories
            });
    } catch (error) {
        console.error("Error fetching categories:", error);

        res.status(500).json({
            success: false,
            message: "failed to fetch categories"
        });
    }
};

export const createCategory = async (req: Request, res: Response) => {
    try {
        const { name, slug } = req.body;

        const category = await db.orm.public.Category.create({
            name, slug,
        });

            res.json({
                success: true,
                category
            });
    } catch (error) {
        console.error("Error fetching categories:", error);

        res.status(500).json({
            success: false,
            message: "failed to fetch categories"
        });
    }
};