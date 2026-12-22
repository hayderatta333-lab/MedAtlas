"use client";
import { useState } from "react";
import Link from "next/link";

type Q = { id: string; en: any; ur: any };

export default function Quiz({ questions, backHref }: { questions: Q[]; backHref: string }) {
  const [i, setI] = useState(0);
  const [lang, setLang] = useState<"en" | "ur">("en");
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[i];
  const v = (q && (q[lang] || q.en)) || null;
  const letters = ["A", "B", "C", "D", "E"];

  function choose(l: string) {
    if (picked) return;
    setPicked(l);
    if (l === v.answer) setScore((s) => s + 1);
  }
  function next() {
    if (i + 1 >= questions.length) setDone(true);
    else {
      setI(i + 1);
      setPicked(null);
    }
  }
  function restart() {
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    return (
      <div>
        <h1 className="text-xl font-bold">Natija</h1>
        <div className="card" style={{ marginTop: 12 }}>
          <div style={{ fontSize: "2rem", fontWeight: 800 }}>{score} / {questions.length}</div>
          <p className="muted">{Math.round((score / questions.length) * 100)}% sahi</p>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button className="btn" onClick={restart}>Dobara</button>
          <Link href={backHref} className="btn ghost">Wapas</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p><Link href={backHref} className="muted">&larr; Back</Link></p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <span className="muted text-sm">Sawal {i + 1} / {questions.length} · Score {score}</span>
        <div className="tabs" style={{ margin: 0, width: 190 }}>
          <button className={`tab ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")}>EN</button>
          <button className={`tab ${lang === "ur" ? "on" : ""}`} onClick={() => setLang("ur")}>Roman Urdu</button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <p style={{ fontWeight: 600 }}>{v.stem}</p>
        {letters.map((l) => {
          const isAns = picked && l === v.answer;
          const isWrong = picked && l === picked && l !== v.answer;
          return (
            <div key={l}>
              <button className={`opt ${isAns ? "good" : ""} ${isWrong ? "bad" : ""}`} onClick={() => choose(l)}>
                <b>{l}.</b> {v.options[l]}
              </button>
              {picked && (
                <p className="muted text-sm" style={{ margin: "4px 4px 0" }}>{v.option_explanations[l]}</p>
              )}
            </div>
          );
        })}
        {picked && (
          <p style={{ marginTop: 14 }}>
            <span className="label">Educational objective</span><br />
            {v.educational_objective}
          </p>
        )}
      </div>

      {picked && (
        <div style={{ marginTop: 14 }}>
          <button className="btn" onClick={next}>{i + 1 >= questions.length ? "Natija dekhein" : "Agla sawal"}</button>
        </div>
      )}
    </div>
  );
}
