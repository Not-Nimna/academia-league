import { AuthPageShell } from "../components/auth-page-shell";
import { RecoverPasswordForm } from "./components/RecoverPasswordForm";

export default function RecoverPasswordPage() {
  return (
    <AuthPageShell>
      <RecoverPasswordForm />
    </AuthPageShell>
  );
}
