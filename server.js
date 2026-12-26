import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };
const hits = new Map();

function send(res, status, body, type="application/json; charset=utf-8") {
  res.writeHead(status, { "content-type":type, "cache-control":"no-store", "x-content-type-options":"nosniff" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}
function limited(ip) {
  const now = Date.now(); const item = hits.get(ip) || { start:now, count:0 };
  if (now-item.start > 60000) { item.start=now; item.count=0; }
  item.count++; hits.set(ip,item); return item.count > 20;
}
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/healthz") return send(res,200,{status:"ok",service:"global-ai-mvp"});
  if (url.pathname === "/api/reply" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "unknown";
    if (limited(ip)) return send(res,429,{error:"Rate limit exceeded"});
    const expected = process.env.GLOBAL_AI_ACCESS_TOKEN;
    if (!expected) return send(res,503,{error:"AI service is not configured yet"});
    if (req.headers.authorization !== `Bearer ${expected}`) return send(res,401,{error:"Unauthorized"});
    if (!process.env.OPENAI_API_KEY) return send(res,503,{error:"AI provider is not configured yet"});
    let raw = "";
    for await (const chunk of req) { raw += chunk; if (raw.length > 20000) return send(res,413,{error:"Request too large"}); }
    let data; try { data=JSON.parse(raw || "{}"); } catch { return send(res,400,{error:"Invalid JSON"}); }
    const message = String(data.message || "").trim();
    const context = String(data.businessContext || "").slice(0,4000);
    if (!message) return send(res,400,{error:"message is required"});
    try {
      const response = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{ "authorization":`Bearer ${process.env.OPENAI_API_KEY}`, "content-type":"application/json" },
        body:JSON.stringify({ model:process.env.OPENAI_MODEL || "gpt-4.1-mini", input:[
          { role:"system", content:"You draft concise, accurate customer-support replies. Use only the supplied business context; if information is missing, say so and do not invent policies, prices, stock, or promises. Return a draft for human review, not an automatically sent message." },
          { role:"user", content:`Business context:\n${context}\n\nCustomer message:\n${message}` }
        ]})
      });
      const result = await response.json();
      if (!response.ok) return send(res,502,{error:"AI provider request failed",detail:result.error?.message || "Unknown provider error"});
      const text = (result.output || []).flatMap(x=>x.content || []).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
      return send(res,200,{draft:text});
    } catch (e) { return send(res,502,{error:"AI provider unavailable"}); }
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res,405,{error:"Method not allowed"});
  const pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safe = path.normalize(pathname).replace(/^([/\\]*\.\.[/\\])+/, "");
  try {
    const file = await readFile(path.join(root,safe));
    res.writeHead(200,{"content-type":mime[path.extname(safe)] || "application/octet-stream","x-content-type-options":"nosniff"});
    return res.end(req.method==="HEAD" ? undefined : file);
  } catch { return send(res,404,{error:"Not found"}); }
});
server.listen(port,"0.0.0.0",()=>console.log(`GLOBAL AI MVP listening on ${port}`));