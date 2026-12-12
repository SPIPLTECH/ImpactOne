"use client";

import { useRouter } from "next/navigation";
import { ReactNode } from "react";

const NAV = [
  { key: "dashboard", label: "Combined Dashboard", href: "/mrcu/dashboard" },
  { key: "regional-championship", label: "Regional Championship", href: "/mrcu/regional-championship" },
  { key: "district-wise", label: "District-wise", href: "/mrcu/district-wise" },
];

export default function MrcuShell({
  title,
  activeKey,
  children,
}: {
  title: string;
  activeKey: string;
  children: ReactNode;
}) {
  const router = useRouter();
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }
  return (
    <div className="admin-panel">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          MRCU <span>Admin</span>
        </div>
        {NAV.map((n) => (
          <a
            key={n.key}
            className={"admin-nav-item" + (activeKey === n.key ? " active" : "")}
            onClick={() => router.push(n.href)}
          >
            {n.label}
          </a>
        ))}
        <a className="admin-nav-item" onClick={handleLogout}>
          Logout
        </a>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar">
          <h1>{title}</h1>
        </div>
        {children}
      </main>
    </div>
  );
}
