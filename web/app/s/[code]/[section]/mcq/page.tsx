import Link from "next/link";
import { db } from "@/lib/supabase";
import Quiz from "@/components/Quiz";

export const dynamic = "force-dynamic";

export default async function McqPage({ params }: { params: Promise<{ code: string; section: string }> }) {
  const { code, section } = await params;
  const n = Number(section);
  let qb = db().from("questions").select("id,section_no,en,ur").eq("system_code", code).order("id");
  if (n !== 10) qb = qb.eq("section_no", n);
  const { data, error } = await qb;
  const back = `/s/${code}/${n}`;

  if (error || !data || data.length === 0) {
    return (
      <div>
        <p><Link href={back} className="muted">&larr; Back</Link></p>
        <p className="mt-3 muted">{error ? error.message : "Is section mein abhi MCQs nahi hain."}</p>
      </div>
    );
  }
  return <Quiz questions={data as any} backHref={back} />;
}
