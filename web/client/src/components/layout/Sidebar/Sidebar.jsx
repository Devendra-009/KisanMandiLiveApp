import { Home, User, MessageCircle, Bell, Search, Wheat, Store, Shield, LogOut, X, ImagePlus, HeartHandshake, Settings, BrainCircuit } from "lucide-react";
import { NavLink } from "react-router-dom";
import useAuth from "@/hooks/useAuth";

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const primary = [["/", Home, "Home"], ["/upload-post", ImagePlus, "Sell Crop"], ["/ai-crop", BrainCircuit, "Crop AI"], ["/crops", Wheat, "Crops"], ["/mandis", Store, "Mandis"], ["/search", Search, "Discover"]];
  const social = [["/chat", MessageCircle, "Messages"], ["/notifications", Bell, "Notifications"], ["/follow-requests", HeartHandshake, "Follow Requests"], ["/profile", User, "My Profile"]];
  const account = [...(user?.role === "admin" ? [["/admin", Shield, "Admin"]] : []), ["/settings", Settings, "Settings"]];

  const handleLogout = async () => {
    try { await logout(); } finally { onClose?.(); }
  };

  return <>
    {open && <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm lg:hidden" onClick={onClose} />}
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="sidebar-inner">
        <div className="flex shrink-0 items-center justify-between px-4 py-4">
          <NavLink to="/" onClick={onClose} className="brand-lockup"><span className="brand-mark">🌾</span><span>Kisan Mandi</span></NavLink>
          <button className="icon-button lg:hidden" onClick={onClose} aria-label="Close navigation"><X size={19}/></button>
        </div>
        <div className="shrink-0 px-4"><div className="sidebar-profile-card">
          <img src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || "User")}&background=f0fdf4&color=166534`} className="h-11 w-11 rounded-full object-cover" alt="Profile"/>
          <div className="min-w-0"><p className="truncate text-sm font-bold">{user?.fullName || "User"}</p><p className="truncate text-xs capitalize text-slate-500">{user?.role || "farmer"}</p></div>
        </div></div>
        <nav className="sidebar-scroll mt-4 space-y-5 px-3 pb-4">
          <NavGroup items={primary} close={onClose}/>
          <NavGroup items={social} close={onClose}/>
          <NavGroup title={user?.role === "admin" ? "Management" : "Account"} items={account} close={onClose}/>
        </nav>
        <div className="sidebar-footer shrink-0 p-3">
          <button className="sidebar-logout" onClick={handleLogout}><LogOut size={18}/><span>Sign out</span></button>
        </div>
      </div>
    </aside>
  </>;
}

function NavGroup({ title, items, close }) {
  return <div>{title && <p className="sidebar-section-label">{title}</p>}<div className="space-y-1">{items.map(([path, Icon, label]) => <NavLink key={path} to={path} onClick={close} className="sidebar-link"><Icon size={19}/><span>{label}</span></NavLink>)}</div></div>;
}
