import { AuthPageShell } from "./components/auth-page-shell";
import { LoginForm } from "./components/LoginForm";

export default function LoginPage() {
  return (
    <AuthPageShell>
      <LoginForm />
    </AuthPageShell>
  );
}
