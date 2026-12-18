import {createRequire} from 'node:module'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const esbuild=require(process.env.HIVE_ESBUILD||'esbuild')
const {outputFiles}=await esbuild.build({entryPoints:['panel.jsx'],write:false,format:'cjs',external:['react'],bundle:true,target:'es2022',loader:{'.css':'text','.png':'dataurl'}})
fs.writeFileSync('client.js',"window.__ModuleLoader__.load({id:'dsh-local-hive',factory:(require)=>{var module={exports:{}},exports=module.exports;\n"+outputFiles[0].text+"\nreturn module.exports}})\n")
