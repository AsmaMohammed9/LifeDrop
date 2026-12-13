import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Donors from "./pages/Donors";
import Requests from "./pages/Requests";
import Inventory from "./pages/Inventory";
import Donation from "./pages/Donation";
import Location from "./pages/Location";
import About from "./pages/About";

function Protected({children}) {
  const { token, user }=useSelector(s=>s.auth);
  return token && user?.role === "admin" ? children : <Navigate to="/login" replace/>;
}
export default function App(){
  return <BrowserRouter><Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/" element={<Protected><Layout/></Protected>}>
      <Route index element={<Dashboard/>}/>
      <Route path="donors" element={<Donors/>}/>
      <Route path="donor-management" element={<Donors/>}/>
      <Route path="donation" element={<Donation/>}/>
      <Route path="location" element={<Location/>}/>
      <Route path="about" element={<About/>}/>
      <Route path="requests" element={<Requests/>}/>
      <Route path="inventory" element={<Inventory/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></BrowserRouter>;
}
