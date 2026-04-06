import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <section className="page-shell py-14">
      <AuthForm mode="login" />
    </section>
  );
}
