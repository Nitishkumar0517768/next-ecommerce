import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/services/product.service";
import { productQuerySchema } from "@/lib/validations/product";

export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const validatedParams = productQuerySchema.parse(searchParams);

    const result = await getProducts(validatedParams);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("GET products error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}