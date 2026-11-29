import FullNotificationsList from "@/components/FullNotificationsList";
import { PageHeader } from "@/components/admin/ui";

export default function AdminNotificationsPage() {
  return (
    <div>
      <PageHeader back="/admin" title="Notifications" sub="Bookings, orders and requests that need your attention." />
      <div className="adm-card adm-notif">
        <FullNotificationsList endpoint="/api/admin/notifications" />
      </div>
    </div>
  );
}
