import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const out = await build({entryPoints:['src/demo.tsx'],bundle:true,minify:true,write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
const js = out.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script');
const css = await readFile('src/style.css','utf8');
const html = `<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>جست‌وجوی فارسی | Persian Search Match</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
await mkdir('dist',{recursive:true});
await writeFile('dist/persian-search-match.html',html);
