const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
for(const file of ['server.js','sites-worker.mjs']){
 const js=fs.readFileSync(__dirname+'/'+file,'utf8')
 let raw=6
 const randomInt=(a,b)=>b?raw:a===5&&raw===5?4:0
 const g={randomInt,crypto:{randomInt}}
 vm.runInNewContext(js.slice(js.indexOf('const colors='),js.indexOf('function play(')),g)
 function setup(kind=0,side=0,p=0,q=1,lift='56'){
 const r=g.create({lift})
 r.planes[p]=[58,58,58,-1]
 r.ports[p][3]=q
 r.event={kind,side,title:'测试',dirs:[1,1,1,1]}
 r.turn=p
 return r
 }
 const takeoff=m=>m.owner===undefined&&m.ids[0]===3&&m.to===0
 function act(r,a){r.rolled=null;g.step(r,r.turn,a)}
 const r=setup()
 act(r,'roll')
 assert.ok(r.choices.some(takeoff),'最后一架在对方机场，应允许保护起飞')
 act(r,0)
 assert.equal(r.planes[0][3],0);assert.equal(r.ports[0][3],0);assert.equal(r.turn,0)
 assert.ok(!g.options(r,1,5).some(m=>m.owner===0))
 raw=3;act(r,'roll');act(r,0)
 assert.equal(r.planes[0][3],3);assert.equal(r.turn,1)
 for(const d of [-1,0,1,51,57]){
 const s=setup();s.planes[0][0]=d
 assert.ok(!g.options(s,0,6).some(takeoff))
 }
 const multi=setup();multi.planes[0][1]=-1;multi.ports[0][1]=2
 assert.equal(g.options(multi,0,5).length,2)
 raw=6;act(multi,'roll');act(multi,0)
 assert.ok(!g.options(multi,0,6).some(takeoff))
 const bonus=setup(8);bonus.bonus=true
 assert.equal(g.options(bonus,0,0)[0].to,58)
 const ride=setup(12);raw=5;act(ride,'roll');act(ride,0)
 assert.ok(ride.special);act(ride,0);act(ride,0)
 assert.equal(ride.links[0].i,3)
 raw=6
 const swap=setup(14)
 swap.ports[0][3]=0
 raw=2;act(swap,'roll');assert.ok(swap.special)
 act(swap,0);act(swap,0)
 assert.equal(swap.ports[0][3],1);assert.equal(swap.ports[1][0],0)
 swap.turn=0;swap.event.kind=0;raw=5;act(swap,'roll')
 assert.ok(swap.choices.some(takeoff));assert.ok(swap.choices.some(m=>m.owner===1))
 act(swap,swap.choices.findIndex(m=>m.owner===1))
 assert.equal(swap.planes[1][0],0)
 assert.ok(g.options(swap,0,5).some(takeoff))
 const collision=setup(15,1);collision.planes[1][0]=39
 act(collision,'roll');act(collision,0)
 assert.equal(collision.planes[0][3],-1);assert.equal(collision.ports[0][3],0)
 assert.equal(collision.planes[1][0],-1)
 const ai=setup();ai.seats[2]={time:Date.now()};ai.due=0
 g.tick(ai);ai.rolled.until=0;ai.due=0;g.tick(ai)
 assert.equal(ai.planes[0][3],0)
 raw=6

 for(let k=0;k<16;k++)for(let p=0;p<4;p++)for(let q=0;q<4;q++)if(q!==p)
 for(const side of [p,q])for(const lift of ['6','56','246','123456'])
 for(raw=1;raw<=6;raw++){
 if(k===6&&raw<5)continue
 const s=setup(k,side,p,q,lift)
 act(s,'roll')
 const value=k===7?Math.floor(raw/2):raw
 const allowed=lift.includes(String(value))&&!(k===1&&side===q)
 assert.equal(s.choices.some(takeoff),allowed,JSON.stringify({k,p,q,side,lift,raw}))
 if(allowed){
 act(s,s.choices.findIndex(takeoff))
 assert.equal(s.planes[p][3],0);assert.equal(s.ports[p][3],p)
 }
 if(raw===6){assert.equal(s.turn,p);assert.equal(s.special,false)}
 }
 raw=6
}
