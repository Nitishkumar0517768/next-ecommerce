import Link from "next/link";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-zinc-900 px-8 py-14 text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Welcome to NovaMart
        </h1>
        <p className="mt-3 max-w-xl text-zinc-300">
          Discover curated electronics, fashion, home essentials, and
          accessories with Cash on Delivery checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
        >
          Shop Products
        </Link>
      </div>
    </div>
  );
}
