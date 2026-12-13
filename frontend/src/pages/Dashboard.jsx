import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDonors } from "../features/donors/donorsSlice";
import { fetchRequests } from "../features/requests/requestsSlice";
import { fetchInventory } from "../features/inventory/inventorySlice";
import StatCard from "../components/StatCard";
import { Users, ClipboardList, Droplet, AlertTriangle, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { lowStockCount } from "../utils/blood";

export default function Dashboard() {
  const dispatch = useDispatch();
  const donors = useSelector(s=>s.donors.items), requests = useSelector(s=>s.requests.items), inventory = useSelector(s=>s.inventory.items);
  useEffect(()=>{ dispatch(fetchDonors()); dispatch(fetchRequests()); dispatch(fetchInventory()); },[dispatch]);
  const pending = requests.filter(x=>x.status==="Pending").length;
  const units = inventory.reduce((n,x)=>n+x.units,0);
  const recent = [...requests].slice(0,5);
  return <><div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Dashboard</h1><p>Here’s what’s happening across your blood bank.</p></div><span className="date-chip">{new Date().toLocaleDateString(undefined,{weekday:"short",month:"long",day:"numeric",year:"numeric"})}</span></div>
    <div className="stats-grid">
      <StatCard label="Registered donors" value={donors.length} note="Total donor records" icon={Users} tone="red"/>
      <StatCard label="Blood requests" value={requests.length} note={`${pending} awaiting action`} icon={ClipboardList} tone="blue"/>
      <StatCard label="Available units" value={units} note="Across all blood groups" icon={Droplet} tone="green"/>
      <StatCard label="Low stock groups" value={lowStockCount(inventory)} note="At or below threshold" icon={AlertTriangle} tone="amber"/>
    </div>
    <div className="dashboard-grid"><div className="panel"><div className="panel-heading"><div><h2>Recent blood requests</h2><p>Latest activity in the system</p></div><Link to="/requests" className="text-link">View all <ArrowUpRight size={15}/></Link></div>
      {recent.length ? <div className="table-responsive"><table className="table app-table"><thead><tr><th>Patient</th><th>Blood group</th><th>Units</th><th>Urgency</th><th>Status</th></tr></thead><tbody>{recent.map(r=><tr key={r._id}><td><strong>{r.patientName}</strong><small>{r.hospital}</small></td><td><span className="blood-tag">{r.bloodGroup}</span></td><td>{r.units}</td><td><span className={`urgency ${r.urgency?.toLowerCase()}`}>{r.urgency}</span></td><td><span className={`status ${r.status?.toLowerCase()}`}>{r.status}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">No requests yet. Add your first blood request.</div>}
    </div><div className="panel inventory-panel"><div className="panel-heading"><div><h2>Blood inventory</h2><p>Units available by blood group</p></div><Link to="/inventory" className="text-link">Manage</Link></div>
      {inventory.map(x=><div className="inventory-row" key={x.bloodGroup}><span className="blood-tag">{x.bloodGroup}</span><div className="inventory-track"><span style={{width:`${Math.min(100,x.units/20*100)}%`}}/></div><strong>{x.units}</strong></div>)}
      {!inventory.length && <div className="empty-state">No inventory data. Seed demo data or add stock.</div>}
    </div></div>
  </>;
}
