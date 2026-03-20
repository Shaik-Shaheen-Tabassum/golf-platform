import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [scores, setScores] = useState([]);
  const [input, setInput] = useState("");
  const [charity, setCharity] = useState("Education Fund");
  const [winner, setWinner] = useState("");
  const [subscription, setSubscription] = useState("Free");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
const [isAdmin, setIsAdmin] = useState(false);
  const bestScore = scores.length > 0 ? Math.max(...scores.map(s => s.value)) : 0;

const avgScore = scores.length > 0 
  ? (scores.reduce((a, b) => a + b.value, 0) / scores.length).toFixed(1) 
  : 0;

  // 📥 Fetch scores
  const fetchScores = async () => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .order("created_at", { ascending: false });

    setScores(data || []);
  };

  // ➕ Add score (PRD compliant)
  const addScore = async () => {
    const scoreValue = parseInt(input);

    // ✅ Validation
    if (!scoreValue || scoreValue < 1 || scoreValue > 45) {
      alert("Score must be between 1 and 45");
      return;
    }

    // ✅ Get existing scores
    const { data: existingScores } = await supabase
      .from("scores")
      .select("*")
      .order("created_at", { ascending: true });

    let updatedScores = existingScores || [];

    // ✅ Keep only last 5 scores
    if (updatedScores.length >= 5) {
      const oldest = updatedScores[0];
      await supabase.from("scores").delete().eq("id", oldest.id);
    }

    // ✅ Insert new score
    await supabase.from("scores").insert([
      {
        value: scoreValue,
        charity,
        created_at: new Date()
      }
    ]);

    setInput("");
    fetchScores();
  };

  // 🏆 Pick winner
  const pickWinner = () => {
  if (scores.length === 0) {
    alert("No participants");
    return;
  }

  const random = scores[Math.floor(Math.random() * scores.length)];
  const matchType = ["3 Match", "4 Match", "5 Match"][Math.floor(Math.random() * 3)];

  setWinner(`${matchType} Winner → Score ${random.value}`);
};
  const login = async () => {
  const email = prompt("Enter your email");
  if (!email) return;

  await supabase.auth.signInWithOtp({ email });
  alert("Check your email for login link");
};

  // 💳 Payment Simulation
  const handlePayment = () => {
    setLoading(true);

    setTimeout(() => {
      setSubscription("Premium");
      setLoading(false);
      alert("✅ Payment Successful! You are now Premium.");
    }, 2000);
  };

  useEffect(() => {
    fetchScores();
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#020617,#0f172a)",
      color: "white",
      fontFamily: "sans-serif",
      padding: "20px"
    }}>
      <h1 style={{ textAlign: "center" }}>🏌️ Golf Performance Platform</h1>
      <div style={{ textAlign: "center", marginTop: "10px" }}>
  <button onClick={login} style={button}>
    Login 🔐
  </button>

  <button onClick={() => setIsAdmin(!isAdmin)} style={{ ...button, marginLeft: "10px" }}>
    Toggle Admin ⚙️
  </button>
</div>

      {/* DASHBOARD */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
        gap: "20px",
        marginTop: "20px"
      }}>

        {/* Subscription */}
        <div style={card}>
          <h3>Subscription</h3>
          <p>Status: <b>{subscription}</b></p>

          {subscription === "Free" && (
            <button onClick={handlePayment} style={button}>
              {loading ? "Processing..." : "Upgrade to Premium 💳"}
            </button>
          )}
        </div>

        {/* Charity */}
        <div style={card}>
          <h3>Charity</h3>
          <select
            value={charity}
            onChange={(e) => setCharity(e.target.value)}
            style={inputStyle}
          >
            <option>Education Fund</option>
            <option>Healthcare</option>
            <option>Environment</option>
          </select>
        </div>

        {/* Add Score */}
        <div style={card}>
          <h3>Add Score</h3>
          <input
            type="number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter score (1–45)"
            style={inputStyle}
          />
          <button onClick={addScore} style={button}>
            Add Score
          </button>
        </div>

        {/* Monthly Draw */}
        <div style={card}>
          <h3>🎁 Monthly Draw</h3>
          <button onClick={pickWinner} style={button}>
            Pick Winner
          </button>
          {winner && <p style={{ color: "#22c55e" }}>🏆 {winner}</p>}
        </div>
      </div>
      <div style={{ marginTop: "30px" }}>
  <h2>📊 Performance Stats</h2>

  <div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
    gap: "10px"
  }}>
    <div style={card}>
      <h3>Total Entries</h3>
      <p>{scores.length}</p>
    </div>

    <div style={card}>
      <h3>Best Score</h3>
      <p>{bestScore}</p>
    </div>

    <div style={card}>
      <h3>Average Score</h3>
      <p>{avgScore}</p>
    </div>
  </div>
</div>
{isAdmin && (
  <div style={{ marginTop: "30px" }}>
    <h2>🧑‍💼 Admin Panel</h2>

    <div style={card}>
      <p>Total Entries: {scores.length}</p>
      <p>Best Score: {bestScore}</p>

      <button onClick={pickWinner} style={button}>
        Run Monthly Draw 🎯
      </button>
    </div>
  </div>
)}

      {/* SCORE HISTORY */}
      <div style={{ marginTop: "30px" }}>
        <h2>Score History</h2>
        <div style={{ marginTop: "20px" }}>
  <h3>🏆 Leaderboard</h3>

  {[...scores]
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((s, i) => (
      <div key={s.id} style={{
        ...card,
        border: i === 0 ? "2px solid gold" : "none"
      }}>
        <p>#{i + 1} - Score: {s.value}</p>
        <p>Charity: {s.charity}</p>
      </div>
    ))}
</div>
        <p>Total Entries: {scores.length}</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: "10px"
        }}>
          {scores.map((s) => (
  <div key={s.id} style={{
    ...card,
    border: s.value === bestScore ? "2px solid #22c55e" : "none"
  }}>
              <p>Score: {s.value}</p>
              <p>Charity: {s.charity}</p>
              <p style={{ fontSize: "12px", opacity: 0.7 }}>
                Date: {new Date(s.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* STYLES */
const card = {
  background: "rgba(255,255,255,0.05)",
  padding: "15px",
  borderRadius: "12px",
  backdropFilter: "blur(10px)",
  boxShadow: "0 0 10px rgba(0,0,0,0.3)"
};

const button = {
  marginTop: "10px",
  padding: "10px",
  background: "#22c55e",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  color: "black",
  fontWeight: "bold"
};

const inputStyle = {
  width: "100%",
  padding: "8px",
  marginTop: "5px",
  borderRadius: "6px",
  border: "none"
};