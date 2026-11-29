import { NextResponse } from "next/server";
import { getFilteredProductsWithPagination, getLiveCategories, findCategoryBySlugOrName, prioritizeAmsotto } from "@/lib/woocommerce";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const min_price = searchParams.get("min_price");
    const max_price = searchParams.get("max_price");
    const sort = searchParams.get("sort") || "newest";
    const search = searchParams.get("search");
    const attribute = searchParams.get("attribute") || undefined;
    const attribute_term = searchParams.get("attribute_term") || undefined;
    const page = searchParams.get("page") || "1";
    const per_page = searchParams.get("per_page") || "12";

    // Determine category ID if filtering by slug
    let categoryId: number | undefined;
    let isPickle = category?.toLowerCase() === "pickle";
    if (category && category !== "all" && category !== "all-products") {
      const categories = await getLiveCategories();
      const matched = findCategoryBySlugOrName(categories, category);
      if (matched) {
        categoryId = matched.id;
        if (matched.slug.toLowerCase() === "pickle") {
          isPickle = true;
        }
      }
    }

    // Determine sort parameters
    let orderby: "date" | "price" | "popularity" | "title" = "date";
    let order: "asc" | "desc" = "desc";

    if (sort === "price_asc") {
      orderby = "price";
      order = "asc";
    } else if (sort === "price_desc") {
      orderby = "price";
      order = "desc";
    } else if (sort === "popularity") {
      orderby = "popularity";
      order = "desc";
    }

    const reqPage = Math.max(1, Number(page) || 1);
    const reqPerPage = Math.max(1, Number(per_page) || 12);
    const shouldPrioritizeAmsotto = isPickle && sort === "newest";

    const result = await getFilteredProductsWithPagination({
      category: categoryId,
      min_price: min_price || undefined,
      max_price: max_price || undefined,
      search: search || undefined,
      attribute,
      attribute_term,
      orderby,
      order,
      page: shouldPrioritizeAmsotto ? 1 : reqPage,
      per_page: shouldPrioritizeAmsotto ? 50 : reqPerPage,
    });

    const products = shouldPrioritizeAmsotto
      ? prioritizeAmsotto(result.products).slice(
          (reqPage - 1) * reqPerPage,
          reqPage * reqPerPage
        )
      : result.products;
    const totalPages = shouldPrioritizeAmsotto
      ? Math.max(1, Math.ceil(result.total / reqPerPage))
      : result.totalPages;

    return NextResponse.json(
      {
        success: true,
        products,
        total: result.total,
        totalPages,
        currentPage: reqPage,
        count: products.length,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error: any) {
    console.error("AJAX products fetch error:", error);
    return NextResponse.json(
      { success: false, error: "পণ্য লোড করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
