import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const slug = typeof body.slug === "string" ? body.slug : "";
    const publicId = typeof body.publicId === "string" ? body.publicId : "";

    revalidateTag("blogs", "max");
    revalidatePath("/");

    if (slug) {
      revalidateTag(`blog:${slug}`, "max");
      revalidatePath(`/blog/${slug}`);
      revalidatePath(`/preview/${slug}`);
    }

    if (publicId) {
      revalidateTag(`public-profile:${publicId}`, "max");
      revalidatePath(`/u/${publicId}`);
    }

    return NextResponse.json({ revalidated: true });
  } catch {
    return NextResponse.json({ revalidated: false }, { status: 500 });
  }
}
