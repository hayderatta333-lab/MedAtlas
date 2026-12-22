import { notFound } from "next/navigation";
import { db } from "@/lib/supabase";
import TopicView from "@/components/TopicView";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = db();
  const { data: topic } = await sb.from("topics").select("*").eq("id", Number(id)).maybeSingle();
  if (!topic) notFound();

  const { data: siblings } = await sb
    .from("topics")
    .select("id")
    .eq("system_code", topic.system_code)
    .eq("section_no", topic.section_no)
    .order("chunk_no")
    .order("topic_id");
  const ids = (siblings || []).map((r: any) => r.id);
  const at = ids.indexOf(topic.id);
  const prev = at > 0 ? ids[at - 1] : null;
  const next = at >= 0 && at < ids.length - 1 ? ids[at + 1] : null;

  return (
    <TopicView
      topic={topic}
      prev={prev}
      next={next}
      backHref={`/s/${topic.system_code}/${topic.section_no}`}
      position={at >= 0 ? `${at + 1} / ${ids.length}` : ""}
    />
  );
}
