import { API_BASE } from "@/lib/api";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 600; // Revalidate every 10 minutes

export async function GET() {
  try {
    const response = await fetch(`${API_BASE}/blogs/rss`, {
      next: { revalidate: 600 }
    });

    if (!response.ok) {
      return new NextResponse("Failed to generate RSS feed content.", { status: 500 });
    }

    const rssText = await response.text();

    return new NextResponse(rssText, {
      headers: {
        "Content-Type": "application/rss+xml",
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200"
      }
    });
  } catch (error) {
    console.error("RSS generation encountered failures:", error);
    return new NextResponse("Internal execution fault.", { status: 500 });
  }
}
