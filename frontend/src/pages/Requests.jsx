import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRequest, editRequest, fetchRequests, removeRequest } from "../features/requests/requestsSlice";
import ModalForm from "../components/ModalForm";
import { BLOOD_GROUPS, compatibleDonorGroups } from "../utils/blood";
import { Plus, Pencil, Trash2 } from "lucide-react";

const blank={patientName:"",hospital:"",city:"Nizwa",bloodGroup:"O+",units:1,urgency:"Normal",status:"Pending",neededBy:new Date().toISOString().slice(0,10),notes:""};
export default function Requests(){
  const dispatch=useDispatch(),{items,loading,error}=useSelector(s=>s.requests);
  const isAdmin = useSelector(s=>s.auth.user?.role === "admin");
  const [modal,setModal]=useState(false),[form,setForm]=useState(blank),[editing,setEditing]=useState(null),[filter,setFilter]=useState("");
  useEffect(()=>{dispatch(fetchRequests())},[dispatch]);
  function open(r){setEditing(r?._id||null);setForm(r?{...r,neededBy:r.neededBy?.slice(0,10)}:blank);setModal(true)}
  async function submit(e){e.preventDefault();const result=await dispatch(editing?editRequest({id:editing,...form,units:Number(form.units)}):addRequest({...form,units:Number(form.units)}));if(!result.error)setModal(false)}
  return <><div className="page-heading"><div><div className="eyebrow">OPERATIONS</div><h1>Blood requests</h1><p>Track and process requests from hospitals and patients.</p></div>{isAdmin && <button className="btn btn-danger" onClick={()=>open()}><Plus size={17}/> New request</button>}</div>
    <div className="panel"><div className="toolbar"><div className="toolbar-title">All requests <span className="count-badge">{items.length}</span></div><select className="form-select filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All statuses</option>{["Pending","Approved","Fulfilled","Cancelled"].map(x=><option key={x}>{x}</option>)}</select></div>
    {error&&<div className="alert alert-danger mx-3">{error}</div>}<div className="table-responsive"><table className="table app-table"><thead><tr><th>Patient</th><th>Hospital / City</th><th>Blood group</th><th>Units</th><th>Urgency</th><th>Needed by</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead><tbody>{items.filter(r=>!filter||r.status===filter).map(r=><tr key={r._id}><td><strong>{r.patientName}</strong></td><td>{r.hospital}<small>{r.city}</small></td><td><span className="blood-tag">{r.bloodGroup}</span></td><td>{r.units}</td><td><span className={`urgency ${r.urgency.toLowerCase()}`}>{r.urgency}</span></td><td>{new Date(r.neededBy).toLocaleDateString()}</td><td>{isAdmin ? <select aria-label={`Status for ${r.patientName}`} className="status-select" value={r.status} onChange={e=>dispatch(editRequest({id:r._id,status:e.target.value}))}>{["Pending","Approved","Fulfilled","Cancelled"].map(x=><option key={x}>{x}</option>)}</select> : <span className={`status ${r.status.toLowerCase()}`}>{r.status}</span>}</td>{isAdmin && <td><div className="action-buttons"><button title="Edit request" onClick={()=>open(r)}><Pencil size={15}/></button><button title="Delete request" onClick={()=>window.confirm("Delete this request?")&&dispatch(removeRequest(r._id))}><Trash2 size={15}/></button></div></td>}</tr>)}</tbody></table></div>
    {loading&&<p className="empty-state">Loading requests...</p>}{!loading&&!items.length&&<p className="empty-state">No blood requests yet.</p>}</div>
    {isAdmin && modal&&<ModalForm title={editing?"Edit blood request":"Create blood request"} onClose={()=>setModal(false)} onSubmit={submit}><div className="form-grid">
      <label>Patient name *<input className="form-control" required value={form.patientName} onChange={e=>setForm({...form,patientName:e.target.value})}/></label>
      <label>Hospital *<input className="form-control" required value={form.hospital} onChange={e=>setForm({...form,hospital:e.target.value})}/></label>
      <label>City *<input className="form-control" required value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label>
      <label>Blood group *<select className="form-select" value={form.bloodGroup} onChange={e=>setForm({...form,bloodGroup:e.target.value})}>{BLOOD_GROUPS.map(g=><option key={g}>{g}</option>)}</select></label>
      <label>Units required *<input className="form-control" type="number" min="1" max="20" required value={form.units} onChange={e=>setForm({...form,units:e.target.value})}/></label>
      <label>Urgency<select className="form-select" value={form.urgency} onChange={e=>setForm({...form,urgency:e.target.value})}>{["Normal","Urgent","Critical"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Needed by *<input className="form-control" type="date" required value={form.neededBy} onChange={e=>setForm({...form,neededBy:e.target.value})}/></label>
      <label>Status<select className="form-select" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{["Pending","Approved","Fulfilled","Cancelled"].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="full-field">Notes<textarea className="form-control" rows="2" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
    </div><div className="compat-note"><strong>Compatible donor groups (reference):</strong> {compatibleDonorGroups(form.bloodGroup).join(", ")}</div></ModalForm>}
  </>;
}
