"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, ReactNode } from "react";
import { LayoutGrid, BookOpen, Calculator, Video, LogOut } from "lucide-react";

const ROLE_LABEL: Record<string, string> = {
  RegionalCoordinator: "Regional Coordinator",
  ZonalCoordinator: "Zonal Coordinator",
  PortalMentor: "Mentor",
  SuperAdmin: "Admin",
};

// Each menu item has its own accent colour (icon, hover and selected state).
const NAV = [
  { href: "/portal/overview", label: "Overview", Icon: LayoutGrid, color: "#e8003f", tint: "#ffe9ee" },
  { href: "/portal/how-points-work", label: "How Points Work", Icon: BookOpen, color: "#1b6e66", tint: "#e2f3f0" },
  { href: "/portal/points-calculations", label: "Points Calculations", Icon: Calculator, color: "#375a8f", tint: "#e7eef9" },
  { href: "/portal/district-events", label: "District-wise Events", Icon: Video, color: "#977022", tint: "#f7efdf" },
];

// Top navigation bar (brand · menu · user) above a scrolling content area.
const CSS = `
.pt-shell{flex-direction:column}
.pt-topnav{flex-shrink:0;display:flex;align-items:center;gap:18px;padding:0 28px;height:66px;color:#1a1a1f;background:#fff;
  border-bottom:1px solid #ececf1;box-shadow:0 2px 10px rgba(20,20,40,.05);position:relative;z-index:40}
.pt-brand{display:flex;flex-direction:column;line-height:1.05;flex-shrink:0}
.pt-brand b{font-size:21px;font-weight:800;letter-spacing:-.3px;background:linear-gradient(120deg,#ff7a45,#e8194b);-webkit-background-clip:text;background-clip:text;color:transparent}
.pt-brand b sup{font-size:9px;font-weight:700}
.pt-brand span{font-size:10.5px;color:#8a8a96;letter-spacing:.3px;margin-top:2px}
.pt-menu{flex:1;display:flex;justify-content:center;gap:6px;overflow-x:auto;scrollbar-width:none}
.pt-menu::-webkit-scrollbar{display:none}
.pt-nav{--c:#e8003f;--t:#ffe9ee;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:12px;color:#4a4a55;font-size:14px;font-weight:700;cursor:pointer;
  text-decoration:none;transition:background .15s,color .15s,box-shadow .15s;white-space:nowrap;user-select:none;position:relative}
.pt-nav svg{color:var(--c)}
.pt-nav:hover{background:var(--t);color:var(--c)}
.pt-nav.active{background:var(--c);color:#fff;box-shadow:0 6px 16px -4px var(--c)}
.pt-nav.active svg{color:#fff}
.pt-right{display:flex;align-items:center;gap:10px;flex-shrink:0}
.pt-user{display:flex;align-items:center;gap:10px;padding:5px 14px 5px 5px;border-radius:999px;background:#f4f5f7;border:1px solid #ececf1;min-width:0}
.pt-avatar{width:32px;height:32px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;
  background:linear-gradient(135deg,#ff7a45,#e8194b)}
.pt-user-role{font-size:12.5px;font-weight:700;color:#1a1a1f;line-height:1.2}
.pt-user-mail{font-size:11px;color:#7b7b88;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pt-logout{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;cursor:pointer;color:#4a4a55;
  background:#f4f5f7;border:1px solid #ececf1;transition:background .15s,color .15s}
.pt-logout:hover{background:#e8003f;border-color:#e8003f;color:#fff}
.pt-main{flex:1;min-height:0;overflow-y:auto;padding:24px 36px 44px}
.pt-inner{max-width:1280px;margin:0 auto}
.pt-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 -12px 16px;padding-left:12px;padding-right:12px}
.pt-title{font-size:23px;font-weight:800;color:#1a1a1f;letter-spacing:-.4px;margin:0}
.pt-sub{font-size:13px;color:#7b7b88;margin-top:3px}
@media (max-width:1100px){ .pt-user-text{display:none} .pt-user{padding:5px} }
@media (max-width:860px){
  .pt-topnav{padding:0 12px;gap:10px}
  .pt-brand span{display:none}
  .pt-label{display:none}
  .pt-nav{padding:9px 12px}
  .pt-menu{justify-content:flex-start}
  .pt-main{padding:16px 14px 36px}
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
    <div className="admin-panel pt-shell">
      <style>{CSS}</style>
      <header className="pt-topnav">
        <div className="pt-brand">
          <b>
            impactOne<sup>™</sup>
          </b>
          <span>By SPIPL Tech™</span>
        </div>

        <nav className="pt-menu">
          {NAV.map(({ href, label, Icon, color, tint }) => (
            <a
              key={href}
              className={"pt-nav" + (pathname === href ? " active" : "")}
              onClick={() => router.push(href)}
              title={label}
              style={{ "--c": color, "--t": tint } as React.CSSProperties}
            >
              <Icon size={17} />
              <span className="pt-label">{label}</span>
            </a>
          ))}
        </nav>

        <div className="pt-right">
          <div className="pt-user" title={me?.username || ""}>
            <div className="pt-avatar">{roleLabel.charAt(0)}</div>
            <div className="pt-user-text" style={{ minWidth: 0 }}>
              <div className="pt-user-role">{roleLabel}</div>
              <div className="pt-user-mail">{me?.username || ""}</div>
            </div>
          </div>
          <button className="pt-logout" onClick={logout} title="Logout" aria-label="Logout">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      {/* "admin-main"/"admin-topbar" are kept so the pinned headers on these pages work */}
      <main className="admin-main pt-main">
        <div className="pt-inner">
          <div className="admin-topbar pt-top">
            <div>
              <h1 className="pt-title">{title}</h1>
              {subtitle && <div className="pt-sub">{subtitle}</div>}
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
