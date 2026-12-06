import Link from "next/link";
import { cacheLife } from "next/cache";
import { getCategories, getProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

async function getHomeData() {
  "use cache";
  cacheLife({ revalidate: 60 });

  const [featuredRes, newestRes, categories] = await Promise.all([
    getProducts({ sort: "rating", limit: 4 }),
    getProducts({ sort: "newest", limit: 4 }),
    getCategories(),
  ]);

  return {
    featured: featuredRes.products,
    newest: newestRes.products,
    categories,
  };
}

export default async function HomePage() {
  const { featured, newest, categories } = await getHomeData();

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-2xl bg-zinc-900 px-8 py-14 text-white sm:px-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Cash on Delivery Available
        </p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
          Quality essentials for everyday living.
        </h1>
        <p className="mt-4 max-w-xl text-sm text-zinc-300 sm:text-base">
          Explore electronics, fashion, home decor, and accessories. Pay easily
          at your doorstep with Cash on Delivery.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
          >
            Shop All Products
          </Link>
          <Link
            href="/categories"
            className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Browse Categories
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">Shop by Category</h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            View all
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.category}
              href={`/categories/${cat.category}`}
              className="rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400 hover:shadow-sm"
            >
              <p className="text-base font-bold capitalize text-zinc-900">
                {cat.category}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {cat.count} {cat.count === 1 ? "product" : "products"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">Featured Products</h2>
          <Link
            href="/products?sort=rating"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            See top rated
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-zinc-900">New Arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            See newest
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
