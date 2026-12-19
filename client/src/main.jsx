import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

async function api(path, options) {
  const response = await fetch("/api/" + path, options);
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data;
}

function Results({ result, edit }) {
  const top = result.matches[0];
  return (
    <section aria-live="polite">
      <small>GITHUB REPOSITORIES · {result.matches.length} RESULTS</small>
      <h2>{result.idea}</h2>
      {!top ? (
        <p>
          No matches returned. Try broader keywords. This doesn't establish
          originality.
        </p>
      ) : (
        <>
          <p>
            Highest text similarity <strong>{top.score}%</strong> · Based on
            names and descriptions only. This score cannot prove originality.
          </p>
          {result.matches.map((p) => (
            <article key={p.url}>
              <strong>{p.score}%</strong>
              <a href={p.url} target="_blank" rel="noreferrer">
                {p.name} ↗
              </a>
              <p>{p.description || "No description provided."}</p>
              {p.shared.length > 0 && (
                <small>Shared words · {p.shared.join(", ")}</small>
              )}
            </article>
          ))}
          <h3>Try a narrower problem</h3>
          <p>
            Which people struggle with{" "}
            {top.shared.slice(0, 2).join(" and ") || "this problem"}? Describe
            one obstacle they face and how you would measure an improvement.
          </p>
        </>
      )}
      <button onClick={() => edit(result.idea)}>Revise this idea ↑</button>
    </section>
  );
}

function App() {
  const [idea, setIdea] = useState("");
  const [save, setSave] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [db, setDb] = useState("checking");
  useEffect(() => {
    api("health")
      .then((data) => setDb(data.database))
      .catch(() => setDb("offline"));
  }, []);
  async function analyse(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("Searching GitHub…");
    setResult(null);
    try {
      const data = await api("check-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, save }),
      });
      setResult(data);
      setMessage(
        data.saved
          ? "Saved to history."
          : save
            ? "Results ready. Saving failed."
            : "",
      );
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function openHistory() {
    try {
      setHistory(await api("history"));
      setMessage("");
    } catch (e) {
      setMessage(e.message);
    }
  }
  function edit(text) {
    setIdea(text);
    setHistory(null);
    setResult(null);
    setMessage("");
    window.scrollTo(0, 0);
  }
  return (
    <>
      <header>
        <b>
          ◈ Relavan<span>See</span>
        </b>
        <button
          disabled={busy}
          onClick={history ? () => setHistory(null) : openHistory}
        >
          {history ? "Back to research" : "History ↗"}
        </button>
      </header>
      <main>
        {history ? (
          <>
            <h2>Saved on this browser</h2>
            {history.length === 0 && <p>No saved reports yet.</p>}
            {history.map((row) => (
              <button
                className="row"
                key={row._id}
                onClick={() => {
                  edit(row.idea);
                  setResult(row);
                }}
              >
                {row.idea} ↗
              </button>
            ))}
          </>
        ) : (
          <>
            <small>01 / PROJECT DISCOVERY</small>
            <h1>
              Who else is building
              <br />
              <span>your idea?</span>
            </h1>
            <p>Find open-source projects that overlap with your idea.</p>
            <form onSubmit={analyse}>
              <label htmlFor="idea">Describe your idea</label>
              <textarea
                id="idea"
                required
                minLength="10"
                maxLength="500"
                disabled={busy}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Food donation app connecting restaurants with local shelters…"
              />
              <div>
                <label>
                  <input
                    type="checkbox"
                    checked={save}
                    onChange={(e) => setSave(e.target.checked)}
                  />{" "}
                  Save for 7 days
                </label>
                <button className="primary" disabled={busy}>
                  Analyse idea →
                </button>
              </div>
            </form>
            <p className="note">
              The first two meaningful keywords go to GitHub. Keep confidential
              details out. History uses a browser cookie.
            </p>
            <div className="examples">
              Try
              {["Food donation", "Spam detection", "Campus carpool"].map(
                (x) => (
                  <button
                    disabled={busy}
                    key={x}
                    onClick={() => edit(x + " app for students")}
                  >
                    {x}
                  </button>
                ),
              )}
            </div>
            <p role="status">{message}</p>
            {result && <Results result={result} edit={edit} />}
          </>
        )}
        <footer>RelavanSee · MongoDB {db}</footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
