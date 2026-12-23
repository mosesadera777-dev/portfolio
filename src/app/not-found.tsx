export default function NotFound() {
  return (
    <main style={{ minHeight: "100svh", display: "grid", alignContent: "center", gap: 24, padding: "0 var(--gutter)" }}>
      <h1 style={{ fontSize: "clamp(2.5rem, 7vw, 6rem)" }}>There&rsquo;s nothing at this address.</h1>
      <p>
        {/* A full page load on purpose: this file is served for any unknown path. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/">Go to the home page</a>
      </p>
    </main>
  );
}
