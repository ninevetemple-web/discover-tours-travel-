import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const headers = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
};
const esc=(v:unknown)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
function page(title:string,content:string,status=200){
 return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Discover Tours &amp; Travel</title><style>
 *{box-sizing:border-box}body{margin:0;padding:24px;background:#f2efe6;color:#182633;font:15px/1.5 Arial,sans-serif}.wrap{max-width:850px;margin:auto}.actions{text-align:right;margin-bottom:12px}.btn{background:#071b2c;color:white;border:0;border-radius:7px;padding:11px 18px;font-weight:bold}.sheet{background:white;border:1px solid #d8d2c6;border-radius:12px;overflow:hidden}.head{background:#071b2c;color:white;padding:24px 30px;border-bottom:5px solid #d6ad62}.brand{font-weight:800;letter-spacing:1.5px}.sub{color:#e7c979;font-size:11px;letter-spacing:2px;text-transform:uppercase}.body{padding:28px 30px}.status{display:inline-block;border-radius:20px;padding:6px 12px;background:#edf1f3;font-size:12px;font-weight:bold;text-transform:uppercase}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 26px;margin:24px 0}.label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#71808a}.value{font-weight:700;overflow-wrap:anywhere}.block{border:1px solid #e6e1d7;border-radius:8px;padding:16px;margin:16px 0;min-height:90px}.sign{display:grid;grid-template-columns:1fr 1fr;gap:35px;margin-top:42px}.line{border-top:1px solid #65717a;padding-top:8px;font-size:12px;color:#65717a}.foot{background:#faf8f3;padding:16px 30px;font-size:12px;color:#65717a}@media(max-width:540px){body{padding:10px}.grid{gap:14px}.body{padding:20px}.head{padding:20px}}@media print{body{padding:0;background:white}.actions{display:none}.sheet{border:0;border-radius:0}.wrap{max-width:none}@page{size:A4;margin:12mm}}</style></head><body><main class="wrap"><div class="actions"><button class="btn" onclick="window.print()">Print / Save as PDF</button></div>${content}</main></body></html>`,{status,headers});
}
Deno.serve(async(req:Request)=>{
 if(req.method!=="GET")return page("Method not allowed","<h1>Method not allowed</h1>",405);
 const auth=req.headers.get("Authorization")??"";
 if(!auth.startsWith("Bearer "))return page("Sign in required","<h1>Staff sign-in required</h1><p>Please sign in through the authorised staff portal.</p>",401);
 const base=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),anon=Deno.env.get("SUPABASE_ANON_KEY");
 if(!base||!service||!anon)return page("Unavailable","<h1>Job-card service unavailable</h1>",503);
 try{
  const who=await fetch(new URL("/auth/v1/user",base),{headers:{apikey:anon,Authorization:auth}});
  if(!who.ok)return page("Sign in required","<h1>Your staff session is invalid or expired</h1>",401);
  const user=await who.json();
  const role=user?.app_metadata?.role;
  if(!["owner","admin","travel_agent","operations"].includes(role))return page("Access denied","<h1>You are not authorised to view staff job cards</h1>",403);
  const u=new URL(req.url),id=u.searchParams.get("id")??"",number=u.searchParams.get("job_card_number")??"";
  if(!id&&!number)return page("Job card required","<h1>Specify a job-card ID or number</h1>",400);
  const api=new URL("/rest/v1/staff_job_cards",base);
  api.searchParams.set("select","job_card_number,booking_reference,job_title,work_instructions,assigned_staff,department,due_at,job_status,completion_notes,completed_at,created_at");
  api.searchParams.set("limit","1");
  if(id)api.searchParams.set("id",`eq.${id}`);else api.searchParams.set("job_card_number",`eq.${number}`);
  const result=await fetch(api,{headers:{apikey:service,Authorization:`Bearer ${service}`}});
  if(!result.ok)return page("Unavailable","<h1>Could not load this job card</h1>",503);
  const rows=await result.json();
  if(!Array.isArray(rows)||!rows.length)return page("Not found","<h1>Job card not found</h1>",404);
  const j=rows[0];
  const val=(v:string|null)=>v?esc(v):"Not assigned";
  const body=`<article class="sheet"><header class="head"><div class="brand">DISCOVER TOURS &amp; TRAVEL</div><div class="sub">Internal operations • Staff job card</div></header><section class="body"><span class="status">${esc(j.job_status)}</span><h1>${esc(j.job_title)}</h1><div class="label">Job card number</div><div style="font-size:21px;font-weight:800;color:#98753b">${esc(j.job_card_number)}</div><div class="grid"><div><div class="label">Booking reference</div><div class="value">${val(j.booking_reference)}</div></div><div><div class="label">Department</div><div class="value">${val(j.department)}</div></div><div><div class="label">Assigned staff</div><div class="value">${val(j.assigned_staff)}</div></div><div><div class="label">Due date</div><div class="value">${val(j.due_at)}</div></div><div><div class="label">Created</div><div class="value">${val(j.created_at)}</div></div><div><div class="label">Completed</div><div class="value">${val(j.completed_at)}</div></div></div><div class="label">Work instructions</div><div class="block">${val(j.work_instructions)}</div><div class="label">Completion notes</div><div class="block">${val(j.completion_notes)}</div><div class="sign"><div class="line">Assigned staff signature / date</div><div class="line">Supervisor approval / date</div></div></section><footer class="foot">Internal operational document. This job card does not confirm customer payment or authorise changes to booking payment status.</footer></article>`;
  return page("Staff job card",body);
 }catch{return page("Unavailable","<h1>Job-card service temporarily unavailable</h1>",503);}
});