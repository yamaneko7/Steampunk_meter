const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('app.js','utf8');
let now = 100000, watches = [], timers = [], frames = [], listeners = {};
class Element {
  constructor() { this.children=[]; this.attrs={}; this.value=''; this.textContent=''; }
  setAttribute(k,v) { this.attrs[k]=String(v); }
  append(e) { this.children.push(e); }
  replaceChildren() { this.children=[]; }
}
const ids = Object.fromEntries(['digits','brightness','speed','status','modeText','gpsLamp','lampA','lampB','lampC','panel','demo','gps','demoAltitude'].map(id=>[id,new Element()]));
ids.brightness.value='85'; ids.speed.value='88'; ids.demoAltitude.valueAsNumber=462;
const document = {hidden:false,getElementById:id=>ids[id],createElementNS:()=>new Element(),addEventListener:(name,fn)=>listeners[name]=fn};
const altitudeCalls=[];
const window = {altimeter:{set(v,demo){altitudeCalls.push([v,demo]);}},isSecureContext:true,addEventListener:(name,fn)=>listeners[name]=fn};
const ctx = vm.createContext({document,window,navigator:{geolocation:{watchPosition(ok,error,options){watches.push({ok,error,options});return watches.length;},clearWatch(){}}},Date:{now:()=>now},Math,Number,String,Object,Array,setInterval:fn=>timers.push(fn),requestAnimationFrame:fn=>frames.push(fn)});
vm.runInContext(source,ctx);
const value=()=>vm.runInContext('current',ctx);
const latest=()=>watches.at(-1);
const fix=(speed,timestamp=now,altitude)=>latest().ok({timestamp,coords:{speed,altitude}});
const dark=()=>{assert.equal(value(),null);assert.equal(ids.gpsLamp.attrs.opacity,'0');assert.deepEqual(ids.digits.children.map(g=>g.children.length),[0,0,4]);assert.equal(ids.digits.children[2].children[1].attrs.d,JSON.parse(fs.readFileSync('paths.json','utf8'))[0]);};
assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(paths)',ctx)),JSON.parse(fs.readFileSync('paths.json','utf8')));
assert.equal(value(),null);assert.equal(watches.length,1);assert.equal(ids.modeText.textContent,'ACQUIRING SIGNAL');
ids.gps.onclick(); dark();
fix(10); assert.equal(value(),36); assert.equal(ids.gpsLamp.attrs.opacity,'1');
fix(0); assert.equal(value(),0);assert.equal(ids.modeText.textContent,'SIGNAL LOCKED');assert.equal(ids.gpsLamp.attrs.opacity,'1');assert.deepEqual(ids.digits.children.map(g=>g.children.length),[0,0,4]);
for(const speed of [null,undefined,-1,NaN,Infinity,'10']) {fix(speed);dark();}
assert.equal(ids.modeText.textContent,'NO SIGNAL');
fix(10,now-5000);dark(); fix(10,now+1);dark();
fix(300);dark();
fix(10);now+=5000;timers[0]();dark();
fix(10);const old=latest();ids.demo.onclick();old.error({code:2});old.ok({timestamp:now,coords:{speed:40}});assert.equal(value(),88);assert.equal(ids.gpsLamp.attrs.opacity,'0');
ids.gps.onclick();const previous=latest();ids.gps.onclick();previous.ok({timestamp:now,coords:{speed:40}});dark();
for(const code of [1,2,3]) {ids.gps.onclick();fix(10);latest().error({code});dark();}
ids.gps.onclick();fix(10);document.hidden=true;listeners.visibilitychange();dark();document.hidden=false;listeners.visibilitychange();dark();fix(20);assert.equal(value(),72);
listeners.pagehide();dark();listeners.pageshow({persisted:true});dark();
window.isSecureContext=false;ids.gps.onclick();dark();assert.match(ids.status.textContent,/HTTPS/);
ids.demo.onclick(); for(let n=0;n<=199;n++){ids.speed.value=String(n);ids.speed.oninput();assert.equal(value(),n);assert.deepEqual(ids.digits.children.map(g=>g.children.length),n<10?[0,0,4]:n<100?[0,4,4]:[4,4,4]);}
ids.brightness.value='40';ids.brightness.oninput();assert.equal(ids.digits.children[0].attrs.opacity,'0.4');
frames[0](1000);const lamp=ids.lampA.attrs.opacity;frames.at(-1)(2000);assert.notEqual(ids.lampA.attrs.opacity,lamp);
assert.ok(!source.includes('bubbles'));assert.ok(!fs.readFileSync('index.html','utf8').includes('tankIllumination'));
console.log('PASS: asset paths, 0–199 demo digits, brightness, lamps, no bubbles, GPS conversion/zero/invalid/stale/future/overflow, timeout, errors, late callbacks, visibility, page restore, HTTPS guard');
// Rotation integration: same digit nodes, speed, watch and signal survive both directions.
window.isSecureContext=true;
ids.gps.onclick();fix(20);
const activeWatch=vm.runInContext('watch',ctx),activeGeneration=vm.runInContext('generation',ctx),watchCount=watches.length;
const image=new Element();ids.panel.querySelector=()=>image;
const direction={matches:false,addEventListener:(_name,fn)=>direction.change=fn};
window.matchMedia=()=>direction;
const savedGroups=[...ids.digits.children];
const landscapeTransforms=savedGroups.map(g=>g.attrs.transform);
vm.runInContext(fs.readFileSync('layout.js','utf8'),ctx);
assert.deepEqual(savedGroups.map(g=>g.attrs.transform),landscapeTransforms);
for(const portrait of [true,false,true,false]) {
  direction.matches=portrait;direction.change();
  assert.equal(value(),72);assert.equal(ids.modeText.textContent,'SIGNAL LOCKED');assert.equal(ids.gpsLamp.attrs.opacity,'1');
  assert.equal(vm.runInContext('watch',ctx),activeWatch);assert.equal(vm.runInContext('generation',ctx),activeGeneration);assert.equal(watches.length,watchCount);
  assert.equal(image.attrs.href,portrait?'background-portrait.png':'background.png');
  savedGroups.forEach((g,i)=>assert.equal(ids.digits.children[i],g));
}
assert.deepEqual(savedGroups.map(g=>g.attrs.transform),landscapeTransforms);
console.log('PASS: rotation preserves GPS watch, generation, speed, signal and digit nodes; landscape coordinates restored exactly');

// Altitude is independent from speed and follows all acquisition/lifetime rules.
const alt=()=>vm.runInContext('altitude',ctx);
fix(0,now,462.4);assert.equal(alt(),462);assert.deepEqual(altitudeCalls.at(-1),[462,false]);
fix(null,now,470);assert.equal(value(),null);assert.equal(alt(),470);
fix(10,now,null);assert.equal(value(),36);assert.equal(alt(),null);
for(const height of [null,undefined,NaN,Infinity,'3',10000,-10000]){fix(0,now,height);assert.equal(alt(),null);}
fix(0,now,-12.8);assert.equal(alt(),-13);
fix(0,now,0);assert.equal(alt(),0);
fix(0,now-5000,462);assert.equal(alt(),null);
fix(0,now+1,462);assert.equal(alt(),null);
fix(null,now,462);now+=5000;timers[0]();assert.equal(alt(),null);
fix(0,now,462);latest().error({code:2});assert.equal(alt(),null);
fix(0,now,262);const oldFix=latest();ids.demo.onclick();assert.equal(alt(),462);
oldFix.ok({timestamp:now,coords:{speed:30,altitude:100}});assert.equal(alt(),462);
ids.demoAltitude.valueAsNumber=470;ids.demoAltitude.oninput();assert.equal(alt(),470);
ids.gps.onclick();assert.equal(alt(),null);
fix(0,now,470);document.hidden=true;listeners.visibilitychange();assert.equal(alt(),null);
document.hidden=false;listeners.visibilitychange();fix(0,now,480);assert.equal(alt(),480);
listeners.pagehide();assert.equal(alt(),null);
console.log('PASS: altitude independent of speed, rounding, signed values, missing/out-of-range/stale/invalid fixes, demo, late callbacks and page lifecycle');
