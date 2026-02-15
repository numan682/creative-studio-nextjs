import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not Found | Creative Studio",
  description: "The requested page could not be found."
};

export default function NotFound() {
  return (
    <main className="not-found-wrap">
      <h1 className="text-4xl font-semibold">404</h1>
      <p>Page not found.</p>
      <Link href="/" className="underline">
        Back to home
      </Link>
    </main>
  );
}
