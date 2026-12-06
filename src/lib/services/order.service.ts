import "server-only";
import mongoose from "mongoose";
import connectDB from "@/lib/mogodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Porduct";
import { clearDbCart } from "@/lib/services/cart.service";
import type { CheckoutAddressInput } from "@/lib/validations/order";
import type { OrderDTO, OrderStatus, UserRole } from "@/types";

export function serializeOrder(doc: Record<string, unknown>): OrderDTO {
  const userField = doc.user;
  const serializedUser =
    userField && typeof userField === "object" && "_id" in userField
      ? {
          _id: String((userField as Record<string, unknown>)._id),
          name: String((userField as Record<string, unknown>).name ?? ""),
          email: String((userField as Record<string, unknown>).email ?? ""),
        }
      : String(userField ?? "");

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber ?? ""),
    user: serializedUser,
    items: Array.isArray(doc.items)
      ? doc.items.map((item: Record<string, unknown>) => ({
          product: String(item.product ?? ""),
          name: String(item.name ?? ""),
          image: String(item.image ?? ""),
          price: Number(item.price ?? 0),
          variant: String(item.variant ?? ""),
          quantity: Number(item.quantity ?? 1),
        }))
      : [],
    shippingAddress: {
      name: String((doc.shippingAddress as Record<string, unknown>)?.name ?? ""),
      phone: String((doc.shippingAddress as Record<string, unknown>)?.phone ?? ""),
      address: String((doc.shippingAddress as Record<string, unknown>)?.address ?? ""),
      city: String((doc.shippingAddress as Record<string, unknown>)?.city ?? ""),
      state: String((doc.shippingAddress as Record<string, unknown>)?.state ?? ""),
      postalCode: String(
        (doc.shippingAddress as Record<string, unknown>)?.postalCode ?? ""
      ),
      country: String(
        (doc.shippingAddress as Record<string, unknown>)?.country ?? ""
      ),
    },
    subtotal: Number(doc.subtotal ?? 0),
    shippingFee: Number(doc.shippingFee ?? 0),
    total: Number(doc.total ?? 0),
    paymentMethod: "COD",
    status: String(doc.status ?? "PENDING") as OrderStatus,
    statusHistory: Array.isArray(doc.statusHistory)
      ? doc.statusHistory.map((h: Record<string, unknown>) => ({
          status: String(h.status ?? "PENDING") as OrderStatus,
          changedBy: h.changedBy ? String(h.changedBy) : undefined,
          role: h.role ? (String(h.role) as UserRole) : undefined,
          note: String(h.note ?? ""),
          changedAt: h.changedAt
            ? new Date(String(h.changedAt)).toISOString()
            : new Date().toISOString(),
        }))
      : [],
    deliveredAt: doc.deliveredAt
      ? new Date(String(doc.deliveredAt)).toISOString()
      : null,
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randPart}`;
}

export async function createOrder(
  userId: string,
  shippingAddress: CheckoutAddressInput
): Promise<OrderDTO> {
  await connectDB();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new Error("EMPTY_CART");
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product) {
      throw new Error("PRODUCT_UNAVAILABLE");
    }
    if (product.stock < item.quantity) {
      throw new Error(`OUT_OF_STOCK:${product.name}`);
    }
    orderItems.push({
      product: new mongoose.Types.ObjectId(String(product._id)),
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      variant: item.variant ?? "",
      quantity: item.quantity,
    });
  }

  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] =
    [];

  try {
    for (const item of orderItems) {
      const res = await Product.updateOne(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } }
      );

      if (res.modifiedCount === 0) {
        throw new Error(`OUT_OF_STOCK:${item.name}`);
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (err) {
    for (const d of decremented) {
      await Product.updateOne(
        { _id: d.productId },
        { $inc: { stock: d.quantity } }
      );
    }
    throw err;
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingFee;

  const created = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
    deliveredAt: null,
  });

  await clearDbCart(userId);

  return serializeOrder(created.toObject() as unknown as Record<string, unknown>);
}

export async function getOrderByIdForViewer(
  orderId: string,
  viewerId: string,
  isAdmin: boolean
): Promise<OrderDTO | null> {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }

  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  if (!doc) return null;

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? String((doc.user as unknown as Record<string, unknown>)._id)
      : String(doc.user);

  if (!isAdmin && ownerId !== viewerId) {
    return null;
  }

  return serializeOrder(doc as unknown as Record<string, unknown>);
}
