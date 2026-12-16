import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Host login" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold tracking-tight">Host login</h1>
      <p className="mt-2 text-muted">Hosts log in to make polls. Guests never need an account.</p>
      <AuthForm />
    </div>
  );
}
