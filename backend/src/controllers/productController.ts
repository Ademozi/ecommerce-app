// Import types for TypeScript
import { Request, Response } from "express";

export const getProducts = async (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Products endpoint is working",
    products: [],
  });
};