const html="<!doctype html><html lang=\"zh-CN\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>云端飞行棋</title>\r\n<style>\r\n*{box-sizing:border-box}body{margin:0;color:#183657;background:radial-gradient(circle at 80% 10%,#fff,#e3efff 65%,#c7e0fa);font:15px/1.6 system-ui,\"Microsoft YaHei\";min-height:100vh;display:grid;place-items:center}\r\nmain{width:min(1120px,95vw,calc(88vh + 364px));padding:14px 0}header,.row,label{display:flex;align-items:center;justify-content:space-between;gap:8px}h1{margin:0;font-size:clamp(22px,4vw,32px);letter-spacing:2px}header{margin:0 4px 14px}small,aside p{color:#58718e;font-size:13px}article{display:grid;grid-template-columns:1fr 340px;gap:22px;align-items:start}aside,#board{border-radius:26px;box-shadow:0 12px 36px #1e48721a;background:#ffffffed}aside{padding:22px}svg{display:block;width:100%;touch-action:manipulation}h2{margin:0 0 8px;font-size:22px}label{margin:15px 0}button,input,select{font:inherit;border:0;border-radius:12px;padding:9px 12px;min-width:0;background:#edf3fb;color:inherit}button,select,input[type=checkbox]{cursor:pointer}button{font-weight:700}button:hover{filter:brightness(.94)}button:disabled{opacity:.55;cursor:default}.primary{background:#225de2;color:white;width:100%;font-size:17px;padding:12px}input[type=checkbox]{width:22px;height:22px;accent-color:#225de2}#code{width:55%;text-transform:uppercase}hr{border:0;border-top:1px dashed #c2d2e4;margin:19px 0}#pin{letter-spacing:3px;font-size:22px}#roster{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0}.seat{border:2px solid transparent;background:#f3f6fb;padding:6px;border-radius:10px;font-size:13px}#dice{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;white-space:nowrap;min-width:96px;min-height:54px;padding:0 10px;border:3px solid var(--dice-color,#173b70);border-radius:14px;background:#fff;color:#173b70;font:700 20px/1 system-ui;box-shadow:0 3px 0 #cbd8eb}#moves{display:flex;gap:6px;margin-top:10px}#moves button{flex:1;padding:8px 2px}.pick{cursor:pointer;filter:drop-shadow(0 0 3px #163a79)}#err{color:#bb3541}#log{font-size:13px;color:#58718e;margin-top:12px}#log div:first-child{color:#183657;font-weight:bold}details{font-size:13px;margin-top:16px}summary{cursor:pointer}#quit{font-size:12px}#board{overflow:hidden;position:relative}\n#board-dice{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;text-align:center}\n#board-dice[hidden]{display:none}\n#board-dice .die{width:82px;height:82px;display:grid;place-items:center;background:#fff;color:#183657;border:6px solid var(--team);border-radius:20px;box-shadow:0 5px 24px #0008;font-size:48px;font-weight:800;animation:roll-die .6s ease-out}\n#board-dice .die-label{display:block;margin-top:5px;padding:2px 8px;border-radius:8px;background:#183657;color:white;font-weight:bold}\n@keyframes roll-die{0%{transform:rotate(-220deg) scale(.3)}60%{transform:rotate(20deg) scale(1.1)}100%{transform:rotate(0) scale(1)}}\r\n@media(max-width:800px){main{max-width:580px}article{grid-template-columns:1fr;gap:12px}aside{padding:16px}header small{font-size:11px}#roster{grid-template-columns:repeat(4,1fr)}.seat{font-size:12px}header{margin-bottom:8px}}\r\n\r\n#event{margin-top:12px;padding:11px 14px;border-radius:14px;background:#eaf2ff;color:#234985;font-size:14px}\r\n#event.special{background:#fff2d6;color:#77430c}\r\n#event b{display:block;font-size:16px}\r\n#moves{display:grid;grid-template-columns:1fr 1fr}\r\n#moves button{font-size:14px;padding:9px 2px}\r\n#moves .group{background:#194fac;color:white}\r\n#roster span{display:block;font-size:12px}\r\n#log{max-height:108px;overflow:auto}\r\ndetails li{margin-bottom:7px}\r\n@media(max-width:800px){\r\n main{padding:6px 0}\r\n header small{max-width:47%;text-align:right}\r\n header{margin-bottom:4px}\r\n article{gap:6px}\r\n aside{padding:10px}\r\n #board{width:min(100%,max(300px,51svh));justify-self:center}\r\n #game:not([hidden]){display:flex;flex-direction:column}\r\n #roster,#log,#game hr,#rules{order:1}\r\n #game hr{width:100%;margin:8px 0}\r\n #event{margin-top:5px;padding:6px 10px;font-size:13px}\r\n #event b{font-size:15px}\r\n #pin{font-size:18px;letter-spacing:2px}\r\n #turn{font-size:18px;margin:0}\r\n #dice{font-size:18px;min-width:88px;min-height:46px}\r\n #moves{margin-top:5px;gap:4px}\r\n #moves button,#roll,#copy,#quit,#join{min-height:44px;padding:6px}\r\n #moves button{line-height:1.25;font-size:13px}\r\n #quit{min-width:48px;font-size:14px}\r\n #code,select{font-size:16px}\r\n #roster{margin:8px 0;gap:3px}\r\n .seat{padding:3px}\r\n}\r\n@media(max-width:355px){header small{display:none}#copy{font-size:13px}}\r\n</style>\r\n<main><header><h1>✈ 云端飞行棋</h1><small>1–4 人联机　/　空位自动补人机</small></header>\r\n<article><div id=\"board-wrap\"><div id=\"board\"></div></div><aside>\r\n<section id=\"lobby\"><h2>开一局</h2><small>独自出发，或邀请朋友随时接替人机。</small>\r\n<label>每方飞机<select id=\"n\"><option>4</option><option>3</option><option>2</option><option>1</option></select></label>\r\n<label>起飞点数<select id=\"lift\"><option value=\"56\">5 或 6</option><option value=\"6\">仅 6</option><option value=\"246\">2、4、6</option><option value=\"123456\">任意点数</option></select></label>\r\n<label>同色跳 4 格<input id=\"jump\" type=\"checkbox\" checked></label><label>撞回对手<input id=\"hit\" type=\"checkbox\" checked></label>\r\n<button class=\"primary\" id=\"host\">创建房间并开局</button><hr>\r\n<div class=\"row\"><input id=\"code\" placeholder=\"6 位房间码\" maxlength=\"6\"><button id=\"join\">加入房间</button></div></section>\r\n<section hidden id=\"game\"><div class=\"row\"><b id=\"pin\"></b><button id=\"copy\">复制邀请</button><button id=\"quit\">退出</button></div>\r\n<div id=\"event\" aria-live=\"polite\"></div><div id=\"roster\"></div><div class=\"row\"><h2 id=\"turn\"></h2><span id=\"dice\"></span></div>\r\n<button id=\"roll\" class=\"primary\"></button><div id=\"moves\"></div><div id=\"log\"></div><hr><small id=\"rules\"></small></section>\r\n<div id=\"err\" role=\"alert\"></div>\r\n<details><summary>玩法说明</summary>掷出指定点数后可从机场进入箭头格。按顺时针前进，绕完一圈进入自己的直道，抵达中央即完成，超出则反弹。四方各完成一次行动算一轮，原始点数为 6 可继续掷，连投沿用本轮事件。同格己方飞机可点击飞机单飞，或选下方编队按钮整队行动。机场、终点不编队。开启跳格时，落在同色外圈格自动跳 4 格一次，起飞和将越过直道入口时除外。开启撞机时，跳格前的落点和跳格后的落点均可撞回对手。最先全部抵达的一方获胜。切到后台或断线 15 秒后人机接管。回到前台时，若座位仍可用会自动恢复。</details>\r\n<details><summary>趣味事件 · 每轮 50% 触发</summary>每轮最多一个事件，以下各占 5%。指定一方的事件由四方等概率抽取，持续到本轮结束。<ol id=\"guide\"></ol></details></aside></article></main>\r\n<script>\r\nconst $=id=>document.getElementById(id),C=['#e54857','#3575ec','#089d7e','#e39a13'],names=['红','蓝','绿','黄']\r\nconst range=n=>Array.from({length:n},(_,i)=>i)\r\nconst rotate=([x,y],p)=>p?rotate([14-y,x],p-1):[x,y]\r\nconst route=range(4).flatMap(p=>[...range(6).map(i=>[i,6]),...range(6).map(i=>[6,5-i]),[7,0]].map(v=>rotate(v,p)))\r\nconst port=(p,i)=>rotate([1.5+2*(i%2),1.5+2*Math.floor(i/2)],p)\r\nconst effects=[\r\n['平静天空','本轮无事件。'],\r\n['禁飞','不能起飞，已起飞的飞机可照常移动。'],\r\n['没有门了','本轮不能同色跳格。'],\r\n['鸭梨很大','禁止落在其他己方飞机所在格，终点除外。已有编队可一起走。'],\r\n['风暴天气','四方各自等概率抽取前进或后退，连投方向不变，同色跳格也按该方向跳，最多退至起点。'],\r\n['老司机带带我','可选普通起飞，或起飞后直接跟上己方最靠前的在途飞机。'],\r\n['疯狂时刻','全员只掷出 5 或 6，概率分别为 60% 和 40%。'],\r\n['有点丧','全员点数减半向下取整，0 跳过，原骰 6 仍连投。'],\r\n['运气大爆发','轮末首掷最大者任选一架未完成的飞机直达终点。并列随机抽一方。'],\r\n['大脚怪','开启撞机时，可击落外圈落点及前后各一格的敌机。'],\r\n['不幸中的万幸','被击落仅后退一格，最多退至起点。']]\r\n$('guide').innerHTML=effects.slice(1).map(([t,d])=>'<li><b>'+t+'</b> '+d+'</li>').join('')\r\nlet state,busy=false,pending,timer,cache='',serverOffset=0\nconst gameTime=()=>Date.now()+serverOffset\r\nfunction board(s){\r\n let out='<svg viewBox=\"-30 -30 620 620\" xmlns=\"http://www.w3.org/2000/svg\">'\r\n function group([x,y],body){out+='<g transform=\"translate('+x*40+' '+y*40+')\">'+body+'</g>'}\r\n function label(t,size,fill='#fff'){return `<text text-anchor=\"middle\" y=\"${size*.35}\" font-size=\"${size}\" font-weight=\"bold\" fill=\"${fill}\">${t}</text>`}\r\n for(let p=0;p<4;p++){\r\n let color=C[p]\r\n group(rotate([2.5,2.5],p),`<rect x=\"-115\" y=\"-115\" width=\"230\" height=\"230\" rx=\"30\" fill=\"${color}\" opacity=\".13\"/><rect x=\"-104\" y=\"-104\" width=\"208\" height=\"208\" rx=\"24\" fill=\"none\" stroke=\"${color}\" stroke-dasharray=\"6 6\" opacity=\".55\"/><g transform=\"translate(0 -82)\">${label(names[p]+'方机场',15,color)}</g>`)\r\n for(let i=0;i<4;i++)group(port(p,i),`<circle r=\"31\" fill=\"#fff\" stroke=\"${color}\" stroke-opacity=\".36\" stroke-width=\"3\"/>`)\r\n for(let i=1;i<=6;i++)group(rotate([i,7],p),`<rect x=\"-18\" y=\"-18\" width=\"36\" height=\"36\" rx=\"9\" fill=\"${color}\" opacity=\".35\"/><g transform=\"rotate(${90*p})\">${label('›',26,color)}</g>`)\r\n }\r\n route.forEach((v,i)=>group(v,`<rect x=\"-18\" y=\"-18\" width=\"36\" height=\"36\" rx=\"10\" fill=\"${C[i%4]}\" opacity=\"${i%13?.74:1}\"/>`+(i%13?'<circle r=\"3\" fill=\"white\"/>':label(['→','↓','←','↑'][i/13],24))))\r\n group([7,7],'<circle r=\"22\" fill=\"#193963\"/>'+label('★',24))\r\n const piles={}\r\n s.planes.forEach((f,p)=>f.forEach((d,i)=>{\r\n if(d===58)return\r\n const v=d<0?port(p,i):d<52?route[(d+13*p)%52]:rotate([d-51,7],p)\r\n ;(piles[v]??=[]).push({v,p,i,d})\r\n }))\r\n for(const pile of Object.values(piles))pile.forEach(({v,p,i,d},j)=>{\r\n const id=s.choices.findIndex(m=>m.ids.length===1&&m.ids[0]===i&&(d!==-1||m.to===0||s.bonus))\r\n const pick=s.turn===s.p&&s.p===p&&id>=0&&(!s.rolled||gameTime()>=s.rolled.until)\r\n const cols=Math.ceil(Math.sqrt(pile.length)),k=d<0?1.36:1/cols\r\n const dx=(j%cols-(cols-1)/2)*36*k,dy=(Math.floor(j/cols)-(Math.ceil(pile.length/cols)-1)/2)*36*k\r\n group(v,`<g transform=\"translate(${dx} ${dy}) scale(${k})\" ${pick?'class=\"pick\" data-id=\"'+id+'\"':''}><circle r=\"17\" fill=\"white\" stroke=\"${pick?'#142747':C[p]}\" stroke-width=\"${pick?4:2}\"/><path fill=\"${C[p]}\" d=\"M0 -15 Q3 -14 3 -5 L14 3 V6 L3 3 L2 9 L6 12 V14 L0 12 L-6 14 V12 L-2 9 L-3 3 L-14 6 V3 L-3 -5 Q-3 -14 0 -15\"/><circle cx=\"12\" cy=\"11\" r=\"8\" fill=\"#173252\"/><g transform=\"translate(12 11)\">${label(i+1,11)}</g></g>`)\r\n })\r\n $('board').innerHTML=out+'</svg><div id=\"board-dice\" hidden><div class=\"die\"></div><span class=\"die-label\"></span></div>'\n if(s.rolled&&gameTime()<s.rolled.until){\n const popup=$('board-dice')\n popup.style.setProperty('--team',C[s.rolled.player])\n popup.querySelector('.die').textContent=s.rolled.value\n popup.querySelector('.die-label').textContent=names[s.rolled.player]+'方 · '+s.rolled.value+' 点'\n popup.hidden=false\n const remaining=s.rolled.until-gameTime()\n setTimeout(()=>{if(popup.isConnected){popup.hidden=true;cache='';render(s)}},remaining)\n }\r\n}\r\nfunction preview(){board({planes:C.map(()=>Array(+$('n').value).fill(-1)),choices:[]})}\r\npreview();$('n').onchange=preview\r\nfunction render(s){\r\n const key=JSON.stringify(s)\r\n if(cache===key)return\r\n cache=key\r\n $('lobby').hidden=true;$('game').hidden=false\r\n $('pin').textContent=s.code\r\n const e=s.event\r\n $('event').className=e.kind?'special':''\r\n $('event').innerHTML='<b>第 '+s.round+' 轮 · '+e.title+(e.side<0?'':' · '+names[e.side]+'方')+'</b>'+effects[e.kind][1]\r\n $('roster').innerHTML=C.map((c,i)=>`<div class=\"seat\" style=\"border-color:${s.turn===i?c:'transparent'}\"><b style=\"color:${c}\">● ${names[i]}</b> ${i===s.p?'你':s.human[i]?'玩家':'人机'}　${s.planes[i].filter(x=>x===58).length}/${s.rules.n}<span>首掷 ${s.rolls[i]??'–'} ${e.kind===4?(e.dirs[i]>0?'↑ 前进':'↓ 后退'):''}</span></div>`).join('')\r\n let mine=s.p===s.turn,end=s.winner>=0,rolling=!!s.rolled&&gameTime()<s.rolled.until\r\n $('turn').textContent=end?names[s.winner]+'方获胜！':s.bonus?names[s.turn]+'方选直达飞机':mine?'轮到你了':names[s.turn]+'方行动中'\r\n $('dice').textContent=s.rolled?names[s.rolled.player]+'方 '+s.rolled.value+' 点':'等待掷骰';\n $('dice').style.setProperty('--dice-color',s.rolled?C[s.rolled.player]:'#9eafc5')\r\n $('roll').textContent=end?'再来一局':!mine?'等待对方行动':s.choices.length?(s.bonus?'选择飞机直达终点':'请选择行动'):s.rolls[s.turn]!==null?'再掷一次':'掷骰子'\r\n $('roll').disabled=!end&&(!mine||s.choices.length>0||rolling)\r\n $('moves').innerHTML=mine&&!rolling?s.choices.map((m,i)=>`<button class=\"${m.ids.length>1?'group':''}\" data-id=\"${i}\">${m.label}</button>`).join(''):''\r\n $('log').innerHTML=s.log.map(t=>'<div>'+t+'</div>').join('')\r\n const r=s.rules\r\n $('rules').textContent='每方 '+r.n+' 架 · '+(r.lift.length===6?'任意点数':r.lift.split('').join('/'))+' 起飞 · 跳格'+(r.jump?'开':'关')+' · 撞机'+(r.hit?'开':'关')\r\n board(s)\r\n}\r\nfunction saveSeat(s){\r\n try{\r\n if(s)sessionStorage.setItem('flight',JSON.stringify({code:s.code,token:s.token}))\r\n else sessionStorage.removeItem('flight')\r\n return true\r\n }catch{return false}\r\n}\r\nlet entry\r\nfunction returnToLobby(){\r\n state=null;cache='';entry=null;saveSeat(null)\r\n $('game').hidden=true;$('lobby').hidden=false\r\n $('code').value=''\r\n if(location.hash)history.replaceState(null,'','/')\r\n preview()\r\n}\r\nasync function request(action,extra={}){\r\n if(busy){if(action!==undefined&&state&&pending?.action!=='leave')pending={action,rev:state.rev};return}\r\n clearTimeout(timer);busy=true\r\n try{\r\n const data={code:state?.code,token:state?.token,rev:state?.rev,action,...extra}\r\n if(action==='create'||action==='join'){\r\n const key=JSON.stringify(data)\r\n if(entry?.key!==key)entry={key,id:crypto.randomUUID()}\r\n data.attempt=entry.id\r\n }\r\n const res=await fetch('/play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(6500)})\r\n if(res.status===400){entry=null;saveSeat(null);state=null;cache='';$('game').hidden=true;$('lobby').hidden=false;preview();$('err').textContent=await res.text();return}\r\n if(!res.ok)throw Error()\r\n if(action==='leave'){returnToLobby();$('err').textContent='';return}\r\n state=await res.json()\n if(typeof state.serverTime==='number'){serverOffset=state.serverTime-Date.now();delete state.serverTime}\r\n entry=null\r\n if((action==='create'||action==='join')&&location.hash)history.replaceState(null,'','/#'+state.code)\r\n $('err').textContent=saveSeat(state)?'':'浏览器无法保存座位，刷新后需重新加入。'\r\n render(state)\r\n }catch{\r\n if(action==='leave'){\r\n returnToLobby()\r\n $('err').textContent='已在本机退出。若服务器未收到请求，座位将在断线 15 秒后释放。'\r\n }else if(action==='resume'){\r\n $('err').textContent='暂时无法恢复座位，正在重试…'\r\n timer=setTimeout(()=>request('resume',extra),1500)\r\n }else $('err').textContent='连接失败，请检查网络或联机服务。'\r\n }\r\n finally{\r\n busy=false\r\n const q=pending;pending=null\r\n if(state){\r\n if(q&&(q.rev===state.rev||q.action==='leave'))request(q.action)\r\n else if(!document.hidden)timer=setTimeout(()=>request(),450)\r\n }\r\n }\r\n}\r\ndocument.onvisibilitychange=()=>{\r\n if(!state)return\r\n if(document.hidden)clearTimeout(timer)\r\n else return request()\r\n}\r\n$('host').onclick=()=>request('create',{rules:{n:+$('n').value,lift:$('lift').value,jump:$('jump').checked,hit:$('hit').checked}})\r\n$('join').onclick=()=>request('join',{code:$('code').value.trim().toUpperCase()})\r\n$('quit').onclick=()=>request('leave')\r\n$('roll').onclick=()=>request(state.winner>=0?'again':'roll')\r\ndocument.onclick=e=>{let b=e.target.closest('[data-id]');if(b)request(+b.dataset.id)}\r\n$('copy').onclick=async()=>{\r\n const url=location.origin+'/#'+state.code\r\n try{await navigator.clipboard.writeText(url);$('copy').textContent='已复制';setTimeout(()=>$('copy').textContent='复制邀请',1500)}catch{prompt('复制邀请链接',url)}\r\n}\r\nlet saved\r\ntry{saved=JSON.parse(sessionStorage.getItem('flight')||'null')}catch{saveSeat(null)}\r\n$('code').value=location.hash.slice(1,7)\r\nif(saved&&(!$('code').value||saved.code===$('code').value))request('resume',saved)\r\nif(location.protocol==='file:')$('err').textContent='请从联机服务的网址打开游戏。'\r\n</script></html>\r\n"
function randomInt(low,high){
 if(high===undefined){high=low;low=0}
 const width=high-low,limit=4294967296-4294967296%width
 let value
 do{value=crypto.getRandomValues(new Uint32Array(1))[0]}while(value>=limit)
 return low+value%width
}
const colors=['红','蓝','绿','黄']
const four=f=>Array.from({length:4},(_,i)=>f(i))
const active=(r,p)=>!!r.seats[p]&&Date.now()-r.seats[p].time<15000
const titles=['平静天空','禁飞','没有门了','鸭梨很大','风暴天气','老司机带带我','疯狂时刻','有点丧','运气大爆发','大脚怪','不幸中的万幸']
function beginRound(r){
 const kind=Math.max(0,randomInt(20)-9)
 const side=[1,2,3,5,9,10].includes(kind)?randomInt(4):-1
 r.event={kind,side,title:titles[kind],dirs:four(()=>kind===4&&randomInt(2)?-1:1)}
 r.round++
 r.last=0
 r.rolls=four(()=>null)
 r.turn=0
 r.bonus=false
 r.choices=[]
}
function init(r){
 Object.assign(r,{planes:four(()=>Array(r.rules.n).fill(-1)),round:0,winner:-1,rolled:null,log:[],due:Date.now()+1500})
 beginRound(r)
}
const affected=(r,p,k)=>r.event.kind===k&&r.event.side===p
function dice(k){
 return k===6?(randomInt(5)<2?6:5):randomInt(1,7)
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
function options(r,p,n){
 const team=r.planes[p],moves=[]
 const leader=Math.max(0,...team.filter(d=>d<58))
 function add(ids,to,action,landing){
 const label=ids.map(i=>i+1).join('+')+' 号'+(ids.length>1?'编队':'')+action
 moves.push({ids,to,label,landing})
 }
 team.forEach((d,i)=>{
 if(d===58)return
 if(r.bonus)return add([i],58,'直达终点')
 if(!n)return
 let x,action,landing
 if(d<0){
 if(affected(r,p,1)||!r.rules.lift.includes(String(n)))return
 x=0;action='起飞'
 if(affected(r,p,5)&&leader>0)add([i],leader,'起飞跟队')
 }else{
 const delta=r.event.dirs[p]*n
 if(d===0&&delta<0)return
 x=d+delta
 action=delta>0?'前进 '+n:'后退 '+n
 if(x<0){x=0;action='退到起点'}
 if(x>58){x=116-x;action='反弹至 '+x}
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
 if(!occupied)add([i],x,action,landing)
 if(d>=0&&group.length>1&&i===group[0])add(group,x,action,landing)
 })
 return moves
}
function note(r,msg){r.log=[msg,...r.log.slice(0,4)]}
function advance(r,p){
 if(r.bonus)return beginRound(r)
 if(r.last===6)return
 if(p<3){r.turn++;return}
 if(r.event.kind!==8)return beginRound(r)
 const best=Math.max(...r.rolls)
 const tied=r.rolls.flatMap((v,i)=>v===best?[i]:[])
 r.turn=tied[randomInt(tied.length)]
 r.bonus=true
 r.choices=options(r,r.turn,0)
 note(r,'首掷 '+r.rolls.join(' / ')+'，'+(tied.length>1?'并列抽中':'最高为')+colors[r.turn]+'方，任选一架直达终点')
}
function step(r,p,a){
 if(p!==r.turn||r.winner>=0||(r.rolled&&Date.now()<r.rolled.until))return
 const team=r.planes[p],name=colors[p]+'方'
 if(!r.choices.length&&a==='roll'){
 const raw=r.last=dice(r.event.kind)
 r.rolled={player:p,value:raw,until:Date.now()+2000}
 const n=r.event.kind===7?Math.floor(raw/2):raw
 const extra=r.rolls[p]!==null
 if(!extra)r.rolls[p]=raw
 r.choices=options(r,p,n)
 note(r,name+(extra?'连投':'掷出')+raw+(raw!==n?' → '+n:'')+(r.choices.length?'':'，无法移动'))
 }else if(Number.isInteger(a)&&r.choices[a]&&(!r.rolled||Date.now()>=r.rolled.until)){
 const {ids,to,label,landing}=r.choices[a]
 for(const i of ids)team[i]=to
 let msg=name+label
 for(const position of landing===undefined?[to]:[landing,to])for(const [q,i] of enemies(r,p,position)){
 const save=affected(r,q,10),atStart=r.planes[q][i]===0
 r.planes[q][i]=save?Math.max(0,r.planes[q][i]-1):-1
 msg+='，'+colors[q]+(i+1)+' 号'+(!save?'回机场':atStart?'已在起点，原地保留':'后退一格')
 }
 note(r,msg)
 r.choices=[]
 if(team.every(d=>d===58))r.winner=p
 }else return
 if(!r.choices.length&&r.winner<0)advance(r,p)
 r.rev++;r.due=Math.max(Date.now()+1000,r.rolled?.until||0)
}
function tick(r){
 const p=r.turn
 if(r.winner>=0||active(r,p)||Date.now()<r.due||!r.seats.some((_,i)=>active(r,i)))return
 if(!r.choices.length)return step(r,p,'roll')
 const scores=r.choices.map(({ids,to})=>{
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
function play(rooms,{action,code,token,rules,rev,attempt}){
 let r=rooms.get(code),p
 if(attempt!==undefined&&(action==='create'||action==='join')){
 if(typeof attempt!=='string'||!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(attempt))throw Error('请求标识无效')
 const candidates=action==='create'?rooms:[[code,r]]
 for(const [id,room] of candidates){
 const seat=room?.seats.find(s=>s?.attempt===attempt&&s.action===action)
 if(seat)return play(rooms,{action:'resume',code:id,token:seat.token})
 }
 }
 if(action==='create'){
 if(rooms.size>=300)throw Error('房间已满')
 do{code=crypto.randomUUID().slice(0,6).toUpperCase()}while(rooms.has(code))
 r=create(rules);rooms.set(code,r)
 }
 if(!r)throw Error('房间不存在或已过期')
 if(action==='create'||action==='join'){
 p=r.seats.findIndex((_,i)=>!active(r,i))
 if(p<0)throw Error('四个位置都已有人')
 token=crypto.randomUUID()
 r.seats[p]={token,time:Date.now(),attempt,action}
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
 return {...state,p,code,token,human:four(i=>active(r,i))}
}

export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(request.method==='GET'&&path==='/')return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8'}})
 if(path!=='/play'||request.method!=='POST')return new Response(null,{status:404})
 try{
 const body=await request.text()
 if(body.length>1024)return new Response(null,{status:413})
 const input=JSON.parse(body)
 const db=env.DB
 for(let retry=0;retry<12;retry++){
 const creating=input.action==='create'
 const row=creating?await db.prepare('SELECT * FROM rooms WHERE attempt=?').bind(input.attempt??'').first():await db.prepare('SELECT * FROM rooms WHERE code=?').bind(input.code??'').first()
 const rooms=new Map()
 if(row){
 const room=JSON.parse(row.state)
 if(Date.now()-room.seen>1800000){await db.prepare('DELETE FROM rooms WHERE code=? AND version=?').bind(row.code,row.version).run();if(creating)continue;throw Error('房间已过期')}
 rooms.set(row.code,room)
 if(!creating&&input.action!=='join'){
 const seat=room.seats.find(seat=>seat&&seat.token===input.token)
 if(seat)seat.time=Date.now()
 tick(room)
 }
 }
 const result=play(rooms,input)
 const data=JSON.stringify(rooms.get(result.code))
 const change=row?await db.prepare('UPDATE rooms SET state=?,version=version+1 WHERE code=? AND version=?').bind(data,row.code,row.version).run():await db.prepare('INSERT OR IGNORE INTO rooms(code,attempt,state,version) VALUES(?,?,?,0)').bind(result.code,input.attempt??crypto.randomUUID(),data).run()
 if(change.meta.changes)return Response.json({...result,serverTime:Date.now()},{headers:{'Cache-Control':'no-store'}})
 }
 return new Response('请重试',{status:503})
 }catch(e){return new Response(e.message,{status:400})}
}}

