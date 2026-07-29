import { NextRequest, NextResponse } from "next/server";
import { getArticles } from "@/lib/articleQuery";
import { searchArticles } from "@/lib/searchQuery";
import { parseListParams } from "@/lib/filterParams";

export async function GET(request: NextRequest) {
  const { filters, keyword, cursor } = parseListParams(request.nextUrl.searchParams);

  if (keyword) {
    const articles = await searchArticles(keyword, filters);
    return NextResponse.json({ articles, nextCursor: null });
  }

  const { articles, nextCursor } = await getArticles(filters, { cursor });
  return NextResponse.json({ articles, nextCursor });
}
