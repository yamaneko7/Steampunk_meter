const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
(async()=>{
const classes=new Set(['booting']),events={},plateEvents={},timers=[];
const splash={hidden:false,querySelector:()=>({decode:()=>Promise.resolve(),addEventListener:(k,f)=>plateEvents[k]=f})};
const document={hidden:false,getElementById:()=>splash,body:{classList:{add:(...c)=>c.forEach(x=>classes.add(x)),remove:(...c)=>c.forEach(x=>classes.delete(x))}},addEventListener:(k,f)=>events[k]=f};
vm.runInNewContext(fs.readFileSync('startup.js','utf8'),{document,window:{addEventListener:(k,f)=>events[k]=f},setTimeout:(fn,ms)=>timers.push({fn,ms}),Promise});
await new Promise(r=>setImmediate(r));assert.ok(classes.has('splash-playing'));assert.equal(splash.hidden,false);
plateEvents.animationend();assert.ok(splash.hidden);assert.ok(!classes.has('booting'));const count=timers.length;
document.hidden=true;events.visibilitychange();document.hidden=false;events.visibilitychange();events.pagehide();assert.equal(timers.length,count);assert.ok(splash.hidden);
console.log('PASS: intro completion and no replay after visibility/pagehide');
})();
