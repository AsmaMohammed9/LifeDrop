import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { addDonor, editDonor, fetchDonors, removeDonor } from "../features/donors/donorsSlice";
import ModalForm from "../components/ModalForm";
import { BLOOD_GROUPS } from "../utils/blood";
import { Plus, Search, Pencil, Trash2, MapPin } from "lucide-react";
import api from "../app/api";

const blank = { fullName:"", age:"", bloodGroup:"O+", phone:"", hospital:"", available:true, gender:"Prefer not to say", consentToContact:false };

export default function Donors() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector(s => s.donors);
  const isAdmin = useSelector(s => s.auth.user?.role === "admin");
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [group, setGroup] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => { dispatch(fetchDonors()); }, [dispatch]);
  useEffect(() => { api.get("/hospitals").then(({ data }) => setHospitals(data)).catch(() => setFormError("Could not load hospital list. Check the backend connection.")); }, []);

  const shown = useMemo(() => items.filter(d =>
    (!group || d.bloodGroup === group) &&
    (`${d.fullName} ${d.city} ${d.hospital?.name || ""}`).toLowerCase().includes(search.toLowerCase())
  ), [items, group, search]);

  function open(d) {
    setEditing(d?._id || null);
    setForm(d ? { fullName:d.fullName || "", age:String(d.age), bloodGroup:d.bloodGroup || "O+", phone:d.phone || "", hospital:d.hospital?._id || "", available:d.available !== false, gender:d.gender || "Prefer not to say", consentToContact:!!d.consentToContact } : blank);
    setFormError("");
    setModal(true);
  }

  async function submit(e) {
    e.preventDefault();
    setFormError("");
    const payload = { ...form, age: Number(form.age) };
    const result = await dispatch(editing ? editDonor({ id: editing, ...payload }) : addDonor(payload));
    if (result.error) setFormError(result.payload || result.error.message || "Could not save donor.");
    else setModal(false);
  }

  async function remove(id) {
    if (!window.confirm("Delete this donor?")) return;
    const result = await dispatch(removeDonor(id));
    if (result.error) window.alert(result.payload || result.error.message || "Could not delete donor.");
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">PEOPLE</div><h1>Donor Management</h1><p>Register donors and assign each donor to one of the supported hospitals.</p></div>{isAdmin && <button className="btn btn-danger" onClick={() => open()}><Plus size={17}/> Add donor</button>}</div>
    <div className="panel">
      <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search donor, hospital or city..." value={search} onChange={e => setSearch(e.target.value)}/></div><select className="form-select filter-select" value={group} onChange={e => setGroup(e.target.value)}><option value="">All blood groups</option>{BLOOD_GROUPS.map(g => <option key={g}>{g}</option>)}</select></div>
      {error && <div className="alert alert-danger mx-3">{error}</div>}
      <div className="table-responsive"><table className="table app-table"><thead><tr><th>Donor</th><th>Age</th><th>Blood group</th><th>Phone</th><th>Assigned hospital</th><th>Availability</th><th>Location</th>{isAdmin && <th>Actions</th>}</tr></thead><tbody>
        {shown.map(d => <tr key={d._id}><td><button className="btn btn-link p-0 text-start fw-semibold" onClick={() => navigate(`/location?donor=${d._id}`)}>{d.fullName}</button></td><td>{d.age}</td><td><span className="blood-tag">{d.bloodGroup}</span></td><td>{d.phone}</td><td>{d.hospital?.name || d.city || "—"}</td><td><span className={d.available ? "status fulfilled" : "status cancelled"}>{d.available ? "Available" : "Unavailable"}</span></td><td><button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(`/location?donor=${d._id}`)}><MapPin size={14}/> View</button></td>{isAdmin && <td><div className="action-buttons"><button title="Edit donor" onClick={() => open(d)}><Pencil size={15}/></button><button title="Delete donor" onClick={() => remove(d._id)}><Trash2 size={15}/></button></div></td>}</tr>)}
      </tbody></table></div>
      {loading && <p className="empty-state">Loading donors...</p>}{!loading && !shown.length && <p className="empty-state">No matching donors found.</p>}
    </div>
    {isAdmin && modal && <ModalForm title={editing ? "Edit donor" : "Add new donor"} onClose={() => setModal(false)} onSubmit={submit}>
      <div className="form-grid">
        <label>Full name *<input className="form-control" required minLength="2" maxLength="80" value={form.fullName} onChange={e => setForm({ ...form, fullName:e.target.value })}/></label>
        <label>Age *<input className="form-control" type="number" min="18" max="65" required value={form.age} onChange={e => setForm({ ...form, age:e.target.value })}/></label>
        <label>Blood group *<select className="form-select" value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup:e.target.value })}>{BLOOD_GROUPS.map(g => <option key={g}>{g}</option>)}</select></label>
        <label>Phone *<input className="form-control" required value={form.phone} onChange={e => setForm({ ...form, phone:e.target.value })}/></label>
        <label className="full-field">Assigned hospital / location *<select className="form-select" required value={form.hospital} onChange={e => setForm({ ...form, hospital:e.target.value })}><option value="">Select hospital</option>{hospitals.map(h => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}</select><small className="text-muted">The hospital coordinates and city are assigned automatically.</small></label>
        <fieldset className="full-field"><legend className="form-label small fw-bold">Gender</legend><div className="d-flex flex-wrap gap-3">{["Female", "Male", "Prefer not to say"].map(g => <label className="d-flex align-items-center gap-1" key={g}><input type="radio" name="gender" value={g} checked={(form.gender || "Prefer not to say") === g} onChange={e => setForm({ ...form, gender:e.target.value })}/>{g}</label>)}</div></fieldset>
        <label className="full-field d-flex align-items-center gap-2"><input type="checkbox" checked={!!form.consentToContact} onChange={e => setForm({ ...form, consentToContact:e.target.checked })}/> Donor has agreed to be contacted for donation coordination.</label>
        <label>Availability<select className="form-select" value={String(form.available)} onChange={e => setForm({ ...form, available:e.target.value === "true" })}><option value="true">Available</option><option value="false">Unavailable</option></select></label>
      </div>
      {formError && <div className="alert alert-danger mt-3">{formError}</div>}
    </ModalForm>}
  </>;
}
