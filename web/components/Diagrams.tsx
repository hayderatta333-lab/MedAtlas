"use client";
import { useState } from "react";

const BASE = (process.env.NEXT_PUBLIC_SUPABASE_URL || "") + "/storage/v1/object/public/diagrams/";
const pad = (n: number) => String(n).padStart(2, "0");

function Pic({ name }: { name: string }) {
  const [ext, setExt] = useState<"png" | "jpg" | "none">("png");
  if (ext === "none") return null;
  const url = `${BASE}${name}.${ext}`;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img
        src={url}
        alt={name}
        onError={() => setExt(ext === "png" ? "jpg" : "none")}
        style={{ width: "100%", borderRadius: 10, marginTop: 10, background: "#fff" }}
      />
    </a>
  );
}

export default function Diagrams({ section, chunk, topic }: { section: number; chunk: number; topic: number }) {
  const base = `s${pad(section)}_c${pad(chunk)}_t${pad(topic)}`;
  return <div>{[1, 2, 3, 4].map((n) => <Pic key={n} name={`${base}_${n}`} />)}</div>;
}
