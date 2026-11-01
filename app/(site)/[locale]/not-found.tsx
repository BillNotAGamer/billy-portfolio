import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found" id="main-content">
      <p className="eyebrow">404 / Record not found</p>
      <h1>This route has no documented record.</h1>
      <Link className="button-link" href="/en">
        Return to portfolio ↗
      </Link>
    </main>
  );
}
