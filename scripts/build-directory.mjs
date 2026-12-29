import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = new URL("../", import.meta.url);
const source = new URL("projects.json", root);
const target = new URL("index.html", root);
const entries = JSON.parse(readFileSync(source, "utf8"));
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const seen = new Set();
for (const item of entries) {
  for (const key of ["name", "url", "description", "icon"]) {
    if (typeof item[key] !== "string" || !item[key].trim()) throw new Error("Missing " + key);
  }
  const url = new URL(item.url);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".sitiova.cl") || url.hostname === "www.sitiova.cl" || url.pathname !== "/" || url.username || url.password || url.port || url.search || url.hash) throw new Error("Invalid project URL");
  if (seen.has(url.hostname)) throw new Error("Duplicate subdomain");
  seen.add(url.hostname);
  if (!/^assets\/project-icons\/[a-z0-9-]+\.(svg|webp|png)$/.test(item.icon) || !existsSync(new URL(item.icon, root))) throw new Error("Missing project icon: " + item.icon);
}
const html = entries.map(item => {
  const host = new URL(item.url).hostname;
  return '        <li><a class="project-link" href="'+esc(item.url)+'"><img class="project-icon" src="'+esc(item.icon)+'" width="64" height="64" alt=""><div class="project-body"><h3>'+esc(item.name)+'</h3><p>'+esc(item.description)+'</p><span class="project-host">'+esc(host)+'</span></div><span class="project-cta">Visitar sitio</span></a></li>';
}).join("\n");
const schema = {"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Sitiova","url":"https://sitiova.cl/","inLanguage":"es-CL"},{"@type":"CollectionPage","name":"Directorio de proyectos de Sitiova","url":"https://sitiova.cl/","inLanguage":"es-CL","mainEntity":{"@type":"ItemList","itemListElement":entries.map((item,i)=>({"@type":"ListItem","position":i+1,"item":{"@type":"WebSite","name":item.name,"description":item.description,"url":item.url}}))}}]};
const replaceBetween = (body, start, end, replacement) => {
  const a=body.indexOf(start), b=body.indexOf(end);
  if (a<0 || b<a) throw new Error("Missing directory markers");
  return body.slice(0,a+start.length)+replacement+body.slice(b);
};
let page=readFileSync(target,"utf8");
page=replaceBetween(page,"<!-- projects:start -->","<!-- projects:end -->","\n"+html+"\n        ");
page=replaceBetween(page,"<!-- directory-schema:start -->","<!-- directory-schema:end -->",'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script>');
writeFileSync(target,page,"utf8");
console.log("Directory generated:",entries.length,"project(s)");
