import { API_BASE, authenticatedApiFetch } from "@/lib/api";
import { NextResponse } from "next/server";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  try {
    const response = await authenticatedApiFetch(`${API_BASE}/blogs/rss`, {
      next: { revalidate: 3600 }
    });

    if (!response.ok) {
      return new NextResponse("Failed to generate RSS feed content.", { status: 500 });
    }

    const rssText = await response.text();

    return new NextResponse(rssText, {
      headers: {
        "Content-Type": "application/rss+xml",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400"
      }
    });
  } catch (error) {
    console.error("RSS generation encountered failures:", error);
    return new NextResponse("Internal execution fault.", { status: 500 });
  }
}
