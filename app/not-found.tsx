import Link from "next/link";
import { JoinForm } from "@/components/JoinForm";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-3 text-2xl font-bold">We couldn&apos;t find that poll</h1>
      <p className="mb-6 mt-2 text-muted">Check the code and try again. Codes are 6 characters.</p>
      <JoinForm />
      <Link href="/" className="mt-6 text-sm font-semibold text-brand hover:underline">Back home</Link>
    </div>
  );
}
