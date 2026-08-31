import { Request, Response } from "express";
import { db } from "../prisma/db";

type OrderItemData = {
  productId: number;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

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

    const orderItems: OrderItemData[] = [];

    for (const item of items) {
      const product = await getProduct(Number(item.productId));

      // Verify if the product exist in the DB
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.productId} not found`,
        });
      }

      // Verify if the product is Available
      if (!product.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is currently unavailable`,
        });
      }

      const quantity = Number(item.quantity);

      // Validate the Quantity input
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid quantity",
        });
      }

      // Verify that the quantity is available
      if (quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${product.name}`,
        });
      }

      const unitPrice = Number(product.price);
      const subtotal = unitPrice * quantity;

      totalPrice += subtotal;

      orderItems.push({
        productId: product.id,
        quantity,
        unitPrice,
        subtotal,
      });
    }

    // Database Transaction (tx)
    // Think of a database transaction as:
    // "Do all of these database operations together. Either everything succeeds, or none of it is saved."
    const order = await db.transaction(async (tx) => {
        const newOrder = await tx.orm.public.Order.create({
            customerName,
            phone,
            wilaya,
            address,
            note: note || null,
            status: "NEW",
            totalPrice: String(totalPrice),
        });

        // We added String() because in the database schema the type is 'numeric'
        for (const item of orderItems) {
            await tx.orm.public.OrderItem.create({
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: String(item.unitPrice),
            subtotal: String(item.subtotal),
            });

            const product = await tx.orm.public.Product
            .where({ id: item.productId })
            .first();

            if (product) {
            await tx.orm.public.Product
                .where({ id: item.productId })
                .update({
                stock: product.stock - item.quantity,
                });
            }
        }

    return newOrder;
    });

    return res.status(201).json({
        success: true,
        message: "Order created successfully",
        order,
        });

  } catch (error) {
    console.error("Error creating order:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};