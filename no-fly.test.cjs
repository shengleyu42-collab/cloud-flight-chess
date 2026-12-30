const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const game=require('./server.js')
const room=game.create({lift:'123456'})
room.special=false
for(let p=0;p<4;p++)for(let x=0;x<58;x++)for(let n=1;n<=6;n++){
 room.planes[p]=[x,x,-1,58]
 room.event={kind:0,side:-1,dirs:[1,1,1,1]}
 const normal=game.options(room,p,n).filter(m=>!m.ids.includes(2))
 room.event.kind=1;room.event.side=p
 assert.deepEqual(game.options(room,p,n),normal)
 assert.ok(normal.some(m=>m.ids.length===2))
}
const html=fs.readFileSync(__dirname+'/飞行棋.html','utf8')
const script=html.split('<script>')[1].split('function saveSeat')[0]
const elements={},timers=[]
let calls=0
const ctx={
 document:{getElementById(id){return elements[id]??={value:4,style:{setProperty(){}},querySelector(){return {}},isConnected:true}}},
 Date:{now:()=>++calls<=2?1999:2000},
 setTimeout:fn=>timers.push(fn)
}
vm.runInNewContext(script,ctx)
Object.assign(room,{p:0,turn:0,human:[true,false,false,false],rolled:{player:0,value:3,until:2000}})
room.event.side=0;room.event.title='禁飞'
room.planes=[[0,-1,-1,-1],[-1],[-1],[-1]]
room.choices=game.options(room,0,3)
ctx.render(room)
calls=3
if(timers.length)timers.shift()()
ctx.render(room)
assert.match(elements.moves.innerHTML,/前进 3/)
assert.match(elements.board.innerHTML,/class="pick" data-id="0"/)
room.rolled.until=0
game.step(room,0,0)
assert.equal(room.planes[0][0],3)
