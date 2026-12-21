const fs=require("fs"),path=require("path"),{Client}=require("pg");
const dir=path.join(__dirname,"..","content");
const files=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync(dir).filter(f=>f.endsWith(".json"));
const J=v=>v==null?null:JSON.stringify(v);
(async()=>{
const c=new Client({connectionString:process.env.DBURL,ssl:{rejectUnauthorized:false}});
await c.connect();
for(const f of files){
  const d=JSON.parse(fs.readFileSync(path.join(dir,path.basename(f)),"utf8"));
  const S=d.system,N=d.section_no,K=d.chunk_no;
  try{
    await c.query("begin");
    for(const t of d.topics||[]){
      await c.query(`insert into topics(system_code,section_no,chunk_no,topic_id,term,overview,deep_explanation,story,clinical_correlation,high_yield_points,common_traps)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        on conflict(system_code,section_no,chunk_no,topic_id) do update set term=excluded.term,overview=excluded.overview,deep_explanation=excluded.deep_explanation,story=excluded.story,clinical_correlation=excluded.clinical_correlation,high_yield_points=excluded.high_yield_points,common_traps=excluded.common_traps`,
        [S,N,K,t.topic_id,t.term,J(t.overview),J(t.deep_explanation),J(t.story),J(t.clinical_correlation),J(t.high_yield_points),J(t.common_traps)]);
    }
    await c.query("delete from topics where system_code=$1 and section_no=$2 and chunk_no=$3 and topic_id<>all($4::int[])",[S,N,K,(d.topics||[]).map(t=>t.topic_id)]);
    for(const q of d.mcqs||[]){
      await c.query(`insert into questions(id,system_code,section_no,chunk_no,topic_id,status,en,ur) values($1,$2,$3,$4,$5,$6,$7,$8)
        on conflict(id) do update set system_code=excluded.system_code,section_no=excluded.section_no,chunk_no=excluded.chunk_no,topic_id=excluded.topic_id,status=excluded.status,en=excluded.en,ur=excluded.ur`,
        [q.id,S,N,K,q.topic_id||null,q.status||"published",J(q.en),J(q.ur)]);
    }
    await c.query("delete from questions where system_code=$1 and section_no=$2 and chunk_no=$3 and id<>all($4::text[])",[S,N,K,(d.mcqs||[]).map(q=>q.id)]);
    for(const g of d.drugs||[]){
      await c.query(`insert into drugs(system_code,generic,drug_class,indication,mechanism,adult_dose,paeds_dose,side_effects,contraindications,interactions,brands,verified,source_note)
        values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,false,$12)
        on conflict(system_code,generic) do update set drug_class=excluded.drug_class,indication=excluded.indication,mechanism=excluded.mechanism,adult_dose=excluded.adult_dose,paeds_dose=excluded.paeds_dose,side_effects=excluded.side_effects,contraindications=excluded.contraindications,interactions=excluded.interactions,brands=excluded.brands,source_note=excluded.source_note`,
        [S,g.generic,g.drug_class,g.indication,g.mechanism,g.adult_dose,g.paeds_dose,g.side_effects,g.contraindications,g.interactions,J(g.brands||[]),g.source_note]);
    }
    await c.query("commit");
    const r=await c.query("select (select count(*) from topics where system_code=$1 and section_no=$2 and chunk_no=$3) t,(select count(*) from questions where system_code=$1 and section_no=$2 and chunk_no=$3) q",[S,N,K]);
    console.log(`CHUNK ${S} s${N} c${K}: topics/questions now ${r.rows[0].t} ${r.rows[0].q} | file ${(d.topics||[]).length} ${(d.mcqs||[]).length} | drugs ${(d.drugs||[]).length}`);
  }catch(e){await c.query("rollback");console.log("FAILED",f,e.message);}
}
const r=await c.query("select (select count(*) from topics) t,(select count(*) from questions) q,(select count(*) from drugs) d");
console.log("DONE",JSON.stringify(r.rows[0]));
await c.end();
})().catch(e=>console.log("ERROR:",e.message));
