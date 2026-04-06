import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <section className="page-shell py-14">
      <AuthForm mode="register" />
    </section>
  );
}
