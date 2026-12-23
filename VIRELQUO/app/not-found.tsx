import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 py-24 text-center">
      <h1 className="h1">404</h1>
      <p className="text-muted">Такой истории здесь нет · This story is not here</p>
      <Link href="/" className="btn btn-primary">VIRELQUO</Link>
    </div>
  );
}
