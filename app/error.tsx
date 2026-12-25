"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="center"><h1>This page could not be loaded</h1><p>The problem is on our side. Please try again in a moment.</p><p><button className="btn" onClick={reset}>Try again</button></p></main>;
}
