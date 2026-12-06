import "server-only";
import mongoose from "mongoose";

import connectDB from "@/lib/mogodb";
import Product from "@/models/Porduct";
import { productQuerySchema } from "@/lib/validations/product";
import { z } from "zod";

type ProductQuery = z.infer<typeof productQuerySchema>;

export async function getProducts(params: ProductQuery) {
  await connectDB();

  const { search, category, subCategory, page, limit, sort } = params;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
    ];
  }

  if (category) filter.category = category;
  if (subCategory) filter.subCategory = subCategory;

  const sortOptions: Record<string, 1 | -1> =
    sort === "price-asc"
      ? { price: 1 }
      : sort === "price-desc"
        ? { price: -1 }
        : sort === "rating"
          ? { rating: -1 }
          : { createdAt: -1 };

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}


export async function getProductById(id: string) {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("INVALID_ID");
  }

  const product = await Product.findOne({
    _id: id,
    isActive: true,
  }).lean();

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  return product;
}