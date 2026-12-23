"use client";
import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import Listen from "./Listen";
import Diagrams from "./Diagrams";

type L = "en" | "ur" | "ua";

const LABELS: Record<L, Record<string, string>> = {
  en: { overview: "Overview", deep: "Deep explanation", story: "Story", hy: "High-yield points", trap: "Common trap" },
  ur: { overview: "Overview", deep: "Tafseel", story: "Kahani", hy: "High-yield nukat", trap: "Aam ghalti" },
  ua: { overview: "خلاصہ", deep: "تفصیل", story: "کہانی", hy: "امتحانی نکتے", trap: "عام غلطی" },
};

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card" style={{ marginTop: 12 }}>
      <div className="label">{title}</div>
      {children}
    </section>
  );
}

export default function TopicView({
  topic, prev, next, backHref, position,
}: {
  topic: any; prev: number | null; next: number | null; backHref: string; position: string;
}) {
  const [lang, setLang] = useState<L>("ur");
  const lb = LABELS[lang];
  const t = topic;
  const audio: string = t.overview?.ua || "";
  const hy: string[] = t.high_yield_points?.[lang] || [];

  return (
    <div>
      <p><Link href={backHref} className="muted">&larr; Topics</Link> <span className="muted text-sm"> · {position}</span></p>
      <h1 className="text-xl font-bold mt-2">{t.term}</h1>

      {audio && <Listen text={audio} />}
      <Diagrams section={t.section_no} chunk={t.chunk_no} topic={t.topic_id} />

      <div className="tabs">
        <button className={`tab ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")}>English</button>
        <button className={`tab ${lang === "ur" ? "on" : ""}`} onClick={() => setLang("ur")}>Roman Urdu</button>
        <button className={`tab ${lang === "ua" ? "on" : ""}`} onClick={() => setLang("ua")}>اردو</button>
      </div>

      <div className={lang === "ua" ? "urdu" : ""} dir={lang === "ua" ? "rtl" : "ltr"}>
        {lang !== "ua" && t.overview?.[lang] && (
          <Block title={lb.overview}><p>{t.overview[lang]}</p></Block>
        )}
        {t.deep_explanation?.[lang] && (
          <Block title={lb.deep}><p>{t.deep_explanation[lang]}</p></Block>
        )}
        {t.story?.[lang] && (
          <Block title={lb.story}><p>{t.story[lang]}</p></Block>
        )}
        {hy.length > 0 && (
          <Block title={lb.hy}>
            <ul className="hy">
              {hy.map((x, i) => <li key={i} style={{ marginTop: 6 }}>{x}</li>)}
            </ul>
          </Block>
        )}
        {t.common_traps?.[lang] && (
          <Block title={lb.trap}><p>{t.common_traps[lang]}</p></Block>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 8 }}>
        {prev ? <Link href={`/t/${prev}`} className="btn ghost">&larr; Pichla</Link> : <span />}
        {next ? <Link href={`/t/${next}`} className="btn">Agla &rarr;</Link> : <span />}
      </div>
    </div>
  );
}
