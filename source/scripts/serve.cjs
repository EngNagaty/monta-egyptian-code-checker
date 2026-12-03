// Optional localhost static preview; never receives or processes project data.
const http=require('node:http');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const allowed=new Set(['index.html','app.css','app.js','assistant.js','engine.js','report.js','workflow.js','audit.js','rules-data.js','samples-data.js','rules.json','rules.schema.json']);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer((request,response)=>{
 if(!['GET','HEAD'].includes(request.method)){response.writeHead(405);response.end();return;}
 let name;try{name=decodeURIComponent(new URL(request.url,'http://localhost').pathname).slice(1)||'index.html';}catch{response.writeHead(400);response.end();return;}
 if(!allowed.has(name)){response.writeHead(404);response.end();return;}
 const file=path.join(root,name);if(!fs.existsSync(file)){response.writeHead(404);response.end('Run npm run build first');return;}
 response.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
 if(request.method==='HEAD')response.end();else fs.createReadStream(file).pipe(response);
});
server.listen(Number(process.env.PORT)||4173,'127.0.0.1',()=>console.log('Local preview: http://127.0.0.1:'+server.address().port));
