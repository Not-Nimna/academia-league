import { AuthPageShell } from "./components/auth-page-shell";
import { LoginForm } from "./components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ mode?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedMode =
    resolvedSearchParams?.mode === "admin" ? "admin" : "participant";

  return (
    <AuthPageShell>
      <LoginForm selectedMode={selectedMode} />
    </AuthPageShell>
  );
}
