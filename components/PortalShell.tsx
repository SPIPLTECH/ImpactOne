"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, ReactNode } from "react";
import { LayoutGrid, BookOpen, Calculator, Video, LogOut } from "lucide-react";

const ROLE_LABEL: Record<string, string> = {
  RegionalCoordinator: "Regional Coordinator",
  ZonalCoordinator: "Zonal Coordinator",
  PortalMentor: "Mentor",
};

const NAV = [
  { href: "/portal/overview", label: "Overview", Icon: LayoutGrid },
  { href: "/portal/how-points-work", label: "How Points Work", Icon: BookOpen },
  { href: "/portal/points-calculations", label: "Points Calculations", Icon: Calculator },
  { href: "/portal/district-events", label: "District-wise Events", Icon: Video },
];

const CSS = `
.pt-sidebar{width:252px;flex-shrink:0;display:flex;flex-direction:column;padding:26px 16px 18px;color:#fff;
  background:radial-gradient(120% 60% at 0% 0%,rgba(232,0,63,.28) 0%,rgba(232,0,63,0) 60%),linear-gradient(180deg,#17171c 0%,#1d1d25 100%);}
.pt-brand{font-size:23px;font-weight:800;letter-spacing:-.3px;padding:0 10px}
.pt-brand sup{font-size:10px;font-weight:600}
.pt-brand-sub{font-size:11px;color:#9a9aa8;padding:2px 10px 0;letter-spacing:.3px}
.pt-nav-label{font-size:10.5px;letter-spacing:1.4px;text-transform:uppercase;color:#7d7d8c;padding:28px 12px 8px}
.pt-nav{display:flex;align-items:center;gap:12px;padding:11px 12px;margin-bottom:4px;border-radius:10px;color:#c9c9d3;font-size:14px;cursor:pointer;
  text-decoration:none;transition:background .15s,color .15s;white-space:nowrap}
.pt-nav:hover{background:rgba(255,255,255,.07);color:#fff}
.pt-nav.active{background:linear-gradient(120deg,#ff7a45,#e8194b);color:#fff;box-shadow:0 6px 18px rgba(232,25,75,.35)}
.pt-grow{flex:1}
.pt-user{display:flex;align-items:center;gap:11px;padding:12px;border-radius:12px;background:rgba(255,255,255,.06);margin-bottom:8px;min-width:0}
.pt-avatar{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;
  background:linear-gradient(135deg,#ff7a45,#e8194b)}
.pt-user-role{font-size:13px;font-weight:600;color:#fff;line-height:1.2}
.pt-user-mail{font-size:11.5px;color:#a3a3b2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pt-main{flex:1;min-width:0;overflow-y:auto;padding:28px 40px 48px}
.pt-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.pt-title{font-size:24px;font-weight:800;color:#1a1a1f;letter-spacing:-.4px;margin:0}
.pt-sub{font-size:13px;color:#7b7b88;margin-top:3px}
.pt-chip{font-size:12px;font-weight:700;color:#e8003f;background:#ffe9ee;padding:7px 14px;border-radius:999px;white-space:nowrap}
@media (max-width:860px){
  .pt-sidebar{width:68px;padding:20px 10px}
  .pt-brand,.pt-brand-sub,.pt-nav-label,.pt-user-role,.pt-user-mail,.pt-label{display:none}
  .pt-nav{justify-content:center;padding:12px 0}
  .pt-user{justify-content:center;padding:8px}
  .pt-main{padding:20px 16px 40px}
}
`;

export default function PortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<{ username?: string; role?: string } | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMe(d?.user || null))
      .catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const roleLabel = (me?.role && ROLE_LABEL[me.role]) || "Portal";

  return (
    <div className="admin-panel">
      <style>{CSS}</style>
      <aside className="pt-sidebar">
        <div className="pt-brand">
          impactOne<sup>™</sup>
        </div>
        <div className="pt-brand-sub">By SPIPL Tech™</div>

        <div className="pt-nav-label">Menu</div>
        {NAV.map(({ href, label, Icon }) => (
          <a
            key={href}
            className={"pt-nav" + (pathname === href ? " active" : "")}
            onClick={() => router.push(href)}
            title={label}
          >
            <Icon size={18} />
            <span className="pt-label">{label}</span>
          </a>
        ))}

        <div className="pt-grow" />

        <div className="pt-user">
          <div className="pt-avatar">{roleLabel.charAt(0)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="pt-user-role">{roleLabel}</div>
            <div className="pt-user-mail">{me?.username || ""}</div>
          </div>
        </div>
        <a className="pt-nav" onClick={logout} title="Logout">
          <LogOut size={18} />
          <span className="pt-label">Logout</span>
        </a>
      </aside>

      {/* "admin-main"/"admin-topbar" are kept so the pinned header in the Regional Championship tab works */}
      <main className="admin-main pt-main">
        <div className="admin-topbar pt-top">
          <div>
            <h1 className="pt-title">{title}</h1>
            {subtitle && <div className="pt-sub">{subtitle}</div>}
          </div>
          <span className="pt-chip">Regional Championship 2026</span>
        </div>
        {children}
      </main>
    </div>
  );
}
