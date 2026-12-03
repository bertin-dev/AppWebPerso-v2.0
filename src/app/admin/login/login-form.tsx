import { LoginFormClient } from "./login-form-client";

export async function LoginForm({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  const denied = sp.erreur === "acces";
  return <LoginFormClient next={next} denied={denied} />;
}
