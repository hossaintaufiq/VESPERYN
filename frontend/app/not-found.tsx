import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-lg">Nothing here.</p>
      <Link href="/" className="text-sm text-primary underline">Back to overview</Link>
    </div>
  );
}
