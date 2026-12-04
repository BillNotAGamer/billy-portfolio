import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { currentOwner } from "@/lib/auth/owner";

export const metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  if (await currentOwner()) redirect("/admin");
  const { reason } = await searchParams;
  return (
    <main className="a-auth">
      <LoginForm reason={reason} />
    </main>
  );
}
