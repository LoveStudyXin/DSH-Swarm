import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createEngine,hiveBackends} from '../engine.js'
import {aid,initialMembers,name,scene} from '../model.js'
import {stage} from '../vendor/tests/fixtures/room-stage.mjs'

const agy='acp:agy'
test('Antigravity 保留原版 agy 预设，优先插件目录，保留命令行回退',async t=>{
  const {dataRoot}=await stage(t,[],async()=> 'PASS')
  const specs=async()=> (await hiveBackends(dataRoot)).ACP_PRESETS.filter(x=>x.key==='agy')
  const preset=await specs()
  assert.deepEqual(preset.map(s=>s.key),['agy'])
  assert.equal(preset[0].command,'agy')
  assert.deepEqual(preset[0].args,['acp'])
  await mkdir(join(dataRoot,'bin'))
  const file=join(dataRoot,'bin','agy')
  await writeFile(file,'',{mode:0o700})
  assert.equal((await specs())[0].command,file)
})
test('普通建群不自动勾选 Antigravity，明确选它牵头或单聊时加入',()=>{
  const local=['acp:dsh','codex','claude',agy]
  assert.deepEqual(initialMembers(local,local[0],false),local.slice(0,3))
  assert.deepEqual(initialMembers(local,agy,false),local)
  assert.deepEqual(initialMembers(local,agy,true),[agy])
  assert.equal(name(agy),'Antigravity')
  assert.equal(aid(agy+'@node'),'agy')
})
test('模拟成员验证 Antigravity 的群组、地图和权限限制',async t=>{
  const ids=[agy,'codex']
  const fake=await stage(t,ids,async({agent,text,call})=>{
    if(/has an answer of their own/.test(text))return 'both ready'
    await call('work',{done:agent+' ready'})
    return 'PASS'
  })
  const e=createEngine(fake.dataRoot,{work:fake.dataRoot,makeHub:()=>({
    rooms:fake.rooms,list:async({only})=>ids.filter(id=>only.includes(id)).map(id=>({id,installed:true,auth:'unknown'})),dispose:async()=>{}
  })})
  const create=m=>e.request({op:'create',nonce:randomUUID(),agents:ids,goal:'status',each:true,modes:{[agy]:m},confirm:true})
  try{
    await assert.rejects(create('bypassPermissions'),/权限/)
    const s=await create('default')
    assert.equal(s.network.enabled,false)
    await fake.settle()
    const r=(await e.request({op:'state'})).rooms[0]
    assert.ok(r.members.some(m=>m.agent===agy))
    assert.deepEqual(r.tasks.map(t=>t.result).sort(),['acp:agy ready','codex ready'])
    assert.equal(scene([r],s.catalog,false)[0].cells.find(c=>c.catalogId===agy).room,r.id)
  }finally{await e.close()}
})
