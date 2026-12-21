import fs from 'node:fs';import path from 'node:path';
const assets={};
const contentTypes={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.gif':'image/gif','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.pdf':'application/pdf','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,e.name);if(e.isDirectory()){if(!['server','.openai','drizzle'].includes(e.name))walk(p);continue;}
 const type=contentTypes[path.extname(e.name)];if(!type)continue;
 // Only include assets used by the current portfolio, not old transition variants.
 if(p.startsWith('dist/assets/')&&!p.startsWith('dist/assets/shigure-mask/')&&!p.includes('profile'))continue;
 let route='/'+path.relative('dist',p).split(path.sep).join('/');
 const entry=[type,fs.readFileSync(p).toString('base64')];assets[route]=entry;
 if(route.endsWith('/index.html'))assets[route.slice(0,-'index.html'.length)]=entry;
}}
// Generate discovery metadata from the actual built pages each time.
const origin=(process.env.SITE_ORIGIN||'').replace(/\/$/,'');
const pages=[];
function listPages(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,e.name);
 if(e.isDirectory()){if(!['server','.openai','drizzle','assets'].includes(e.name))listPages(p);}
 else if(e.name==='index.html')pages.push(origin+'/'+path.relative('dist',path.dirname(p)).split(path.sep).join('/')+(path.dirname(p)==='dist'?'':'/'));
}}
listPages('dist');
if(origin)fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.sort().map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>\n');
if(!origin)fs.rmSync('dist/sitemap.xml',{force:true});
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n'+(origin?'Sitemap: '+origin+'/sitemap.xml\n':''));
walk('dist');
fs.mkdirSync('worker-dist',{recursive:true});
fs.writeFileSync('worker-dist/index.mjs',fs.readFileSync('worker/index.js','utf8').replace('/* ASSET_MAP */ {}',JSON.stringify(assets)));

console.log('Embedded '+Object.keys(assets).length+' static routes into Worker.');
