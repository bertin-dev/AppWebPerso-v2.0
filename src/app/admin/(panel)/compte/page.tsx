import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { AdminTitle } from "@/components/admin/ui";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { email } = await requireAdmin();
  return (
    <>
      <AdminTitle title="Mon compte">Connecté en tant que {email}</AdminTitle>
      <PasswordForm />
    </>
  );
}
