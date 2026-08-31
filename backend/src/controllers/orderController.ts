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

const getProduct = async (productId: number) => {
  return await db.orm.public.Product
    .select(
      "id",
      "name",
      "price",
      "stock",
      "isAvailable"
    )
    .where({ id: productId })
    .first();
};

export const createOrder = async (req: Request, res: Response) => {
  try {
    const {
      customerName,
      phone,
      wilaya,
      address,
      note,
      items,
    } = req.body;

    if (
      !customerName ||
      !phone ||
      !wilaya ||
      !address ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer information and items are required",
      });
    }

    let totalPrice = 0;

    const orderItems = [];

    for (const item of items) {
      const product = await getProduct(Number(item.productId));

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.productId} not found`,
        });
      }

      if (!product.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is currently unavailable`,
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid quantity",
        });
      }

      if (quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${product.name}`,
        });
      }

      const subtotal = Number(product.price) * quantity;

      totalPrice += subtotal;

      orderItems.push({
        productId: product.id,
        quantity,
        unitPrice: product.price,
        subtotal,
      });
    }

    // Order creation will be added here.

    return res.status(201).json({
      success: true,
      message: "Order validated successfully",
      totalPrice,
      items: orderItems,
    });
  } catch (error) {
    console.error("Error creating order:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};