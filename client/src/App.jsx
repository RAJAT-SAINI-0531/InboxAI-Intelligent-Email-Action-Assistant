import { useState } from "react";

const API_URL = "http://localhost:8080"; //backend

function App() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(e) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please paste an email first.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/api/triage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        throw new Error("Request failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Check that the server (8080) is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(action) {
    try {
      await fetch(`${API_URL}/api/actions/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          actionType: action.type,
          payload: action.payload,
          reason: action.reason,
          confidence: action.confidence,
        }),
      });
      alert("Recorded ✔");
    } catch (err) {
      console.error(err);
      alert("Failed to record action. Check the server.");
    }
  }

  return (
    <div
      style={{
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        minHeight: "100vh",
        background: "#03284bff",
        color: "#e5e7eb",
        padding: "24px",
      }}
    >
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        <header style={{ marginBottom: "24px", textAlign: "center" }}>
          <h1 style={{ fontSize: "28px", marginBottom: "4px" }}>
            Email Action Cards ⚡📨
          </h1>
          <p style={{ opacity: 0.8, fontSize: "14px" }}>
            Paste an email, then let the assistant suggest the next steps:
            reply, schedule, task, and note.
          </p>
        </header>

        <form
          onSubmit={handleGenerate}
          style={{
            background: "#020617",
            border: "2px solid #01276eff",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <label
            style={{
              display: "block",
              fontSize: "14px",
              marginBottom: "8px",
              opacity: 0.9,
            }}
          >
            Email content
          </label>
          <textarea
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Paste a real email thread here…"
            style={{
              width: "96%",
              height: "180px",
              padding: "10px",
              borderRadius: "8px",
              border: "2px solid #01276eff",
              resize: "vertical",
              background: "#01276eff",
              color: "#e5e7eb",
              fontFamily: "monospace",
              fontSize: "13px",
            }}
          />

          {error && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "13px",
                color: "#fca5a5",
              }}
            >
              {error}
            </div>
          )}

          {/* Generate button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              display: "block",
              margin: "12px auto 0",
              padding: "8px 16px",
              borderRadius: "999px",
              border: "none",
              background: loading ? "#4b5563" : "#3b82f6",
              color: "white",
              fontWeight: 500,
              fontSize: "14px",
              cursor: loading ? "default" : "pointer",
            }}
          >
            {loading ? "Thinking…" : "Generate suggestions"}
          </button>
        </form>

        {result && (
          <div
            style={{
              borderRadius: "12px",
              border: "2px solid #01276eff",
              padding: "16px",
              background: "#020617",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", textTransform: "uppercase", opacity: 0.6 }}>
                TL;DR
              </div>
              <div style={{ marginTop: "4px", fontSize: "14px" }}>
                {result.tldr}
              </div>
            </div>

            <div style={{ marginTop: "16px" }}>
              <div
                style={{ fontSize: "12px", textTransform: "uppercase", opacity: 0.6 }}
              >
                Suggested actions
              </div>

              {(result.actions || []).map((a, idx) => (
                <div
                  key={idx}
                  style={{
                    marginTop: "10px",
                    padding: "10px",
                    borderRadius: "10px",
                    border: "2px solid #01276eff",
                    background: "#020617",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "4px",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          textTransform: "capitalize",
                        }}
                      >
                        {a.type}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          padding: "2px 8px",
                          borderRadius: "999px",
                          border: "1px solid #374151",
                          opacity: 0.8,
                        }}
                      >
                        conf {Math.round((a.confidence || 0) * 100)}%
                      </span>
                    </div>
                    {/* Accept button */}
                    <button
                      onClick={() => handleAccept(a)}
                      className="btn-success"
                      style={{
                        padding: "4px 10px",
                        borderRadius: "999px",
                        border: "none",
                        background: "#22c55e",
                        color: "#022c22",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Accept
                    </button>
                  </div>
                  <div style={{ fontSize: "12px", opacity: 0.8 }}>{a.reason}</div>
                  <pre
                    style={{
                      marginTop: "8px",
                      background: "#01276eff",
                      border: "1px solid #111827",
                      borderRadius: "8px",
                      padding: "8px",
                      fontSize: "12px",
                      overflowX: "auto",
                    }}
                  >
                    {JSON.stringify(a.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
