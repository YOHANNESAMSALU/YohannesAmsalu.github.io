"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="container error-page">
      <span className="eyebrow">SOMETHING WENT WRONG</span>
      <h1>A brief interruption.</h1>
      <p>The page couldn’t load. Please try again in a moment.</p>
      <button onClick={reset} className="button button-dark">
        Try again
      </button>
    </main>
  );
}
