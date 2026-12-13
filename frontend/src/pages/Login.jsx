import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearAuthError } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { Droplet, ShieldCheck } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  async function submit(event) {
    event.preventDefault();
    const result = await dispatch(loginUser({ email: email.trim().toLowerCase(), password }));
    if (loginUser.fulfilled.match(result)) navigate("/", { replace:true });
  }

  return <div className="auth-page"><div className="auth-card">
    <div className="auth-brand"><span><Droplet/></span><h1>LifeDrop</h1><p>Blood Bank Management System</p></div>
    <h2>Administrator sign in</h2><p className="muted">Authorized administration access only.</p>
    <form onSubmit={submit}>
      <label>Administrator email<input className="form-control" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required/></label>
      <label>Password<input className="form-control" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required minLength="8"/></label>
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      <button className="btn btn-danger w-100 mt-2" disabled={loading}><ShieldCheck size={16}/>{loading ? "Please wait..." : "Sign in securely"}</button>
    </form>
    <p className="small text-muted text-center mt-3 mb-0">Administrator credentials are configured privately in backend/.env. Public registration is disabled.</p>
  </div></div>;
}
