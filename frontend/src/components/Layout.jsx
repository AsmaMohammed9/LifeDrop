import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Droplet, LayoutDashboard, Users, ClipboardList, Boxes, LogOut, HeartHandshake, MapPin, Info } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { logout } from "../features/auth/authSlice";

export default function Layout() {
  const dispatch = useDispatch(), navigate = useNavigate();
  const [globalSearch, setGlobalSearch] = useState("");
  const user = useSelector(s => s.auth.user);
  const links = [
    ["/", "Dashboard", LayoutDashboard], ["/donors", "Donor Management", Users],
    ["/donation", "Donation", HeartHandshake], ["/location", "Location", MapPin],
    ["/requests", "Blood Requests", ClipboardList], ["/inventory", "Inventory", Boxes], ["/about", "About Us", Info]
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Droplet size={23}/></span><span>LifeDrop<small>Blood Bank System</small></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{links.map(([to,label,Icon]) => <NavLink key={to} to={to} end={to==="/"} className={({isActive}) => isActive ? "side-link active" : "side-link"}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="status-dot"/> System ready <button title="Log out" className="logout" onClick={() => {dispatch(logout()); navigate("/login");}}><LogOut size={16}/></button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="topbar-kicker">BLOOD BANK MANAGEMENT</span><div className="topbar-title">LifeDrop Workspace</div></div><form className="topbar-search" onSubmit={e => { e.preventDefault(); navigate(`/donors?search=${encodeURIComponent(globalSearch)}`); }}><input aria-label="Search donors" placeholder="Search donors..." value={globalSearch} onChange={e=>setGlobalSearch(e.target.value)}/><button type="submit">Search</button></form><div className="topbar-right"><span className="live-pill"><Activity size={14}/> Live workspace</span><span className="small text-muted">Administrator</span><span className="avatar">{(user?.name || "LD").slice(0,2).toUpperCase()}</span></div></header><section className="page-content"><Outlet/></section></main>
  </div>;
}
