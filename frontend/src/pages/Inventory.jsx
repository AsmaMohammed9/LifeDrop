import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInventory, saveInventory } from "../features/inventory/inventorySlice";
import { BLOOD_GROUPS, lowStockCount } from "../utils/blood";
import { Boxes, AlertTriangle, Droplet } from "lucide-react";

export default function Inventory(){
  const dispatch=useDispatch(),{items,loading,error}=useSelector(s=>s.inventory);
  const isAdmin = useSelector(s=>s.auth.user?.role === "admin");
  const [values,setValues]=useState({});
  useEffect(()=>{dispatch(fetchInventory())},[dispatch]);
  useEffect(()=>{const v={};items.forEach(x=>v[x.bloodGroup]=String(x.units));setValues(v)},[items]);
  async function save(group){const current=items.find(x=>x.bloodGroup===group);const units=Number(values[group]);if(!Number.isInteger(units)||units<0){alert("Enter a non-negative whole number");return}await dispatch(saveInventory({bloodGroup:group,units,lowStockThreshold:current?.lowStockThreshold??5}));}
  return <><div className="page-heading"><div><div className="eyebrow">STOCK CONTROL</div><h1>Blood inventory</h1><p>Monitor available units and update stock levels.</p></div></div>
    <div className="stats-grid inventory-stats"><div className="mini-stat"><Droplet/><span>Total units</span><strong>{items.reduce((n,x)=>n+x.units,0)}</strong></div><div className="mini-stat"><Boxes/><span>Blood groups tracked</span><strong>{items.length || 8}</strong></div><div className="mini-stat warning"><AlertTriangle/><span>Low stock groups</span><strong>{lowStockCount(items)}</strong></div></div>
    {error&&<div className="alert alert-danger">{error}</div>}<div className="inventory-grid">{BLOOD_GROUPS.map(group=>{const row=items.find(x=>x.bloodGroup===group);const units=Number(values[group]??row?.units??0);const threshold=row?.lowStockThreshold??5;return <div className="stock-card" key={group}><div className="stock-top"><span className="blood-tag large">{group}</span><span className={units<=threshold?"stock-status low":"stock-status"}>{units<=threshold?"Low stock":"In stock"}</span></div><div className="stock-number">{units}<small> units</small></div><div className="stock-track"><span className={units<=threshold?"low":""} style={{width:`${Math.min(100,units/20*100)}%`}}/></div>{isAdmin && <div className="stock-edit"><input aria-label={`${group} units`} className="form-control" type="number" min="0" step="1" value={values[group]??row?.units??0} onChange={e=>setValues({...values,[group]:e.target.value})}/><button className="btn btn-sm btn-outline-danger" disabled={loading} onClick={()=>save(group)}>Update</button></div>}<small className="text-muted">Low stock threshold: {threshold} units</small></div>})}</div>
  </>;
}
