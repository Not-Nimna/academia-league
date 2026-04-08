import { AuthPageShell } from "./components/auth-page-shell";
import { LoginForm } from "./components/LoginForm";

interface LoginPageProps {
  searchParams?: Promise<{
    role?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const role =
    resolvedSearchParams?.role === "admin" ||
    resolvedSearchParams?.role === "participant"
      ? resolvedSearchParams.role
      : null;

  return (
    <AuthPageShell>
      <LoginForm presetRole={role} />
    </AuthPageShell>
  );
}
