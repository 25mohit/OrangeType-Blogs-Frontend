import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { connectDatabase } from "@/lib/server/database";
import { authenticatedUser } from "@/lib/server/auth";

export async function POST(request: Request) {
  try {
    await connectDatabase();
    await authenticatedUser(request);
    const body = await request.json().catch(() => ({}));
    const slug = typeof body.slug === "string" ? body.slug : "";
    const publicId = typeof body.publicId === "string" ? body.publicId : "";

    revalidateTag("blogs");
    revalidatePath("/");

    if (slug) {
      revalidateTag(`blog:${slug}`);
      revalidatePath(`/blog/${slug}`);
      revalidatePath(`/preview/${slug}`);
    }

    if (publicId) {
      revalidateTag(`public-profile:${publicId}`);
      revalidatePath(`/u/${publicId}`);
    }

    return NextResponse.json({ revalidated: true });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 500;
    return NextResponse.json({ revalidated: false }, { status });
  }
}
