import ChangePasswordForm from "@/components/ChangePasswordForm";
import { PageHeader } from "@/components/admin/ui";

export default function AdminSettingsPage() {
  return (
    <div>
      <PageHeader back="/admin" title="Settings" sub="Your admin account." />
      <div className="adm-card" style={{ maxWidth: 560 }}>
        <div className="adm-card-head">
          <h3>Change password</h3>
        </div>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
