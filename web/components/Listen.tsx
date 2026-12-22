"use client";
import { useEffect, useRef, useState } from "react";

export default function Listen({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [note, setNote] = useState("");
  const stopRef = useRef(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  function play() {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    if (!synth) {
      setNote("Is browser mein awaaz sunne ki sahulat nahi.");
      return;
    }
    synth.cancel();
    stopRef.current = false;
    const voices = synth.getVoices();
    const v = voices.find((x) => x.lang.toLowerCase().startsWith("ur")) || null;
    if (!v) setNote("Urdu awaaz nahi mili. Phone Settings mein Text-to-speech mein Urdu add karein.");
    else setNote("");
    const parts = text.match(/[^۔؟!]+[۔؟!]?/g) || [text];
    let i = 0;
    const next = () => {
      if (stopRef.current || i >= parts.length) {
        setState("idle");
        return;
      }
      const u = new SpeechSynthesisUtterance(parts[i++]);
      u.lang = "ur-PK";
      if (v) u.voice = v;
      u.rate = 0.9;
      u.onend = next;
      u.onerror = () => setState("idle");
      synth.speak(u);
    };
    setState("playing");
    next();
  }

  function pause() {
    window.speechSynthesis.pause();
    setState("paused");
  }
  function resume() {
    window.speechSynthesis.resume();
    setState("playing");
  }
  function stop() {
    stopRef.current = true;
    window.speechSynthesis.cancel();
    setState("idle");
  }

  return (
    <div className="card" style={{ marginTop: 12 }}>
      <div className="label">Urdu audio</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {state === "idle" && <button className="btn" onClick={play}>Sunein</button>}
        {state === "playing" && <button className="btn ghost" onClick={pause}>Pause</button>}
        {state === "paused" && <button className="btn" onClick={resume}>Jaari rakhein</button>}
        {state !== "idle" && <button className="btn ghost" onClick={stop}>Rokein</button>}
      </div>
      {note && <p className="muted text-sm" style={{ marginTop: 8 }}>{note}</p>}
    </div>
  );
}
