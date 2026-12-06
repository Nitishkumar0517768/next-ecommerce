import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/lib/services/product.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_ID") {
        return NextResponse.json(
          { success: false, message: "Invalid product ID" },
          { status: 400 }
        );
      }
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }
    }

    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT() {
  return NextResponse.json(
    { success: false, message: "Authentication required" },
    { status: 401 }
  );
}

export async function PATCH() {
  return NextResponse.json(
    { success: false, message: "Authentication required" },
    { status: 401 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { success: false, message: "Authentication required" },
    { status: 401 }
  );
}
