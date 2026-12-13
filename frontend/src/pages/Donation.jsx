import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarDays, Droplet, Plus, Search, Trash2, Pencil } from "lucide-react";
import api from "../app/api";
import { fetchDonors } from "../features/donors/donorsSlice";

const blank = { donor: "", units: 1, donationDate: new Date().toISOString().slice(0, 10), location: "Nizwa Blood Bank", notes: "" };
export default function Donation() {
  const dispatch = useDispatch();
  const { items: donors } = useSelector(s => s.donors);
  const isAdmin = useSelector(s => s.auth.user?.role === "admin");
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(blank);
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const { data } = await api.get("/donations"); setRecords(data); }
    catch (e) { setError(e.response?.data?.message || "Could not load donation records."); }
    finally { setLoading(false); }
  }
  useEffect(() => { dispatch(fetchDonors()); load(); }, [dispatch]);

  const totalUnits = useMemo(() => records.reduce((sum, item) => sum + Number(item.units || 0), 0), [records]);
  const shown = records.filter(r => `${r.donor?.fullName || ""} ${r.bloodGroup} ${r.location}`.toLowerCase().includes(search.toLowerCase()));

  async function save(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const payload = { ...form, units: Number(form.units) };
      if (editing) await api.put(`/donations/${editing}`, payload); else await api.post("/donations", payload);
      setForm(blank); setEditing(null); setShow(false); await load();
    } catch (e) { setError(e.response?.data?.message || "Could not save the donation."); }
    finally { setSaving(false); }
  }
  function openEdit(record) { setEditing(record._id); setForm({ donor: record.donor?._id || "", units: record.units, donationDate: record.donationDate?.slice(0,10), location: record.location, notes: record.notes || "" }); setShow(true); }
  async function remove(id) {
    if (!window.confirm("Delete this donation record? Inventory will also be adjusted.")) return;
    setError("");
    try { await api.delete(`/donations/${id}`); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not delete the donation."); }
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">BLOOD COLLECTION</div><h1>Donation Management</h1><p>Record donations from registered donors and automatically update inventory.</p></div>{isAdmin && <button className="btn btn-danger" onClick={() => { setEditing(null); setForm(blank); setShow(v => !v); }}><Plus size={17}/> Record donation</button>}</div>
    <div className="stats-grid" style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
      <div className="stat-card"><div className="stat-icon red"><CalendarDays/></div><div className="stat-label">Donation records</div><div className="stat-value">{records.length}</div></div>
      <div className="stat-card"><div className="stat-icon green"><Droplet/></div><div className="stat-label">Total units collected</div><div className="stat-value">{totalUnits}</div></div>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    {isAdmin && show && <div className="panel p-4 mb-3"><h2 className="h5 mb-3">{editing ? "Edit donation record" : "New donation record"}</h2><form onSubmit={save}><div className="form-grid">
      <label>Registered donor *<select className="form-select" required disabled={!!editing} value={form.donor} onChange={e => setForm({ ...form, donor: e.target.value })}><option value="">Select donor</option>{donors.map(d => <option key={d._id} value={d._id}>{d.fullName} — {d.bloodGroup} ({d.city})</option>)}</select></label>
      <label>Units collected *<input className="form-control" type="number" min="1" max="5" step="1" required value={form.units} onChange={e => setForm({ ...form, units: e.target.value })}/></label>
      <label>Donation date *<input className="form-control" type="date" required value={form.donationDate} onChange={e => setForm({ ...form, donationDate: e.target.value })}/></label>
      <label>Donation location *<input className="form-control" required maxLength="120" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}/></label>
      <label className="full-field">Notes<textarea className="form-control" rows="2" maxLength="500" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}/></label>
    </div><p className="small text-muted mt-3 mb-0">The donor's blood group is used automatically. Saving a donation adds its units to Blood Inventory.</p><div className="d-flex gap-2 mt-3"><button className="btn btn-danger" type="submit" disabled={saving || !donors.length}>{saving ? "Saving..." : "Save donation"}</button><button className="btn btn-outline-secondary" type="button" onClick={() => { setShow(false); setEditing(null); setForm(blank); }}>Cancel</button></div>{!donors.length && <p className="text-danger small mt-2 mb-0">Register a donor first before recording a donation.</p>}</form></div>}
    <div className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search donor, blood group or location..." value={search} onChange={e => setSearch(e.target.value)}/></div><span className="toolbar-title">{records.length} records</span></div>
      {loading ? <p className="empty-state">Loading donations...</p> : <div className="table-responsive"><table className="table app-table"><thead><tr><th>Donor</th><th>Blood group</th><th>Units</th><th>Date</th><th>Location</th><th>Notes</th>{isAdmin && <th>Actions</th>}</tr></thead><tbody>{shown.map(r => <tr key={r._id}><td><strong>{r.donor?.fullName || "Deleted donor"}</strong><small>{r.donor?.phone || ""}</small></td><td><span className="blood-tag">{r.bloodGroup}</span></td><td>{r.units}</td><td>{new Date(r.donationDate).toLocaleDateString()}</td><td>{r.location}</td><td>{r.notes || "—"}</td>{isAdmin && <td><div className="action-buttons"><button title="Edit donation" onClick={() => openEdit(r)}><Pencil size={15}/></button><button title="Delete donation" onClick={() => remove(r._id)}><Trash2 size={15}/></button></div></td>}</tr>)}</tbody></table></div>}
      {!loading && !shown.length && <p className="empty-state">No donation records found.</p>}
    </div>
  </>;
}
