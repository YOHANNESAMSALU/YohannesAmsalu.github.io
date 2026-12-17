import { redirect } from "next/navigation";
import { getAuthStatus } from "@/lib/backend";
import { LoginForm } from "@/components/admin/login-form";
import { InstallStudioButton } from "@/components/admin/pwa";
import { ThemeToggle } from "@/components/theme-toggle";
export default async function Login() {
  const auth = await getAuthStatus();
  if (auth.authenticated) redirect("/");
  const portfolioUrl = process.env.PORTFOLIO_URL!;
  return (
    <div className="login-page">
      <div className="login-theme">
        <ThemeToggle />
      </div>
      <a href={portfolioUrl} className="brand">
        <span className="brand-mark">
          y<span>.</span>
        </span>
        <span>Portfolio studio</span>
      </a>
      <LoginForm configured={auth.configured} />
      <InstallStudioButton />
      <a className="text-link" href={portfolioUrl}>
        ← Back to portfolio
      </a>
    </div>
  );
}

