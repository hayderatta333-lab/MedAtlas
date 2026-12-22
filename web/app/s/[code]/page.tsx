import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function SystemPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const sb = db();
  const [sys, secs, tops, qs] = await Promise.all([
    sb.from("systems").select("name").eq("code", code).maybeSingle(),
    sb.from("sections").select("section_no,name").eq("system_code", code).order("section_no"),
    sb.from("topics").select("section_no").eq("system_code", code),
    sb.from("questions").select("section_no").eq("system_code", code),
  ]);
  if (!sys.data) notFound();

  const tc: Record<number, number> = {};
  const qc: Record<number, number> = {};
  (tops.data || []).forEach((r: any) => { tc[r.section_no] = (tc[r.section_no] || 0) + 1; });
  (qs.data || []).forEach((r: any) => { qc[r.section_no] = (qc[r.section_no] || 0) + 1; });
  const totalQ = (qs.data || []).length;

  return (
    <div>
      <p><Link href="/" className="muted">&larr; Home</Link></p>
      <h1 className="text-xl font-bold mt-2">{sys.data.name}</h1>
      <div className="mt-4 grid gap-3">
        {(secs.data || []).map((s: any) => {
          const t = tc[s.section_no] || 0;
          const q = s.section_no === 10 ? totalQ : qc[s.section_no] || 0;
          const empty = t === 0 && q === 0;
          return (
            <Link key={s.section_no} href={`/s/${code}/${s.section_no}`} className="card" style={{ opacity: empty ? 0.55 : 1 }}>
              <div style={{ fontWeight: 700 }}>{s.section_no}. {s.name}</div>
              <div className="muted text-sm">
                {empty ? "Jald aa raha hai" : `${t} topics · ${q} MCQs`}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
