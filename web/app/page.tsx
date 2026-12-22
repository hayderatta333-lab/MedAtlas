import Link from "next/link";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: systems, error } = await db().from("systems").select("code,name").order("code");
  return (
    <div>
      <h1 className="text-2xl font-bold">MedAtlas</h1>
      <p className="muted mt-1">
        Medical students, doctors aur scholars ke liye system-wise mukammal notes, MCQs aur drugs.
      </p>
      {error && <p className="err mt-3">Database error: {error.message}</p>}
      <div className="mt-4 grid gap-3">
        {(systems || []).map((s: any) => (
          <Link key={s.code} href={`/s/${s.code}`} className="card">
            <div style={{ fontWeight: 700 }}>{s.name}</div>
            <div className="muted text-sm">{s.code}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
