import { redirect } from "next/navigation";
import { getAuthStatus, getContentRecord, getInquiries } from "@/lib/backend";
import { Dashboard } from "@/components/admin/dashboard";
export default async function Admin() {
  const auth = await getAuthStatus();
  if (!auth.authenticated) redirect("/login");
  const [record, messages] = await Promise.all([
    getContentRecord(),
    getInquiries(),
  ]);
  return (
    <Dashboard
      initial={record.content}
      initialRevision={record.revision}
      initialMessages={messages}
      portfolioUrl={process.env.PORTFOLIO_URL!}
    />
  );
}
