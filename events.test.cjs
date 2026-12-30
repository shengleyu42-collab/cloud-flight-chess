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
 r.planes[0][0]=2;r.planes[1][0]=d;round(11);act('roll');act(0);choose(1,0)
 assert.equal(r.planes[1][0],44);assert.equal(r.planes[0][0],-1)
}
r.planes[0][0]=1;r.planes[1][0]=1;r.planes[1][1]=1
prepareRide();choose(1)
r.turn=1;act('roll');act(r.choices.findIndex(m=>m.ids.length===2))
assert.equal(r.planes[0][0],8)
round(9);r.planes[2][0]=34;r.turn=1;act('roll');act(0)
assert.equal(r.planes[0][0],11);assert.equal(r.planes[2][0],-1)
round(0);assert.equal(r.links.length,0)
round(13);act('roll');assert.equal(r.choices[0].to,17);assert.equal(r.choices.length,1);act(0);assert.equal(r.turn,1)
raw=6;act('roll');assert.ok(r.choices.some(m=>m.to===0));act(0);assert.equal(r.turn,1)
round(14);raw=2;act('roll');act(0);choose(1,2);round(0);raw=6
act('roll');act(r.choices.findIndex(m=>m.owner===1))
assert.equal(r.planes[1][2],0);assert.equal(r.planes[0][1],-1)
round(15);r.turn=1;r.planes[1][0]=1;r.planes[1][1]=1;r.planes[0][0]=20
act('roll');act(r.choices.findIndex(m=>m.ids.length===2))
assert.equal(r.planes[0][0],-1);assert.equal(r.planes[1][0],-1);assert.equal(r.planes[1][1],-1)

delete r.ports
r.planes=[[20,-1,-1,-1],[2,12,-1,-1],[43,-1,-1,-1],[-1,-1,-1,-1]]
prepareRide();choose(1)
round(4);r.turn=1;r.event.dirs[1]=-1;raw=3
act('roll');act(r.choices.findIndex(m=>m.ids[0]===1))
assert.equal(r.planes[0][0],17)
assert.equal(r.planes[2][0],-1)
r.turn=2;r.planes[2][0]=38;r.event.dirs[2]=1
act('roll');act(0)
assert.equal(r.planes[1][0],-1)
assert.equal(r.planes[0][0],17)
prepareRide();act(0);act(r.choices.findIndex(m=>m.back));act(r.choices.findIndex(m=>m.skip))
assert.equal(r.turn,1);assert.equal(r.special,false)

function reset(){
 Object.assign(r,create())
 r.planes.forEach(f=>f.fill(-1))
 raw=5
}
function swap(){
 reset();round(14);raw=2;act('roll');choose(1,0);raw=5
 assert.equal(r.ports[1][0],0)
}
swap()
round(3);r.event.side=1;r.planes[1][1]=0
assert.ok(!options(r,0,5).some(m=>m.owner===1),'交换飞机不能违反原色方禁止叠层')
r.planes[1][1]=1
assert.ok(options(r,0,5).some(m=>m.owner===1))
round(7);act('roll');assert.ok(!r.choices.some(m=>m.owner===1))
round(13);act('roll');assert.ok(r.choices.some(m=>m.owner===1))
r.planes[0][1]=18;round(11);raw=3;act('roll');act(0);choose(1,0);raw=5
assert.equal(r.ports[1][0],1);assert.equal(r.planes[1][0],8)
round(15);r.event.side=1;r.planes[0][0]=16;r.ports[0][0]=0
act('roll');act(0);assert.equal(r.planes[0][0],-1);assert.equal(r.planes[1][0],-1)
function ride(kind,d=1,start=10){
 reset();r.planes[0][0]=start;r.planes[1][0]=d
 prepareRide();choose(1);round(kind);r.turn=1;raw=3
}
ride(2);r.event.side=1;act('roll');act(0);assert.equal(r.planes[0][0],13)
ride(3,1,11);r.planes[0][1]=18;act('roll');act(0);assert.equal(r.planes[0][0],11)
ride(7);act('roll');act(0);assert.equal(r.planes[0][0],11)
ride(10);r.event.side=2;r.planes[2][0]=38;act('roll');act(0);assert.equal(r.planes[2][0],37)
ride(15);r.event.side=2;r.planes[2][0]=38;r.planes[3][0]=27
act('roll');act(0);assert.equal(r.planes[0][0],-1);assert.equal(r.planes[2][0],-1);assert.equal(r.planes[3][0],27)
ride(13);act('roll');act(0);assert.equal(r.planes[0][0],16);assert.equal(r.turn,2)
ride(6);act('roll');act(0);assert.equal(r.planes[0][0],16);assert.equal(r.turn,1)
ride(9);r.rules.hit=false;r.planes[2][0]=38;act('roll');act(0);assert.equal(r.planes[2][0],38)


swap();round(1)
assert.ok(!options(r,0,5).some(m=>m.owner===1))
assert.ok(options(r,1,5).some(m=>m.owner===0))
ride(0,56);raw=4;r.planes[2][0]=38
act('roll');act(0)
assert.equal(r.planes[0][0],10)
assert.equal(r.planes[2][0],-1,'反弹净位移为零时仍应沿途撞机')
ride(5,9);r.event.side=1;raw=5;act('roll')
act(r.choices.findIndex(m=>m.to===9))
assert.equal(r.planes[0][0],19)
ride(8,50);r.bonus=true;r.choices=options(r,1,0);act(0)
assert.equal(r.planes[0][0],18)
ride(8,50,50);r.planes[0]=[50,58,58,58];r.bonus=true;r.choices=options(r,1,0);act(0)
assert.equal(r.winner,0)
ride(8);r.bonus=true;r.choices=options(r,1,0);act(1)
assert.equal(r.planes[0][0],48)
ride(1);r.event.side=1;raw=5;act('roll');assert.ok(r.choices.every(m=>m.to!==0))
ride(15,1,24);r.event.side=0;r.planes[0][1]=17
act('roll');act(0)
assert.equal(r.planes[1][0],-1);assert.equal(r.planes[0][0],27)


function prepareRide(){
 round(12)
 assert.equal(r.special,false,'顺风车不能抢在掷骰之前')
 const previous=raw
 raw=5;act('roll')
 act(r.choices.findIndex(m=>m.ids[0]===3&&m.to===0))
 assert.equal(r.special,true)
 r.planes[0][3]=-1
 raw=previous
}
reset();round(12);raw=6;act('roll');act(0)
assert.equal(r.planes[0][0],0);assert.equal(r.special,false);assert.equal(r.turn,0)
raw=3;act('roll');assert.equal(r.special,false);act(0)
assert.equal(r.planes[0][0],3);assert.equal(r.special,true);choose(2)
assert.equal(r.turn,1);assert.equal(r.planes[0][0],3)
reset();round(12);raw=2;act('roll')
assert.equal(r.turn,1);assert.equal(r.special,false)
for(let p=0;p<4;p++){
 reset();round(12);r.event.side=p;r.turn=p;raw=5
 act('roll');act(0);assert.equal(r.special,true)
 const start=r.round,q=(p+1)%4
 draw=9;choose(q)
 assert.equal(r.turn,q);assert.equal(r.round,start+Number(p===3))
 assert.equal(r.links[0].end,r.round+1)
}
reset();round(12);r.event.side=2;r.turn=2;act('roll');act(0)
r.seats[0]={time:Date.now()}
for(let i=0;i<2;i++){r.due=0;ctx.game.tick(r)}
assert.equal(r.turn,3);assert.equal(r.links.length,1)

for(const kind of [11,14])for(let p=0;p<4;p++){
 reset();round(kind);r.event.side=p;r.turn=p
 assert.equal(r.special,false)
 raw=6;act('roll');act(0)
 assert.equal(r.turn,p);assert.equal(r.special,false)
 raw=3;act('roll');act(0)
 assert.equal(r.planes[p][0],3);assert.equal(r.special,true)
 assert.equal(r.rolls[p],6)
 act(0);act(r.choices.findIndex(m=>m.back))
 draw=9;choose((p+1)%4,0)
 assert.equal(r.turn,(p+1)%4);assert.equal(r.special,false)
 if(kind===11)assert.equal(r.planes[p][0],-1)
 else assert.equal(r.ports[p][1],(p+1)%4)
}
reset();round(14);raw=2;act('roll')
assert.equal(r.special,true);act(r.choices.findIndex(m=>m.skip));assert.equal(r.turn,1)
reset();round(11);raw=2;act('roll')
assert.equal(r.special,false);assert.equal(r.turn,1)
const server=require('./server.js')
for(const kind of [11,12,14])for(let p=0;p<4;p++){
 const host=server.play({action:'create'})
 const code=host.code,room=server.rooms.get(code)
 const players=[host,...Array.from({length:3},()=>server.play({action:'join',code}))]
 const q=(p+1)%4
 function send(i,action,rev=room.rev){return server.play({code,token:players[i].token,action,rev})}
 room.event={kind,side:p,dirs:[1,1,1,1]}
 room.turn=p;room.last=3;room.rolls[p]=3
 room.planes[p][0]=2;room.choices=server.options(room,p,3)
 send(p,0);assert.equal(room.special,true)
 const rev=room.rev
 for(let i=0;i<4;i++)if(i!==p){send(i,0);send(i,'roll')}
 assert.equal(room.rev,rev);assert.equal(room.turn,p)
 send(p,0);send(p,0,rev);send(q,0)
 assert.equal(room.rev,rev+1);assert.equal(room.special,true)
 send(p,0);assert.equal(room.turn,q)
 send(p,0,rev+1);send(q,'roll',rev+1);send(p,'roll')
 assert.equal(room.rev,rev+2);assert.equal(room.turn,q)
 send(q,'roll');assert.equal(room.rev,rev+3);assert.equal(room.rolled.player,q)
 server.rooms.delete(code)
}


// 蓝方从第 1 格走到第 4 格，撞到外圈第 17 格的红机。
ride(0,1,17)
r.planes[0][1]=30
r.links.push({p:0,i:1,q:2,end:r.round+1})
act('roll');act(0)
assert.equal(r.planes[0][0],-1)
assert.equal(r.links.length,1)
assert.equal(r.links[0].i,1)
assert.match(r.log[0],/顺风车提前结束/)
r.turn=0;raw=5;act('roll');act(0)
assert.equal(r.planes[0][0],0)
r.turn=1;raw=1;act('roll');act(0)
assert.equal(r.planes[0][0],0)
ride(9,1,18);r.event.side=1;act('roll');act(0)
assert.equal(r.links.length,0)
ride(10,1,17);act('roll');act(0)
assert.equal(r.links.length,1)
ride(15);r.event.side=2;r.planes[2][0]=38
act('roll');act(0);assert.equal(r.links.length,0)
ride(0,1,20);r.planes[0][1]=17;act('roll');act(0)
assert.equal(r.planes[0][1],-1);assert.equal(r.links.length,1)
ride(0);r.turn=2;r.planes[2][0]=37;act('roll');act(0)
assert.equal(r.planes[1][0],-1);assert.equal(r.links.length,1)
ride(0);r.event={kind:11,side:0,title:'拿来吧你',dirs:[1,1,1,1]}
r.turn=0;act('roll');act(0);choose(1,0)
assert.equal(r.links.length,0)

