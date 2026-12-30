const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto')
const html=fs.readFileSync(__dirname+'/飞行棋.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const source=fs.readFileSync(__dirname+'/server.js','utf8')
let now=10000,kind=12,raw=3
const server={Date:{now:()=>now},crypto:{...crypto,randomInt:(a,b)=>b?raw:a===25?kind+9:a===5&&raw!==6?3:0}}
vm.runInNewContext(source.slice(source.indexOf('const colors='),source.indexOf('module.exports'))+'\nthis.rooms=rooms',server)
function client(p){
 const nodes={},jobs=new Map()
 let seq=0
 const ctx={crypto,location:{hash:'',protocol:'https:'},sessionStorage:{getItem(){},setItem(){},removeItem(){}},
 document:{getElementById(id){return nodes[id]??={value:4,style:{setProperty(){}},querySelector(){return {}},isConnected:true}}},
 Date:{now:()=>now+p*60000},AbortSignal:{timeout(){}},clearTimeout:i=>jobs.delete(i),
 setTimeout:(fn,ms)=>{jobs.set(++seq,{fn,time:now+ms});return seq},
 fetch:async(url,opts)=>{
 const data=JSON.parse(opts.body)
 if(ctx.drop==='before'){ctx.drop=null;throw Error('lost request')}
 const json=JSON.stringify({...server.play(data),serverTime:now})
 if(ctx.drop==='after'){ctx.drop=null;throw Error('lost response')}
 if(ctx.hold)await new Promise(resolve=>ctx.release=resolve)
 return {ok:true,status:200,json:async()=>JSON.parse(json)}
 }}
 vm.runInNewContext(script+'\nthis.view=()=>state',ctx)
 ctx.finishDice=()=>{for(const [id,j] of jobs)if(j.time<=now&&String(j.fn).includes('popup')){jobs.delete(id);j.fn()}}
 ctx.nodes=nodes
 return ctx
}
async function test(){
 const clients=[0,1,2,3].map(client),[red,blue]=clients
 await red.request('create',{rules:{lift:'123456'}})
 const code=red.view().code,r=server.rooms.get(code)
 for(const c of clients.slice(1))await c.request('join',{code})
 const poll=()=>Promise.all(clients.map(c=>c.request()))
 await poll()
 await red.request('roll')
 await poll()
 now+=450;red.hold=true
 const slow=red.request()
 now+=1650;red.finishDice()
 assert.match(red.nodes.moves.innerHTML,/起飞/)
 red.hold=false;red.release();await slow
 assert.match(red.nodes.moves.innerHTML,/起飞/,'迟到的轮询不应重新锁定行动')
 for(const drop of ['before','after','before']){
 red.drop=drop
 const rev=r.rev
 await red.request(0)
 await poll()
 assert.equal(r.rev,rev+1,'丢包后操作应只生效一次')
 }
 assert.equal(r.turn,1);assert.equal(r.links.length,1)
 blue.drop='after';await blue.request('roll');await poll()
 assert.equal(r.rev,5)
 for(const c of clients)assert.equal(c.view().rev,r.rev)
 let actions=0,rounds=0
 for(kind=0;kind<=15;kind++)for(let side=0;side<4;side++){
 const group=[0,1,2,3].map(client)
 await group[0].request('create')
 const id=group[0].view().code,room=server.rooms.get(id)
 for(const c of group.slice(1))await c.request('join',{code:id})
 if(room.event.side!==-1)room.event.side=side
 room.planes.forEach(f=>{f[0]=3;f[1]=51})
 const sync=()=>Promise.all(group.map(c=>c.request()))
 await sync()
 for(let i=0;i<64&&room.round===1;i++){
 const p=room.turn,c=group[p],rev=room.rev
 const a=room.choices.length?0:'roll'
 raw=room.rolls[p]===null?6:3
 const stale={action:a,code:id,token:c.view().token,rev}
 const watcher=group[(p+1)%4]
 watcher.hold=true
 const delayed=watcher.request()
 now+=[40,250,800,2200][i%4]
 c.drop=i%2?'before':'after'
 await c.request(a)
 assert.equal(room.rev,rev+1)
 now+=250
 server.play(stale)
 assert.equal(room.rev,rev+1)
 watcher.hold=false;watcher.release();await delayed
 assert.equal(watcher.view().rev,rev)
 now+=2100
 await sync()
 for(const x of group){
 const v=x.view()
 assert.equal(v.rev,room.rev);assert.equal(v.turn,room.turn)
 assert.equal(v.event.kind,room.event.kind)
 assert.equal(JSON.stringify(v.planes),JSON.stringify(room.planes))
 assert.equal(JSON.stringify(v.choices),JSON.stringify(room.choices))
 assert.equal(JSON.stringify(v.rolls),JSON.stringify(room.rolls))
 }
 actions++
 }
 assert.equal(room.round,2)
 rounds++
 server.rooms.delete(id)
 }
 for(const phase of ['roll','move','event','target']){
 kind=12;raw=3
 const host=server.play({action:'create',rules:{lift:'123456'}}),id=host.code,room=server.rooms.get(id)
 const peers=[1,2,3].map(()=>server.play({action:'join',code:id}))
 const send=a=>server.play({code:id,token:host.token,action:a,rev:room.rev})
 if(phase!=='roll'){send('roll');now+=2100}
 if(phase==='event'||phase==='target')send(0)
 if(phase==='target')send(0)
 const rev=room.rev
 const heartbeat=()=>peers.forEach(peer=>server.play({code:id,token:peer.token}))
 now=room.seats[0].time+14999;heartbeat();server.tick(room)
 assert.equal(room.rev,rev)
 now+=201;heartbeat();server.tick(room)
 assert.equal(room.rev,rev+1)
 const restored=server.play({code:id,token:host.token,rev,action:phase==='roll'?'roll':0})
 assert.equal(restored.rev,rev+1)
 assert.equal(restored.human[0],true)
 now+=2500;heartbeat();server.tick(room)
 assert.equal(room.rev,rev+1)
 server.rooms.delete(id)
 }


 process.stdout.write(JSON.stringify({rounds,actions}))


}
test().catch(e=>{process.stderr.write(e.stack);process.exitCode=1})
