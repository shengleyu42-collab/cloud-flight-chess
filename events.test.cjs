const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const source=fs.readFileSync(__dirname+'/sites-worker.mjs','utf8').split('export default')[0]
const ctx={crypto:require('crypto').webcrypto}
vm.runInNewContext(source+'\nglobalThis.game={create,step,beginRound,tick,options}',ctx)
const {create,step,beginRound,options}=ctx.game
let draw=0,raw=3
ctx.randomInt=(a,b)=>b?raw:a===25?draw:0
const r=create()
function round(k){draw=k+9;beginRound(r)}
const counts=Array(16).fill(0)
for(draw=0;draw<25;draw++){beginRound(r);counts[r.event.kind]++}
assert.deepEqual(counts,[10,...Array(15).fill(1)])
function act(a){r.rolled=null;step(r,r.turn,a)}
function choose(q,i){act(0);const id=r.choices.findIndex(m=>m.q===q&&m.j===i);assert.ok(id>=0);act(id)}
r.planes[0][0]=5
for(const d of [-1,54,58]){
 r.planes[0][0]=5;r.planes[1][0]=d;round(11);choose(1,0)
 assert.equal(r.planes[1][0],44);assert.equal(r.planes[0][0],-1)
}
r.planes[0][0]=1;r.planes[1][0]=1;r.planes[1][1]=1
round(12);choose(1)
r.turn=1;act('roll');act(r.choices.findIndex(m=>m.ids.length===2))
assert.equal(r.planes[0][0],8)
round(9);r.planes[2][0]=34;r.turn=1;act('roll');act(0)
assert.equal(r.planes[0][0],11);assert.equal(r.planes[2][0],-1)
round(0);assert.equal(r.links.length,0)
round(13);act('roll');assert.equal(r.choices[0].to,17);assert.equal(r.choices.length,1);act(0);assert.equal(r.turn,1)
raw=6;act('roll');assert.ok(r.choices.some(m=>m.to===0));act(0);assert.equal(r.turn,1)
round(14);choose(1,2)
act('roll');act(r.choices.findIndex(m=>m.owner===1))
assert.equal(r.planes[1][2],0);assert.equal(r.planes[0][1],-1)
round(15);r.turn=1;r.planes[1][0]=1;r.planes[1][1]=1;r.planes[0][0]=20
act('roll');act(r.choices.findIndex(m=>m.ids.length===2))
assert.equal(r.planes[0][0],-1);assert.equal(r.planes[1][0],-1);assert.equal(r.planes[1][1],-1)

delete r.ports
r.planes=[[20,-1,-1,-1],[2,12,-1,-1],[43,-1,-1,-1],[-1,-1,-1,-1]]
round(12);choose(1)
round(4);r.turn=1;r.event.dirs[1]=-1;raw=3
act('roll');act(r.choices.findIndex(m=>m.ids[0]===1))
assert.equal(r.planes[0][0],17)
assert.equal(r.planes[2][0],-1)
r.turn=2;r.planes[2][0]=38;r.event.dirs[2]=1
act('roll');act(0)
assert.equal(r.planes[1][0],-1)
assert.equal(r.planes[0][0],17)
round(12);act(0);act(r.choices.findIndex(m=>m.back));act(r.choices.findIndex(m=>m.skip))
assert.equal(r.turn,0);assert.equal(r.special,false)

