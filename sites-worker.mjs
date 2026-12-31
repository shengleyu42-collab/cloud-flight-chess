const html="<!doctype html><html lang=\"zh-CN\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>云端飞行棋</title>\n<style>\n*{box-sizing:border-box}body{margin:0;color:#183657;background:radial-gradient(circle at 80% 10%,#fff,#e3efff 65%,#c7e0fa);font:15px/1.6 system-ui,\"Microsoft YaHei\";min-height:100vh;display:grid;place-items:center}\nmain{width:min(1120px,95vw,calc(88vh + 364px));padding:14px 0}header,.row,label{display:flex;align-items:center;justify-content:space-between;gap:8px}h1{margin:0;font-size:clamp(22px,4vw,32px);letter-spacing:2px}header{margin:0 4px 14px}small,aside p{color:#58718e;font-size:13px}article{display:grid;grid-template-columns:1fr 340px;gap:22px;align-items:start}aside,#board{border-radius:26px;box-shadow:0 12px 36px #1e48721a;background:#ffffffed}aside{padding:22px}svg{display:block;width:100%;touch-action:manipulation}h2{margin:0 0 8px;font-size:22px}label{margin:15px 0}button,input,select{font:inherit;border:0;border-radius:12px;padding:9px 12px;min-width:0;background:#edf3fb;color:inherit}button,select,input[type=checkbox]{cursor:pointer}button{font-weight:700}button:hover{filter:brightness(.94)}button:disabled{opacity:.55;cursor:default}.primary{background:#225de2;color:white;width:100%;font-size:17px;padding:12px}input[type=checkbox]{width:22px;height:22px;accent-color:#225de2}#code{width:55%;text-transform:uppercase}hr{border:0;border-top:1px dashed #c2d2e4;margin:19px 0}#pin{letter-spacing:3px;font-size:22px}#roster{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0}.seat{border:2px solid transparent;background:#f3f6fb;padding:6px;border-radius:10px;font-size:13px}#dice{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;white-space:nowrap;min-width:96px;min-height:54px;padding:0 10px;border:3px solid var(--dice-color,#173b70);border-radius:14px;background:#fff;color:#173b70;font:700 20px/1 system-ui;box-shadow:0 3px 0 #cbd8eb}#moves{display:flex;gap:6px;margin-top:10px}#moves button{flex:1;padding:8px 2px}.pick{cursor:pointer;filter:drop-shadow(0 0 3px #163a79)}#err{color:#bb3541}#log{font-size:13px;color:#58718e;margin-top:12px}#log div:first-child{color:#183657;font-weight:bold}details{font-size:13px;margin-top:16px}summary{cursor:pointer}#quit{font-size:12px}#board{overflow:hidden;position:relative}\n#board-dice{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;pointer-events:none;text-align:center}\n#board-dice[hidden]{display:none}\n#board-dice .die{width:82px;height:82px;display:grid;place-items:center;background:#fff;color:#183657;border:6px solid var(--team);border-radius:20px;box-shadow:0 5px 24px #0008;font-size:48px;font-weight:800;animation:roll-die .6s ease-out}\n#board-dice .die-label{display:block;margin-top:5px;padding:2px 8px;border-radius:8px;background:#183657;color:white;font-weight:bold}\n@keyframes roll-die{0%{transform:rotate(-220deg) scale(.3)}60%{transform:rotate(20deg) scale(1.1)}100%{transform:rotate(0) scale(1)}}\n@media(max-width:800px){main{max-width:580px}article{grid-template-columns:1fr;gap:12px}aside{padding:16px}header small{font-size:11px}#roster{grid-template-columns:repeat(4,1fr)}.seat{font-size:12px}header{margin-bottom:8px}}\n\n#event{margin-top:12px;padding:11px 14px;border-radius:14px;background:#eaf2ff;color:#234985;font-size:14px}\n#event.special{background:#fff2d6;color:#77430c}\n#event b{display:block;font-size:16px}\n#moves{max-height:32vh;overflow:auto;display:grid;grid-template-columns:1fr 1fr}\n#moves button{font-size:14px;padding:9px 2px}\n#moves .group{background:#194fac;color:white}\n#roster span{display:block;font-size:12px}\n#log{max-height:108px;overflow:auto}\ndetails li{margin-bottom:7px}\n@media(max-width:800px){\n main{padding:6px 0}\n header small{max-width:47%;text-align:right}\n header{margin-bottom:4px}\n article{gap:6px}\n aside{padding:10px}\n #board{width:min(100%,max(300px,51svh));justify-self:center}\n #game:not([hidden]){display:flex;flex-direction:column}\n #roster,#log,#game hr,#rules{order:1}\n #game hr{width:100%;margin:8px 0}\n #event{margin-top:5px;padding:6px 10px;font-size:13px}\n #event b{font-size:15px}\n #pin{font-size:18px;letter-spacing:2px}\n #turn{font-size:18px;margin:0}\n #dice{font-size:18px;min-width:88px;min-height:46px}\n #moves{margin-top:5px;gap:4px}\n #moves button,#roll,#copy,#quit,#join{min-height:44px;padding:6px}\n #moves button{line-height:1.25;font-size:13px}\n #quit{min-width:48px;font-size:14px}\n #code,select{font-size:16px}\n #roster{margin:8px 0;gap:3px}\n .seat{padding:3px}\n}\n@media(max-width:355px){header small{display:none}#copy{font-size:13px}}\n#turn{min-width:0;overflow-wrap:anywhere}\n#nickname{width:65%;font-size:16px}\n.seat{min-width:0}\n#roster .nickname{font-weight:700;overflow-wrap:anywhere;unicode-bidi:isolate}\n</style>\n<main><header><h1>✈ 云端飞行棋</h1><small>1–4 人联机　/　空位自动补人机</small></header>\n<article><div id=\"board-wrap\"><div id=\"board\"></div></div><aside>\n<section id=\"lobby\"><h2>开一局</h2><small>独自出发，或邀请朋友随时接替人机。</small>\n<label>玩家昵称<input id=\"nickname\" autocomplete=\"nickname\" maxlength=\"12\" placeholder=\"选填，最多 12 个字符\"></label>\n<label>每方飞机<select id=\"n\"><option>4</option><option>3</option><option>2</option><option>1</option></select></label>\n<label>起飞点数<select id=\"lift\"><option value=\"56\">5 或 6</option><option value=\"6\">仅 6</option><option value=\"246\">2、4、6</option><option value=\"123456\">任意点数</option></select></label>\n<label>同色跳 4 格<input id=\"jump\" type=\"checkbox\" checked></label><label>撞回对手<input id=\"hit\" type=\"checkbox\" checked></label>\n<button class=\"primary\" id=\"host\">创建房间并开局</button><hr>\n<div class=\"row\"><input id=\"code\" placeholder=\"6 位房间码\" maxlength=\"6\"><button id=\"join\">加入房间</button></div></section>\n<section hidden id=\"game\"><div class=\"row\"><b id=\"pin\"></b><button id=\"copy\">复制邀请</button><button id=\"quit\">退出</button></div>\n<div id=\"event\" aria-live=\"polite\"></div><div id=\"roster\"></div><div class=\"row\"><h2 id=\"turn\"></h2><span id=\"dice\"></span></div>\n<button id=\"roll\" class=\"primary\"></button><div id=\"moves\"></div><div id=\"log\"></div><hr><small id=\"rules\"></small></section>\n<div id=\"err\" role=\"alert\"></div>\n<details><summary>玩法说明</summary>掷出指定点数后可从机场进入箭头格。按顺时针前进，绕完一圈进入自己的直道，抵达中央即完成，超出则反弹。四方各完成一次行动算一轮，原始点数为 6 可继续掷，连投沿用本轮事件。同格己方飞机可点击飞机单飞，或选下方编队按钮整队行动。机场、终点不编队。开启跳格时，落在同色外圈格自动跳 4 格一次，起飞和将越过直道入口时除外。开启撞机时，跳格前的落点和跳格后的落点均可撞回对手。最先全部抵达的一方获胜。切到后台或断线 15 秒后人机接管。回到前台时，若座位仍可用会自动恢复。</details>\n<details><summary>趣味事件 · 每轮 60% 触发</summary>每轮最多一个事件，无事件占 40%，以下各占 4%。指定一方的事件由四方等概率抽取，顺风车最多持续两轮，其余事件在本轮触发。<ol id=\"guide\"></ol></details></aside></article></main>\n<script>\nconst $=id=>document.getElementById(id),C=['#e54857','#3575ec','#089d7e','#e39a13'],names=['红','蓝','绿','黄']\nconst range=n=>Array.from({length:n},(_,i)=>i)\nconst rotate=([x,y],p)=>p?rotate([14-y,x],p-1):[x,y]\nconst route=range(4).flatMap(p=>[...range(6).map(i=>[i,6]),...range(6).map(i=>[6,5-i]),[7,0]].map(v=>rotate(v,p)))\nconst port=(p,i)=>rotate([1.5+2*(i%2),1.5+2*Math.floor(i/2)],p)\nconst effects=[\n['平静天空','本轮无事件。'],\n['禁飞','不能起飞，已起飞的飞机可照常移动。'],\n['没有门了','本轮不能同色跳格。'],\n['鸭梨很大','禁止落在其他己方飞机所在格，终点除外。已有编队可一起走。'],\n['风暴天气','四方各自等概率抽取前进或后退，连投方向不变，同色跳格也按该方向跳，最多退至起点。'],\n['老司机带带我','可选普通起飞，或起飞后直接跟上己方最靠前的在途飞机。'],\n['疯狂时刻','全员只掷出 5 或 6，概率分别为 60% 和 40%。'],\n['有点丧','全员点数减半向下取整，0 跳过，原骰 6 仍连投。'],\n['运气大爆发','轮末首掷最大者任选一架未完成的飞机直达终点。并列随机抽一方。'],\n['大脚怪','开启撞机时，可击落外圈落点及前后各一格的敌机。'],\n['不幸中的万幸','被击落仅后退一格，最多退至起点。'],\n['拿来吧你','己方走完棋及所有连投后，选己方外圈飞机回机场，将任意敌机拉到原格，包括机场、冲刺道和终点的飞机。'],\n['顺风车','己方走完棋及所有连投后，选一架在途飞机跟随一个敌方阵营，从对方下次行动起持续两轮。按实际路径跟随，含跳格、终点反弹、起飞跟队和直达终点。机场按起点计，编队只算一次。沿途可撞机，大脚怪可波及相邻格。对方被击飞不会连带。己方跟随飞机回机场时，顺风车提前结束，重新起飞也不恢复。'],\n['御风而行','全员移动点数翻倍，起飞和连投看原骰。掷 3 走 6 不连投。'],\n['偷梁换柱','己方走完棋及所有连投后，选双方各一架在本方机场的飞机交换。由所在机场一方决定起飞，禁飞只看机场方，禁止叠层看飞机原色，起飞后从原色起点出发，归原色方控制。若己方未完成的飞机全在其他机场，掷出起飞点数也可选一架保护起飞。禁飞仍只看所在机场。'],\n['荣了','被撞回机场时，撞击的飞机或编队也全部回机场。']\n]\n$('guide').innerHTML=effects.slice(1).map(([t,d])=>'<li><b>'+t+'</b> '+d+'</li>').join('')\nlet state,busy=false,pending,timer,cache='',serverOffset=0\nconst gameTime=()=>Date.now()+serverOffset\nfunction board(s,rolling=false){\n let out='<svg viewBox=\"-30 -30 620 620\" xmlns=\"http://www.w3.org/2000/svg\">'\n function group([x,y],body){out+='<g transform=\"translate('+x*40+' '+y*40+')\">'+body+'</g>'}\n function label(t,size,fill='#fff'){return `<text text-anchor=\"middle\" y=\"${size*.35}\" font-size=\"${size}\" font-weight=\"bold\" fill=\"${fill}\">${t}</text>`}\n for(let p=0;p<4;p++){\n let color=C[p]\n group(rotate([2.5,2.5],p),`<rect x=\"-115\" y=\"-115\" width=\"230\" height=\"230\" rx=\"30\" fill=\"${color}\" opacity=\".13\"/><rect x=\"-104\" y=\"-104\" width=\"208\" height=\"208\" rx=\"24\" fill=\"none\" stroke=\"${color}\" stroke-dasharray=\"6 6\" opacity=\".55\"/><g transform=\"translate(0 -82)\">${label(names[p]+'方机场',15,color)}</g>`)\n for(let i=0;i<4;i++)group(port(p,i),`<circle r=\"31\" fill=\"#fff\" stroke=\"${color}\" stroke-opacity=\".36\" stroke-width=\"3\"/>`)\n for(let i=1;i<=6;i++)group(rotate([i,7],p),`<rect x=\"-18\" y=\"-18\" width=\"36\" height=\"36\" rx=\"9\" fill=\"${color}\" opacity=\".35\"/><g transform=\"rotate(${90*p})\">${label('›',26,color)}</g>`)\n }\n route.forEach((v,i)=>group(v,`<rect x=\"-18\" y=\"-18\" width=\"36\" height=\"36\" rx=\"10\" fill=\"${C[i%4]}\" opacity=\"${i%13?.74:1}\"/>`+(i%13?'<circle r=\"3\" fill=\"white\"/>':label(['→','↓','←','↑'][i/13],24))))\n group([7,7],'<circle r=\"22\" fill=\"#193963\"/>'+label('★',24))\n const piles={}\n const slots=[0,0,0,0]\n s.planes.forEach((f,p)=>f.forEach((d,i)=>{\n if(d===58)return\n const host=s.ports?.[p][i]??p\n const slot=d<0&&s.ports?.some((row,q)=>row.some(a=>a!==q))?slots[host]++:i\n const v=d<0?port(host,slot%4):d<52?route[(d+13*p)%52]:rotate([d-51,7],p)\n ;(piles[v]??=[]).push({v,p,i,d})\n }))\n for(const pile of Object.values(piles))pile.forEach(({v,p,i,d},j)=>{\n const id=s.choices.findIndex(m=>(m.owner??s.p)===p&&m.ids.length===1&&m.ids[0]===i&&(s.special||d!==-1||m.to===0||s.bonus)||m.q===p&&m.j===i)\n const pick=s.turn===s.p&&id>=0&&!rolling\n const cols=Math.ceil(Math.sqrt(pile.length)),k=d<0&&cols===1?1.36:1/cols\n const dx=(j%cols-(cols-1)/2)*36*k,dy=(Math.floor(j/cols)-(Math.ceil(pile.length/cols)-1)/2)*36*k\n group(v,`<g transform=\"translate(${dx} ${dy}) scale(${k})\" ${pick?'class=\"pick\" data-id=\"'+id+'\"':''}><circle r=\"17\" fill=\"white\" stroke=\"${pick?'#142747':C[p]}\" stroke-width=\"${pick?4:2}\"/><path fill=\"${C[p]}\" d=\"M0 -15 Q3 -14 3 -5 L14 3 V6 L3 3 L2 9 L6 12 V14 L0 12 L-6 14 V12 L-2 9 L-3 3 L-14 6 V3 L-3 -5 Q-3 -14 0 -15\"/><circle cx=\"12\" cy=\"11\" r=\"8\" fill=\"#173252\"/><g transform=\"translate(12 11)\">${label(i+1,11)}</g></g>`)\n })\n $('board').innerHTML=out+'</svg><div id=\"board-dice\" hidden><div class=\"die\"></div><span class=\"die-label\"></span></div>'\n if(rolling){\n const popup=$('board-dice')\n popup.style.setProperty('--team',C[s.rolled.player])\n popup.querySelector('.die').textContent=s.rolled.value\n popup.querySelector('.die-label').textContent=names[s.rolled.player]+'方 · '+s.rolled.value+' 点'\n popup.hidden=false\n const remaining=Math.max(0,s.rolled.until-gameTime())\n setTimeout(()=>{if(popup.isConnected){popup.hidden=true;cache='';render(s)}},remaining)\n }\n}\nfunction preview(){board({planes:C.map(()=>Array(+$('n').value).fill(-1)),choices:[]})}\npreview();$('n').onchange=preview\nfunction render(s){\n const rolling=!!s.rolled&&gameTime()<s.rolled.until\n const key=JSON.stringify([s,rolling])\n if(cache===key)return\n cache=key\n $('lobby').hidden=true;$('game').hidden=false\n $('pin').textContent=s.code\n const e=s.event\n $('event').className=e.kind?'special':''\n $('event').innerHTML='<b>第 '+s.round+' 轮 · '+e.title+(e.side<0?'':' · '+names[e.side]+'方')+'</b>'+effects[e.kind][1]\n for(const l of s.links||[])$('event').innerHTML+='<br>顺风车 · '+names[l.p]+(l.i+1)+' 号跟随'+names[l.q]+'方，至第 '+l.end+' 轮末'\n if(s.special)$('event').innerHTML+='<br>'+names[s.turn]+'方'+(s.selected==null?'先选己方飞机':'已选 '+(s.selected+1)+' 号，请选'+(e.kind===12?'对方阵营':'对方飞机'))\n const player=i=>s.human[i]?s.nicknames?.[i]||'':''\n const nickname=i=>player(i).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')\n $('roster').innerHTML=C.map((c,i)=>`<div class=\"seat\" style=\"border-color:${s.turn===i?c:'transparent'}\"><b style=\"color:${c}\">● ${names[i]}</b> ${i===s.p?'你':s.human[i]?'玩家':'人机'}　${s.planes[i].filter(x=>x===58).length}/${s.rules.n}${player(i)?'<span class=\"nickname\">'+nickname(i)+'</span>':''}<span>首掷 ${s.rolls[i]??'–'} ${e.kind===4?(e.dirs[i]>0?'↑ 前进':'↓ 后退'):''}</span></div>`).join('')\n let mine=s.p===s.turn,end=s.winner>=0\n const who=i=>names[i]+'方'+(player(i)?'（'+player(i)+'）':'')\n $('turn').textContent=end?who(s.winner)+'获胜！':s.special?who(s.turn)+'选择事件目标':s.bonus?who(s.turn)+'选直达飞机':mine?'轮到你了':who(s.turn)+'行动中'\n $('dice').textContent=s.rolled?names[s.rolled.player]+'方 '+s.rolled.value+' 点':'等待掷骰';\n $('dice').style.setProperty('--dice-color',s.rolled?C[s.rolled.player]:'#9eafc5')\n $('roll').textContent=end?'再来一局':!mine?'等待对方行动':s.special?'请选择事件目标或放弃':s.choices.length?(s.bonus?'选择飞机直达终点':'请选择行动'):s.rolls[s.turn]!==null?'再掷一次':'掷骰子'\n $('roll').disabled=!end&&(!mine||s.choices.length>0||rolling)\n $('moves').scrollTop=0\n $('moves').innerHTML=mine&&!rolling?s.choices.map((m,i)=>`<button class=\"${m.ids.length>1?'group':''}\" data-id=\"${i}\">${m.label}</button>`).join(''):''\n $('log').innerHTML=s.log.map(t=>'<div>'+t+'</div>').join('')\n const r=s.rules\n $('rules').textContent='每方 '+r.n+' 架 · '+(r.lift.length===6?'任意点数':r.lift.split('').join('/'))+' 起飞 · 跳格'+(r.jump?'开':'关')+' · 撞机'+(r.hit?'开':'关')\n board(s,rolling)\n}\nfunction saveSeat(s){\n try{\n if(s)sessionStorage.setItem('flight',JSON.stringify({code:s.code,token:s.token}))\n else sessionStorage.removeItem('flight')\n return true\n }catch{return false}\n}\nlet entry\nfunction returnToLobby(){\n state=null;cache='';entry=null;saveSeat(null)\n $('game').hidden=true;$('lobby').hidden=false\n $('code').value=''\n if(location.hash)history.replaceState(null,'','/')\n preview()\n}\nasync function request(action,extra={},retry=true){\n if(busy){if(action!==undefined&&state&&pending?.action!=='leave')pending={action,rev:state.rev};return}\n clearTimeout(timer);busy=true\n try{\n const data={code:state?.code,token:state?.token,rev:state?.rev,action,...extra}\n if(action==='create'||action==='join'){\n data.nickname=String($('nickname').value||'').trim()\n const key=JSON.stringify(data)\n if(entry?.key!==key)entry={key,id:crypto.randomUUID()}\n data.attempt=entry.id\n }\n const res=await fetch('/play',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(6500)})\n if(res.status===400){entry=null;saveSeat(null);state=null;cache='';$('game').hidden=true;$('lobby').hidden=false;preview();$('err').textContent=await res.text();return}\n if(!res.ok)throw Error()\n if(action==='leave'){returnToLobby();$('err').textContent='';return}\n const previous=state\n state=await res.json()\n if(typeof state.serverTime==='number'){\n const offset=state.serverTime-Date.now()\n const sameRoll=state.rolled&&previous?.code===state.code&&previous.rolled?.until===state.rolled.until\n serverOffset=sameRoll?Math.max(serverOffset,offset):offset\n delete state.serverTime\n }\n entry=null\n if((action==='create'||action==='join')&&location.hash)history.replaceState(null,'','/#'+state.code)\n $('err').textContent=saveSeat(state)?'':'浏览器无法保存座位，刷新后需重新加入。'\n render(state)\n }catch{\n if(action==='leave'){\n returnToLobby()\n $('err').textContent='已在本机退出。若服务器未收到请求，座位将在断线 15 秒后释放。'\n }else if(action==='resume'){\n $('err').textContent='暂时无法恢复座位，正在重试…'\n timer=setTimeout(()=>request('resume',extra),1500)\n }else if(retry&&state&&(action==='roll'||Number.isInteger(action))&&pending?.action!=='leave'){\n pending={action,rev:state.rev,retry:false}\n }else $('err').textContent='连接失败，请检查网络或联机服务。'\n }\n finally{\n busy=false\n const q=pending;pending=null\n if(state){\n if(q&&(q.rev===state.rev||q.action==='leave'))return request(q.action,{},q.retry)\n else if(!document.hidden)timer=setTimeout(()=>request(),450)\n }\n }\n}\ndocument.onvisibilitychange=()=>{\n if(!state)return\n if(document.hidden)clearTimeout(timer)\n else return request()\n}\n$('host').onclick=()=>request('create',{rules:{n:+$('n').value,lift:$('lift').value,jump:$('jump').checked,hit:$('hit').checked}})\n$('join').onclick=()=>request('join',{code:$('code').value.trim().toUpperCase()})\n$('quit').onclick=()=>request('leave')\n$('roll').onclick=()=>request(state.winner>=0?'again':'roll')\ndocument.onclick=e=>{let b=e.target.closest('[data-id]');if(b)request(+b.dataset.id)}\n$('copy').onclick=async()=>{\n const url=location.origin+'/#'+state.code\n try{await navigator.clipboard.writeText(url);$('copy').textContent='已复制';setTimeout(()=>$('copy').textContent='复制邀请',1500)}catch{prompt('复制邀请链接',url)}\n}\nlet saved\ntry{saved=JSON.parse(sessionStorage.getItem('flight')||'null')}catch{saveSeat(null)}\n$('code').value=location.hash.slice(1,7)\nif(saved&&(!$('code').value||saved.code===$('code').value))request('resume',saved)\nif(location.protocol==='file:')$('err').textContent='请从联机服务的网址打开游戏。'\n</script></html>\n"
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
const titles=['平静天空','禁飞','没有门了','鸭梨很大','风暴天气','老司机带带我','疯狂时刻','有点丧','运气大爆发','大脚怪','不幸中的万幸','拿来吧你','顺风车','御风而行','偷梁换柱','荣了']
function beginRound(r){
 const kind=Math.max(0,randomInt(25)-9)
 const side=[1,2,3,5,9,10,11,12,14,15].includes(kind)?randomInt(4):-1
 r.event={kind,side,title:titles[kind],dirs:four(()=>kind===4&&randomInt(2)?-1:1)}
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
 r.turn=tied[randomInt(tied.length)]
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
 return step(r,p,randomInt(valid.length))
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
function play(rooms,{action,code,token,rules,rev,attempt,nickname}){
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

