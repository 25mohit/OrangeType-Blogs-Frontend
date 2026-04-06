import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/api";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <section className="page-shell py-14">
      <div className="section-card grid overflow-hidden lg:grid-cols-2">
        <div className="relative min-h-[320px]">
          <Image src={product.image} alt={product.name} fill className="object-cover" />
        </div>
        <div className="p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">{product.category}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-ink">{product.name}</h1>
          <p className="mt-5 text-base leading-8 text-slate-600">{product.description}</p>
          <p className="mt-6 text-3xl font-semibold text-ink">{product.price}</p>
          <div className="mt-8 space-y-3">
            {product.features.map((feature) => (
              <div key={feature} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
