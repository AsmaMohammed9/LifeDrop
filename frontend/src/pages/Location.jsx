import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Hospital as HospitalIcon, Users, ExternalLink } from "lucide-react";
import api from "../app/api";
import { useDispatch, useSelector } from "react-redux";
import { fetchDonors } from "../features/donors/donorsSlice";

export default function Location() {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const { items: donors, loading: donorsLoading } = useSelector(s => s.donors);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [error, setError] = useState("");
  const selectedDonorId = params.get("donor");
  const selectedDonor = useMemo(() => donors.find(d => d._id === selectedDonorId), [donors, selectedDonorId]);
  const selectedHospital = selectedDonor?.hospital?._id
    ? hospitals.find(h => h._id === selectedDonor.hospital._id) || selectedDonor.hospital
    : hospitals.find(h => h._id === selectedHospitalId) || hospitals[0];

  useEffect(() => { dispatch(fetchDonors()); }, [dispatch]);
  useEffect(() => { api.get("/hospitals").then(({ data }) => { setHospitals(data); if (data.length) setSelectedHospitalId(data[0]._id); }).catch(e => setError(e.response?.data?.message || "Could not load hospital locations.")); }, []);

  const donorCount = useMemo(() => hospitals.map(h => ({ ...h, donorCount: donors.filter(d => (d.hospital?._id || d.hospital) === h._id).length })), [hospitals, donors]);
  const mapUrl = selectedHospital ? `https://maps.google.com/maps?q=${selectedHospital.latitude},${selectedHospital.longitude}&z=14&output=embed` : "";
  const googleUrl = selectedHospital ? `https://www.google.com/maps/search/?api=1&query=${selectedHospital.latitude},${selectedHospital.longitude}` : "#";

  return <>
    <div className="page-heading"><div><div className="eyebrow">HOSPITAL NETWORK</div><h1>Hospital Locations</h1><p>Choose a hospital to view its saved map coordinates and assigned donors.</p></div><span className="live-pill"><MapPin size={14}/> 8 registered locations</span></div>
    {error && <div className="alert alert-danger">{error}</div>}
    {selectedDonor && <div className="alert alert-info"><strong>{selectedDonor.fullName}</strong> is assigned to {selectedDonor.hospital?.name || selectedDonor.city}. The map displays the hospital's approximate location, not the donor's home address.</div>}
    <div className="stats-grid" style={{ gridTemplateColumns:"repeat(3,minmax(0,1fr))" }}>
      <div className="stat-card"><div className="stat-icon blue"><HospitalIcon/></div><div className="stat-label">Hospitals</div><div className="stat-value">{hospitals.length}</div></div>
      <div className="stat-card"><div className="stat-icon red"><Users/></div><div className="stat-label">Registered donors</div><div className="stat-value">{donors.length}</div></div>
      <div className="stat-card"><div className="stat-icon green"><MapPin/></div><div className="stat-label">Assigned donors</div><div className="stat-value">{donors.filter(d => d.hospital).length}</div></div>
    </div>
    <div className="panel p-3 mb-3"><div className="toolbar"><div className="toolbar-title">Select hospital</div><select className="form-select filter-select" value={selectedDonor?.hospital?._id || selectedHospitalId} onChange={e => setSelectedHospitalId(e.target.value)} disabled={!!selectedDonor?.hospital?._id}><option value="">Choose hospital</option>{hospitals.map(h => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}</select></div>
      {selectedHospital && <><div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><div><h2 className="h5 mb-1">{selectedHospital.name}</h2><p className="text-muted small mb-0">{selectedHospital.city} · {Number(selectedHospital.latitude).toFixed(5)}, {Number(selectedHospital.longitude).toFixed(5)}</p></div><a className="btn btn-outline-danger btn-sm" href={googleUrl} target="_blank" rel="noreferrer">Open Google Maps <ExternalLink size={14}/></a></div><div style={{ height:380, borderRadius:14, overflow:"hidden", background:"#f1f3f5" }}><iframe title={`${selectedHospital.name} map`} src={mapUrl} width="100%" height="100%" style={{ border:0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div></>}
    </div>
    <div className="panel"><div className="toolbar"><div className="toolbar-title">Hospital directory and donor counts</div></div><div className="table-responsive"><table className="table app-table"><thead><tr><th>Hospital</th><th>City</th><th>Donors assigned</th><th>Coordinates</th><th>Map</th></tr></thead><tbody>{donorCount.map(h => <tr key={h._id}><td><strong>{h.name}</strong></td><td>{h.city}</td><td>{h.donorCount}</td><td>{Number(h.latitude).toFixed(4)}, {Number(h.longitude).toFixed(4)}</td><td><button className="btn btn-sm btn-outline-secondary" onClick={() => setSelectedHospitalId(h._id)}><MapPin size={14}/> View</button></td></tr>)}</tbody></table></div>{donorsLoading && <p className="empty-state">Loading donor assignments...</p>}</div>
    <p className="small text-muted mt-2">Hospital pins are approximate reference coordinates for this academic prototype. They identify the assigned hospital, not a donor's personal location.</p>
  </>;
}
