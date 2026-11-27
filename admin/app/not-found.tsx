import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container error-page">
      <span className="eyebrow">404 / PORTFOLIO STUDIO</span>
      <h1>Page not found.</h1>
      <Link href="/" className="button button-dark">
        Back to studio
      </Link>
    </section>
  );
}
