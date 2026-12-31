const http=require('node:http'), crypto=require('node:crypto'),fs=require('node:fs')
const colors=['红','蓝','绿','黄'],rooms=new Map()
const four=f=>Array.from({length:4},(_,i)=>f(i))
const active=(r,p)=>!!r.seats[p]&&Date.now()-r.seats[p].time<15000
const titles=['平静天空','禁飞','没有门了','鸭梨很大','风暴天气','老司机带带我','疯狂时刻','有点丧','运气大爆发','大脚怪','不幸中的万幸','拿来吧你','顺风车','御风而行','偷梁换柱','荣了']
function beginRound(r){
 const kind=Math.max(0,crypto.randomInt(25)-9)
 const side=[1,2,3,5,9,10,11,12,14,15].includes(kind)?crypto.randomInt(4):-1
 r.event={kind,side,title:titles[kind],dirs:four(()=>kind===4&&crypto.randomInt(2)?-1:1)}
 r.round++
 r.last=0
 r.rolls=four(()=>null)
 r.turn=0
 r.bonus=false
 r.ports??=four(p=>Array(r.rules.n).fill(p))
 r.links=(r.links||[]).filter(l=>l.end>=r.round)
 r.selected=null
 r.choices=[]
 r.special=false
}
function init(r){
 Object.assign(r,{links:[],ports:four(p=>Array(r.rules.n).fill(p)),planes:four(()=>Array(r.rules.n).fill(-1)),round:0,winner:-1,rolled:null,log:[],due:Date.now()+1500})
 beginRound(r)
}
const affected=(r,p,k)=>r.event.kind===k&&r.event.side===p
function dice(k){
 return k===6?(crypto.randomInt(5)<2?6:5):crypto.randomInt(1,7)
}
function enemies(r,p,x){
 const hits=[]
 if(!r.rules.hit||x>=52)return hits
 const radius=affected(r,p,9)?1:0
 r.planes.forEach((fleet,q)=>{
 if(q===p)return
 fleet.forEach((d,i)=>{
 if(d<0||d>=52)return
 const gap=Math.abs((d+13*q)%52-(x+13*p)%52)
 if(Math.min(gap,52-gap)<=radius)hits.push([q,i])
 })
 })
 return hits
}
const airport=(r,p,i)=>r.ports?.[p][i]??p
const planeName=(p,i)=>colors[p]+(i+1)+' 号'
function specials(r,i){
 const {kind,side:p}=r.event,choices=[]
 if(kind===12)colors.forEach((c,q)=>{if(p!==q)choices.push({ids:[],q,label:"跟随"+c+"方"})})
 else r.planes.forEach((fleet,q)=>fleet.forEach((d,j)=>{
 if(q===p||kind===14&&(d!==-1||airport(r,q,j)!==q))return
 const label=planeName(q,j)+(d<0?' · 机场':d===58?' · 终点':d>=52?' · 冲刺 '+(d-51):' · '+d+' 格')
 choices.push({ids:[],q,j,label})
 }))
 if(!choices.length)return []
 if(i===undefined){
 choices.length=0
 r.planes[p].forEach((d,id)=>{
 if(kind===14?d===-1&&airport(r,p,id)===p:d>=0&&d<(kind===11?52:58))
 choices.push({ids:[id],label:planeName(p,id)+(d<0?' · 机场':' · '+d+' 格')})
 })
 if(!choices.length)return []
 }else choices.push({ids:[],back:true,label:'重新选择'})
 choices.push({ids:[],skip:true,label:'放弃事件'})
 return choices
}
function finishGroundedRides(r){
 let message=''
 if(r.links?.length)r.links=r.links.filter(({p,i})=>{
 if(r.planes[p][i]>=0)return true
 message+='，'+planeName(p,i)+'顺风车提前结束'
 return false
 })
 return message
}
function specialStep(r,p,m){
 const {kind,title}=r.event
 if(m.back||m.ids.length){
 r.selected=m.ids[0]??null
 r.choices=specials(r,r.selected??undefined)
 return
 }
 if(m.skip)note(r,colors[p]+'方放弃'+title)
 else{
 const i=r.selected,{q,j}=m
 if(kind===11){
 r.planes[q][j]=(r.planes[p][i]+13*(p-q)+52)%52
 r.ports[q][j]=q
 r.planes[p][i]=-1
 }else if(kind===12){
 r.links=r.links.filter(l=>l.p!==p||l.i!==i)
 r.links.push({p,i,q,end:r.round+(q<p?2:1)})
 }else{
 r.ports[p][i]=q;r.ports[q][j]=p
 }
 note(r,title+' · '+planeName(p,i)+(kind===12?' 跟随'+colors[q]+'方':(kind===11?' 拉来':' 交换了 ')+planeName(q,j))+finishGroundedRides(r))
 }
 r.selected=null;r.special=false;r.choices=[]
 nextTurn(r,p)
}
function strike(r,p,ids,x,messages){
 let revenge=false
 for(const [q,i] of enemies(r,p,x)){
 const save=affected(r,q,10),atStart=r.planes[q][i]===0
 r.planes[q][i]=save?Math.max(0,r.planes[q][i]-1):-1
 messages.push(planeName(q,i)+(!save?'回机场':atStart?'原地保留':'后退一格'))
 if(affected(r,q,15))revenge=true
 }
 if(revenge){
 for(const i of ids)r.planes[p][i]=-1
 messages.push('荣了！'+colors[p]+'方撞击飞机也回机场')
 }
 return revenge
}
function follow(r,q,legs,messages){
 for(const link of r.links||[]){
 const {p,i}=link
 if(link.q!==q)continue
 const team=r.planes[p],start=team[i]
 if(start<0||start===58)continue
 const path=[]
 let x=start
 for(const delta of legs){
 let dir=Math.sign(delta)
 for(let n=0;n<Math.abs(delta);n++){
 if(x===58)dir=-1
 if(x===0&&dir<0)break
 x+=dir;path.push(x)
 }
 }
 if(!path.length)continue
 const dest=path.at(-1)
 if(affected(r,p,3)&&dest!==58&&team.some((d,j)=>j!==i&&d===dest))continue
 messages.push(planeName(p,i)+'搭顺风车')
 for(const x of path){
 team[i]=x
 if(strike(r,p,[i],x,messages))break
 }
 if(team[i]>=0)messages.push(planeName(p,i)+(dest===58?'抵达终点':'到达第 '+dest+' 格'))
 }
}

function options(r,p,n,lift=n){
 const team=r.planes[p],moves=[]
 const stranded=team.every((d,i)=>d===58||(d<0&&airport(r,p,i)!==p))
 const leader=Math.max(0,...team.filter(d=>d<58))
 function add(ids,to,action,landing,bounce){
 const label=ids.map(i=>i+1).join('+')+' 号'+(ids.length>1?'编队':'')+action
 moves.push({ids,to,label,landing,bounce})
 }
 team.forEach((d,i)=>{
 if(d===58)return
 if(r.bonus)return add([i],58,'直达终点')
 if(!n)return
 let x,action,landing,bounce
 if(d<0){
 const host=airport(r,p,i)
 if(host!==p&&!stranded)return
 if(affected(r,host,1)||!r.rules.lift.includes(String(lift)))return
 x=0;action=host===p?'起飞':'从'+colors[host]+'方机场保护起飞'
 if(affected(r,p,5)&&leader>0)add([i],leader,'起飞跟队')
 }else{
 const delta=r.event.dirs[p]*n
 if(d===0&&delta<0)return
 x=d+delta
 action=delta>0?'前进 '+n:'后退 '+n
 if(x<0){x=0;action='退到起点'}
 if(x>58){bounce=true;x=116-x;action='反弹至 '+x}
 if(x===58)action='抵达终点'
 if(r.rules.jump&&!affected(r,p,2)&&x>0&&x<52&&x%4===0&&(delta<0||x<48)){
 landing=x
 const jump=delta<0?-4:4
 x+=jump;action+=jump<0?' 后跳 4':' 跳 4'
 }
 }
 const group=team.flatMap((v,j)=>v===d?[j]:[])
 const occupied=affected(r,p,3)&&x!==58&&team.some((v,j)=>v===x&&j!==i)
 if(occupied&&x!==d)return
 if(!occupied)add([i],x,action,landing,bounce)
 if(d>=0&&group.length>1&&i===group[0])add(group,x,action,landing,bounce)
 })
 if(!r.bonus&&!affected(r,p,1)&&r.rules.lift.includes(String(lift))){
 r.planes.forEach((fleet,q)=>fleet.forEach((d,i)=>{
 if(q!==p&&d<0&&airport(r,q,i)===p&&!(affected(r,q,3)&&fleet.includes(0)))
 moves.push({ids:[i],to:0,owner:q,label:'放飞'+planeName(q,i)})
 }))
 }
 return moves
}
function note(r,msg){r.log=[msg,...r.log.slice(0,4)]}
function advance(r,p){
 if(r.bonus)return beginRound(r)
 if(r.last===6)return
 if(r.event.side===p&&[11,12,14].includes(r.event.kind)){
 r.choices=specials(r)
 r.special=r.choices.length>0
 if(r.special)return
 note(r,colors[p]+'方没有符合条件的飞机，跳过'+r.event.title)
 }
 nextTurn(r,p)
}
function nextTurn(r,p){
 if(p<3){r.turn++;return}
 if(r.event.kind!==8)return beginRound(r)
 const best=Math.max(...r.rolls)
 const tied=r.rolls.flatMap((v,i)=>v===best?[i]:[])
 r.turn=tied[crypto.randomInt(tied.length)]
 r.bonus=true
 r.choices=options(r,r.turn,0)
 note(r,'首掷 '+r.rolls.join(' / ')+'，'+(tied.length>1?'并列抽中':'最高为')+colors[r.turn]+'方，任选一架直达终点')
}
function step(r,p,a){
 if(p!==r.turn||r.winner>=0||(r.rolled&&Date.now()<r.rolled.until))return
 const team=r.planes[p],name=colors[p]+'方'
 if(r.special){
 if(!Number.isInteger(a)||!r.choices[a])return
 specialStep(r,p,r.choices[a])
 r.rev++;r.due=Date.now()+1000
 return
 }
 if(!r.choices.length&&a==='roll'){
 const raw=r.last=dice(r.event.kind)
 r.rolled={player:p,value:raw,until:Date.now()+2000}
 const n=r.event.kind===7?Math.floor(raw/2):r.event.kind===13?2*raw:raw
 const extra=r.rolls[p]!==null
 if(!extra)r.rolls[p]=raw
 r.choices=options(r,p,n,r.event.kind===13?raw:n)
 note(r,name+(extra?'连投':'掷出')+raw+(raw!==n?' → '+n:'')+(r.choices.length?'':'，无法移动'))
 }else if(Number.isInteger(a)&&r.choices[a]&&(!r.rolled||Date.now()>=r.rolled.until)){
 const {ids,to,label,landing,bounce,owner=p}=r.choices[a]
 const start=r.planes[owner][ids[0]],messages=[name+label]
 for(const i of ids){
 r.planes[owner][i]=to
 if(r.ports)r.ports[owner][i]=owner
 }
 let reached=to
 for(const x of landing===undefined?[to]:[landing,to]){
 if(strike(r,owner,ids,x,messages)){reached=x;break}
 }
 const legs=bounce?[58-start,reached-58]:[reached-Math.max(0,start)]
 follow(r,owner,legs,messages)
 const ended=finishGroundedRides(r)
 note(r,messages.join('，')+ended)
 r.choices=[]
 if(team.every(d=>d===58))r.winner=p
 else r.winner=r.planes.findIndex(f=>f.every(d=>d===58))
 }else return
 if(!r.choices.length&&r.winner<0)advance(r,p)
 r.rev++;r.due=Math.max(Date.now()+1000,r.rolled?.until||0)
}
function tick(r){
 const p=r.turn
 if(r.winner>=0||active(r,p)||Date.now()<r.due||!r.seats.some((_,i)=>active(r,i)))return
 if(!r.choices.length)return step(r,p,'roll')
 if(r.special){
 const valid=r.choices.filter(m=>!m.skip&&!m.back)
 return step(r,p,crypto.randomInt(valid.length))
 }
 const scores=r.choices.map(({ids,to,owner})=>{
 if(owner!==undefined)return 30
 const d=r.planes[p][ids[0]]
 if(r.bonus)return -d
 return (to===58?200:0)+enemies(r,p,to).length*100+(d<0?60:0)+(to-d)*ids.length
 })
 step(r,p,scores.indexOf(Math.max(...scores)))
}
function create({n=4,lift='56',jump=true,hit=true}={}){
 if(![1,2,3,4].includes(n)||!['6','56','246','123456'].includes(lift)||typeof jump!=='boolean'||typeof hit!=='boolean')throw Error('规则无效')
 const r={rules:{n,lift,jump,hit},seats:four(()=>null),rev:0,seen:Date.now()}
 init(r)
 return r
}
function play({action,code,token,rules,rev,attempt,nickname}){
 let r=rooms.get(code),p
 if(attempt!==undefined&&(action==='create'||action==='join')){
 if(typeof attempt!=='string'||!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(attempt))throw Error('请求标识无效')
 const candidates=action==='create'?rooms:[[code,r]]
 for(const [id,room] of candidates){
 const seat=room?.seats.find(s=>s?.attempt===attempt&&s.action===action)
 if(seat)return play({action:'resume',code:id,token:seat.token})
 }
 }
 if(action==='create'){
 if(rooms.size>=300)throw Error('房间已满')
 do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
 r=create(rules);rooms.set(code,r)
 }
 if(!r)throw Error('房间不存在或已过期')
 if(action==='create'||action==='join'){
 p=r.seats.findIndex((_,i)=>!active(r,i))
 if(p<0)throw Error('四个位置都已有人')
 token=crypto.randomUUID()
 const name=typeof nickname==='string'?Array.from(nickname.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join(''):''
 r.seats[p]={token,time:Date.now(),attempt,action,nickname:name}
 }else{
 p=r.seats.findIndex(s=>s&&s.token===token)
 if(p<0)throw Error('座位已被接管，请重新加入')
 r.seats[p].time=Date.now()
 if(action==='leave')r.seats[p]=null
 else if(rev===r.rev){
 if(action==='again'&&r.winner>=0){init(r);r.rev++}
 else step(r,p,action)
 }
 }
 r.seen=Date.now()
 const {seats,due,seen,...state}=r
 const human=four(i=>active(r,i))
 return {...state,p,code,token,human,nicknames:four(i=>human[i]?seats[i].nickname||'':'')}
}
module.exports={create,step,tick,play,options,beginRound,dice,rooms}
if(require.main===module||process.env.FLIGHT_START==="1"){
 setInterval(()=>{for(const [id,r] of rooms)if(Date.now()-r.seen>1800000)rooms.delete(id);else tick(r)},200)
 const html=fs.readFileSync(__dirname+'/飞行棋.html')
 http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.method==='GET'&&req.url==='/')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html)
 if(req.method!=='POST'||req.url!=='/play'||req.headers['content-type']!=='application/json')return res.writeHead(404).end()
 try{
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>1024)return res.writeHead(413).end()}
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify({...play(JSON.parse(body)),serverTime:Date.now()}))
 }catch(e){res.writeHead(400).end(e.message)}
 }).listen(Number(process.env.PORT||18479),process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1')
}

