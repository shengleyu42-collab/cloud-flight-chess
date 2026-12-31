const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const html=fs.readFileSync(__dirname+'/飞行棋.html','utf8')
const nodes={}
const ctx={document:{getElementById(id){return nodes[id]??={value:4,style:{setProperty(){}}}}}}
vm.runInNewContext(html.split('<script>')[1].split('function saveSeat')[0],ctx)
const {play,rooms}=require('./server.js')
const a=play({action:'create',nickname:'  飞行员  '})
const {code,token}=a
const join=nickname=>play({action:'join',code,nickname})
const b=join('<b>蓝</b>')
join('   ');join('123456789012345')
const resume=()=>play({action:'resume',code,token})
const s=resume()
assert.deepEqual(s.nicknames,['飞行员','<b>蓝</b>','','123456789012'])
ctx.render(s)
assert.ok(nodes.roster.innerHTML.includes('飞行员'))
assert.ok(!nodes.roster.innerHTML.includes('<b>蓝</b>'))
assert.equal(s.rev,0)
rooms.get(code).winner=0
assert.deepEqual(play({action:'again',code,token,rev:0}).nicknames,s.nicknames)
play({action:'leave',code,token:b.token})
assert.equal(resume().nicknames[1],'')
assert.equal(join('新人').nicknames[1],'新人')
rooms.delete(code)
