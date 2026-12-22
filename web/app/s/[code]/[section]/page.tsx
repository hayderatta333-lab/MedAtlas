import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function SectionPage({ params }: { params: Promise<{ code: string; section: string }> }) {
  const { code, section } = await params;
  const n = Number(section);
  const sb = db();
  const { data: sec } = await sb.from("sections").select("name").eq("system_code", code).eq("section_no", n).maybeSingle();
  if (!sec) notFound();

  const back = (
    <p><Link href={`/s/${code}`} className="muted">&larr; Sections</Link></p>
  );

  if (n === 9) {
    const { data: drugs } = await sb.from("drugs").select("id,generic,drug_class,verified").eq("system_code", code).order("generic");
    return (
      <div>
        {back}
        <h1 className="text-xl font-bold mt-2">{n}. {sec.name}</h1>
        <p className="muted text-sm mt-1">Doses sirf rehnumai ke liye hain; istemal se pehle doctor se tasdeeq lazmi hai.</p>
        <div className="mt-4 grid gap-3">
          {(drugs || []).length === 0 && <p className="muted">Abhi koi drug add nahi hui.</p>}
          {(drugs || []).map((d: any) => (
            <div key={d.id} className="card">
              <div style={{ fontWeight: 700 }}>{d.generic}</div>
              <div className="muted text-sm">{d.drug_class}</div>
              <span className="badge">{d.verified ? "verified" : "unverified"}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  let qb = sb.from("questions").select("id", { count: "exact", head: true }).eq("system_code", code);
  if (n !== 10) qb = qb.eq("section_no", n);
  const { count } = await qb;

  const { data: topics } = n === 10
    ? { data: [] as any[] }
    : await sb.from("topics").select("id,chunk_no,topic_id,term").eq("system_code", code).eq("section_no", n).order("chunk_no").order("topic_id");

  return (
    <div>
      {back}
      <h1 className="text-xl font-bold mt-2">{n}. {sec.name}</h1>
      {(count || 0) > 0 && (
        <p className="mt-3">
          <Link href={`/s/${code}/${n}/mcq`} className="btn">MCQs practice ({count})</Link>
        </p>
      )}
      <div className="mt-4 grid gap-3">
        {(topics || []).length === 0 && n !== 10 && <p className="muted">Is section ka content jald aa raha hai.</p>}
        {(topics || []).map((t: any, i: number) => (
          <Link key={t.id} href={`/t/${t.id}`} className="card">
            <span className="muted text-sm">{i + 1}.</span> <span style={{ fontWeight: 600 }}>{t.term}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
