import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container error-page">
      <span className="eyebrow">404 / A SMALL DETOUR</span>
      <h1>
        Nothing here.
        <br />
        <em>Plenty to explore.</em>
      </h1>
      <p>This page may have moved, or the project isn’t published yet.</p>
      <Link href="/" className="button button-dark">
        Back to the portfolio ↗
      </Link>
    </main>
  );
}
