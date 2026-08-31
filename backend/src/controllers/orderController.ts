import { Request, Response } from "express";
import { db } from "../prisma/db";

export const getOrders = async (_req: Request, res: Response) => {
    try {

        const orders = await db.orm.public.Order.select(
            "id",
            "customerName",
            "phone",
            "wilaya",
            "address",
            "note",
            "status",
            "createdAt"
        )
        .all();

        res.json({
            success: true,
            orders,
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetrch products",
        });
    }
};