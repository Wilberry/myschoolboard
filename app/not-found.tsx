import Link from "next/link";

export default function NotFound() {
  return (
    <main className="workspace module-workspace module-loading">
      <div className="workspace-content">
        <section className="module-intro" aria-labelledby="not-found-heading">
          <p className="eyebrow">MYSCHOOLBOARD</p>
          <h1 id="not-found-heading">This page could not be found.</h1>
          <p className="lede">
            Return to your workspace and open an available tool from there.
          </p>
        </section>
        <Link href="/" className="secondary-link">
          Back to workspace
        </Link>
      </div>
    </main>
  );
}
