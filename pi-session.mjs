#!/usr/bin/env node
// pi-acp passes a Pi command but no extra arguments. Only its RPC child needs
// the Hive extension. Other invocations (e.g. --version) stay unchanged.
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
const args=process.argv.slice(2)
const {HIVE_PI_COMMAND:command,HIVE_PI_MODEL:model,...env}=process.env
if(!command)throw Error('Pi CLI unavailable')
if(env.HIVE_PI_PEERS&&args.includes('rpc'))args.push('--extension',fileURLToPath(new URL('./pi-tools.mjs',import.meta.url)))
if(model&&args.includes('rpc')&&!args.includes('--session'))args.push('--model',model)
if(process.execve)process.execve(command,[command,...args],env)
else{
  const p=spawn(command,args,{env,stdio:'inherit'})
  for(const sig of ['SIGTERM','SIGINT','SIGHUP'])process.on(sig,()=>p.kill(sig))
  p.on('exit',code=>process.exitCode=code??1)
}
