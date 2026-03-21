import React, { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";

// Admin fixed credentials
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "@dmin";

// ---------------- Styles ----------------
const container = {
  minHeight: "100vh",
  background: "linear-gradient(135deg,#0f172a,#020617)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  fontFamily: "sans-serif",
};

const card = {
  background: "rgba(255,255,255,0.05)",
  padding: 40,
  borderRadius: 12,
  textAlign: "center",
  boxShadow: "0 0 20px rgba(0,0,0,0.3)",
  backdropFilter: "blur(10px)",
  animation: "fadeIn 1s ease",
};

const button = {
  padding: "10px 20px",
  margin: "10px",
  background: "#22c55e",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  color: "black",
  fontWeight: "bold",
  transition: "0.3s",
};

const inputStyle = {
  width: "100%",
  padding: 8,
  marginTop: 5,
  borderRadius: 6,
  border: "none",
};

// ---------------- Signup ----------------
function Signup({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) setMessage(`❌ ${error.message}`);
    else {
      setMessage("✅ Account created! Login now.");
      setEmail(""); setPassword("");
      navigate("/login");
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <h1>User Sign Up</h1>
        <form onSubmit={handleSignup}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} required />
          <button type="submit" style={button}>Sign Up</button>
        </form>
        {message && <p>{message}</p>}
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

// ---------------- Login ----------------
function Login({ setUser, isAdminLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isAdminLogin) {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        setUser({ email, role: "admin" });
        navigate("/");
      } else setMessage("❌ Invalid admin credentials");
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(`❌ ${error.message}`);
    else {
      setUser({ email, role: "user" });
      navigate("/");
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <h1>{isAdminLogin ? "Admin Login" : "User Login"}</h1>
        <form onSubmit={handleLogin}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} required />
          <button type="submit" style={button}>Login</button>
        </form>
        {message && <p>{message}</p>}
        {!isAdminLogin && <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>}
      </div>
    </div>
  );
}

// ---------------- Dashboard ----------------
function Dashboard({ user }) {
  const [scores, setScores] = useState([]);
  const [input, setInput] = useState("");
  const [charity, setCharity] = useState("Education Fund");
  const [winner, setWinner] = useState("");
  const [subscription, setSubscription] = useState("Free");
  const [loading, setLoading] = useState(false);
  const isAdmin = user.role === "admin";

  const bestScore = scores.length > 0 ? Math.max(...scores.map(s => s.value)) : 0;

  const fetchScores = async () => {
    const { data } = await supabase.from("scores").select("*").order("created_at",{ascending:false});
    setScores(data || []);
  };

  const addScore = async () => {
    const scoreValue = parseInt(input);
    if (!scoreValue || scoreValue<1 || scoreValue>45){ alert("Score must be 1–45"); return; }
    const { data: existingScores } = await supabase.from("scores").select("*").order("created_at",{ascending:true});
    let updatedScores = existingScores||[];
    if(updatedScores.length>=5){ await supabase.from("scores").delete().eq("id",updatedScores[0].id); }
    await supabase.from("scores").insert([{value:scoreValue,charity,created_at:new Date()}]);
    setInput(""); fetchScores();
  };

  const pickWinner = () => {
    if(scores.length===0){ alert("No participants"); return;}
    const r = scores[Math.floor(Math.random()*scores.length)];
    const m = ["3 Match","4 Match","5 Match"][Math.floor(Math.random()*3)];
    setWinner(`${m} Winner → Score ${r.value}`);
  };

  const handlePayment = () => { setLoading(true); setTimeout(()=>{ setSubscription("Premium"); setLoading(false); alert("✅ Payment Successful!"); },2000); };

  useEffect(()=>{ fetchScores(); },[]);

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#020617,#0f172a)", color:"white", fontFamily:"sans-serif", padding:20 }}>
      <h1 style={{ textAlign:"center" }}>🏌️ Golf Performance Platform</h1>

      {user.role==="user" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))", gap:20, marginTop:20 }}>
          <div style={card}><h3>Subscription</h3><p>Status: <b>{subscription}</b></p>{subscription==="Free" && <button onClick={handlePayment} style={button}>{loading?"Processing...":"Upgrade 💳"}</button>}</div>
          <div style={card}><h3>Charity</h3><select value={charity} onChange={e=>setCharity(e.target.value)} style={inputStyle}><option>Education Fund</option><option>Healthcare</option><option>Environment</option></select></div>
          <div style={card}><h3>Add Score</h3><input type="number" value={input} onChange={e=>setInput(e.target.value)} placeholder="1–45" style={inputStyle}/><button onClick={addScore} style={button}>Add Score</button></div>
          <div style={card}><h3>🎁 Monthly Draw</h3><button onClick={pickWinner} style={button}>Pick Winner</button>{winner && <p style={{color:"#22c55e"}}>🏆 {winner}</p>}</div>
        </div>
      )}

      {isAdmin && (
        <div style={{marginTop:30}}>
          <h2>🧑‍💼 Admin Panel</h2>
          <div style={card}><p>Total Entries: {scores.length}</p><button onClick={pickWinner} style={button}>Run Draw 🎯</button></div>
        </div>
      )}

      <div style={{marginTop:30}}>
        <h2>Score History</h2>
        {scores.map(s=><div key={s.id} style={{...card,border:s.value===bestScore?"2px solid #22c55e":"none"}}><p>Score: {s.value}</p><p>Charity: {s.charity}</p></div>)}
      </div>
    </div>
  );
}

// ---------------- APP ----------------
export default function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      {!user && (
        <div style={container}>
          <div style={card}>
            <h1>🏌️ Golf Platform</h1>
            <Link to="/login"><button style={button}>User</button></Link>
            <Link to="/admin-login"><button style={{...button, marginLeft:10}}>Admin</button></Link>
          </div>
        </div>
      )}

      <Routes>
        <Route path="/signup" element={<Signup setUser={setUser}/>} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/admin-login" element={<Login setUser={setUser} isAdminLogin={true} />} />
        <Route path="/" element={user && <Dashboard user={user}/>} />
      </Routes>
    </Router>
  );
}