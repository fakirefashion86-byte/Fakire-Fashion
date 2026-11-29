import type { ReactNode } from "react";
import { Avatar, shortDate } from "./ui";

type Staff = { id: number; name: string; email: string; mobile: string | null; approved: boolean; createdAt: Date };

/** Card + table used by the Tailors and Delivery boys screens (stacks to cards on phone). */
export default function StaffTable({
  title,
  people,
  dateLabel,
  empty,
  tone,
  actions,
}: {
  title: string;
  people: Staff[];
  dateLabel: string;
  empty: string;
  tone: "pending" | "approved";
  actions: (p: Staff) => ReactNode;
}) {
  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h3>{title}</h3>
        <span className={`adm-pill-s ${tone === "pending" ? (people.length ? "p-amber" : "p-grey") : "p-green"}`}>
          {people.length} {tone === "pending" ? "waiting" : "active"}
        </span>
      </div>
      {people.length === 0 ? (
        <p className="adm-empty-card">{empty}</p>
      ) : (
        <div className="adm-tbl-wrap">
          <table className="adm-tbl">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>{dateLabel}</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.id}>
                  <td data-label="Name">
                    <div className="adm-cell">
                      <Avatar name={p.name} />
                      <span className="min-w-0">
                        <b>{p.name}</b>
                        <small>{p.email}</small>
                      </span>
                    </div>
                  </td>
                  <td data-label="Mobile">{p.mobile || "—"}</td>
                  <td data-label={dateLabel}>{shortDate(p.createdAt)}</td>
                  <td data-label="Status">
                    <span className={`adm-pill-s ${p.approved ? "p-green" : "p-amber"}`}>{p.approved ? "Approved" : "Pending"}</span>
                  </td>
                  <td data-label="">{actions(p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
