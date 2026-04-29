import { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import * as XLSX from "xlsx";

export default function App() {
  const [input, setInput] = useState("");
  const [names, setNames] = useState([]);
  const [selected, setSelected] = useState("");
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState("home");

  const styles = {
    app: {
      display: "flex",
      height: "100vh",
      fontFamily: "Arial",
      background: "linear-gradient(135deg,#6dd5ed,#2193b0)",
      overflow: "hidden",
    },

    sidebar: {
      width: "240px",
      background: "rgba(0,0,0,0.85)",
      color: "white",
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "15px",
    },

    menu: (active) => ({
      padding: "12px",
      borderRadius: "10px",
      cursor: "pointer",
      background: active ? "#2563eb" : "transparent",
      opacity: active ? 1 : 0.8,
      transition: "0.3s",
    }),

    main: {
      flex: 1,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    },

    card: {
      width: "520px",
      background: "rgba(255,255,255,0.95)",
      borderRadius: "18px",
      padding: "25px",
      boxShadow: "0 15px 40px rgba(0,0,0,0.25)",
      maxHeight: "90vh",
      overflowY: "auto",
    },

    input: {
      width: "100%",
      padding: "10px",
      borderRadius: "8px",
      border: "1px solid #ddd",
      marginBottom: "10px",
      outline: "none",
    },

    row: {
      display: "flex",
      gap: "10px",
      marginBottom: "10px",
      flexWrap: "wrap",
    },

    btn: (color) => ({
      padding: "10px 12px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      background: color,
      color: "white",
      fontWeight: "bold",
    }),

    tagWrap: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
      marginTop: "10px",
    },

    tag: {
      background: "#e5e7eb",
      padding: "6px 10px",
      borderRadius: "20px",
      fontSize: "13px",
    },

    winner: {
      marginTop: "15px",
      padding: "12px",
      background: "linear-gradient(90deg,#22c55e,#16a34a)",
      color: "white",
      textAlign: "center",
      borderRadius: "10px",
      fontWeight: "bold",
    },

    historyCard: {
      background: "white",
      padding: "12px",
      borderRadius: "10px",
      marginBottom: "10px",
      boxShadow: "0 5px 10px rgba(0,0,0,0.1)",
    },
  };

  const addNames = () => {
    if (!input.trim()) return;

    const newNames = input
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean);

    setNames((p) => [...p, ...newNames]);
    setInput("");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      const extracted = json.map((r) => r.name).filter(Boolean);
      setNames((p) => [...p, ...extracted]);
    };

    reader.readAsArrayBuffer(file);
  };

  const pickRandom = async () => {
    if (!names.length) return;

    const winner = names[Math.floor(Math.random() * names.length)];
    setSelected(winner);

    await addDoc(collection(db, "results"), {
      selected: winner,
      createdAt: new Date(),
    });

    fetchHistory();
  };

  const fetchHistory = async () => {
    const snap = await getDocs(collection(db, "results"));
    setHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const clearAll = () => {
    setNames([]);
    setSelected("");
  };

  return (
    <div style={styles.app}>

      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h2>🎯 Menu</h2>

        <div
          style={styles.menu(page === "home")}
          onClick={() => setPage("home")}
        >
          🏠 Home
        </div>

        <div
          style={styles.menu(page === "history")}
          onClick={() => setPage("history")}
        >
          📜 History
        </div>
      </div>

      {/* MAIN */}
      <div style={styles.main}>

        {/* HOME */}
        {page === "home" && (
          <div style={styles.card}>
            <h2 style={{ textAlign: "center" }}>🎯 Random Name Picker</h2>

            <input
              style={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter names (A, B, C)"
            />

            <div style={styles.row}>
              <button style={styles.btn("#4f46e5")} onClick={addNames}>
                Add Names
              </button>

              <input type="file" onChange={handleFileUpload} />
            </div>

            <div style={styles.row}>
              <button style={styles.btn("#22c55e")} onClick={pickRandom}>
                Pick Random
              </button>

              <button style={styles.btn("#ef4444")} onClick={clearAll}>
                Clear
              </button>
            </div>

            <h3>Names</h3>

            <div style={styles.tagWrap}>
              {names.map((n, i) => (
                <span key={i} style={styles.tag}>
                  {n}
                </span>
              ))}
            </div>

            {selected && (
              <div style={styles.winner}>
                🎉 Winner: {selected}
              </div>
            )}
          </div>
        )}

        {/* HISTORY */}
        {page === "history" && (
          <div style={styles.card}>
            <h2>📜 History</h2>

            {history.map((h) => (
              <div key={h.id} style={styles.historyCard}>
                <b>🏆 {h.selected}</b>
                <div style={{ fontSize: "12px", color: "gray" }}>
                  {h.createdAt?.toDate
                    ? h.createdAt.toDate().toString()
                    : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}