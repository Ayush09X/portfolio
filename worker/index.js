// Build step injects a map of immutable, embedded portfolio assets into this module.
const assets = /* ASSET_MAP */ {};
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function keyForVisitor(request,body){
 const account=request.headers.get('oai-authenticated-user-id');
 const browser=body?.visitorId;
 const identity=account?'account:'+account:
    typeof browser==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(browser)?'browser:'+browser:null;
 if(!identity)return null;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(identity));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
async function countVisitors(request,env){
 if(!env.DB)return json({error:'Counter unavailable'},503);
 if(request.method==='POST'){
   const origin=request.headers.get('origin');
   if(origin&&origin!==new URL(request.url).origin)return json({error:'Origin not allowed'},403);
   let body;try{body=await request.json()}catch{return json({error:'Invalid request'},400)}
   const key=await keyForVisitor(request,body);
   if(key)await env.DB.prepare('INSERT OR IGNORE INTO unique_visitors (visitor_key) VALUES (?)').bind(key).run();
 }else if(request.method!=='GET')return json({error:'Method not allowed'},405);
 const row=await env.DB.prepare('SELECT COUNT(*) AS count FROM unique_visitors').first();
 return json({count:Number(row?.count??0)});
}
export default {
 async fetch(request,env){
   const url=new URL(request.url);
   if(url.pathname==='/api/visitors'){
      try{return await countVisitors(request,env)}catch(e){console.error('Visitor counter unavailable',String(e));return json({error:'Counter unavailable'},503)}
   }
   if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
   let path=url.pathname;
   if(!path.endsWith('/')&&!assets[path]&&assets[path+'/']){url.pathname=path+'/';return Response.redirect(url.toString(),308)}
   const entry=assets[path];
   if(!entry)return new Response('Not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   const [type,encoded]=entry;
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':type,'Content-Length':String(bytes.length),'Cache-Control':type.startsWith('text/html')?'no-cache':'public,max-age=3600','X-Content-Type-Options':'nosniff'}});
 }
};
