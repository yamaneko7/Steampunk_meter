const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
  constructor(tag){this.tag=tag;this.attrs={};this.children=[];this.textContent=''}
  setAttribute(k,v){this.attrs[k]=String(v)}
  append(e){this.children=this.children.filter(x=>x!==e);this.children.push(e)}
  querySelector(s){return this.children.find(e=>e.tag===s)}
}
const svg=new Element('svg');svg.append(new Element('defs'));
const document={getElementById:()=>svg,createElementNS:(_ns,t)=>new Element(t)};
const portrait={matches:false,addEventListener:(_n,fn)=>portrait.change=fn};
const reduced={matches:false};
const window={matchMedia:q=>q.includes('orientation')?portrait:reduced};
let frameNo=0,frames=new Map();
vm.runInNewContext(fs.readFileSync('altimeter.js','utf8'),{window,document,requestAnimationFrame:fn=>{frames.set(++frameNo,fn);return frameNo},cancelAnimationFrame:n=>frames.delete(n)});
const descend=(e,p)=>[...(p(e)?[e]:[]),...e.children.flatMap(x=>descend(x,p))];
const wheels=descend(svg,e=>e.attrs.class==='alt-wheel');
const marks=wheels.map(w=>descend(w,e=>e.attrs.class==='alt-digit'));
const digits=()=>wheels.map(w=>w.attrs['data-digit']).join('');
const center=()=>marks.map(m=>m[1].textContent).join('');
const transforms=()=>marks.map(m=>m.map(x=>x.attrs.transform));
const pos=(mark)=>Number(mark.attrs.transform.match(/translate\([^ ]+ ([^)]+)\)/)[1]);
const tick=t=>{const batch=[...frames.values()];frames.clear();for(const f of batch)f(t)};
let time=0;
const run=()=>{tick(time);tick(time+=500);assert.equal(frames.size,0)};
const set=v=>window.altimeter.set(v,false);
assert.equal(digits(),'————');
set(462);assert.equal(center(),'0462');assert.equal(frames.size,0);
const still=transforms();set(463);tick(time);tick(time+=100);
assert.deepEqual(transforms().slice(0,3),still.slice(0,3));
assert.ok(pos(marks[3].find(m=>m.textContent==='2'))<36,'increasing digit travels upwards');
tick(time+=500);assert.equal(center(),'0463');
set(469);run();assert.equal(center(),'0469');const at469=transforms();
set(470);tick(time);tick(time+=100);
assert.deepEqual(transforms().slice(0,2),at469.slice(0,2));
assert.notDeepEqual(transforms()[2],at469[2]);assert.notDeepEqual(transforms()[3],at469[3]);
tick(time+=500);assert.equal(center(),'0470');
set(469);tick(time);tick(time+=60);
assert.ok(pos(marks[3].find(m=>m.textContent==='0'))>36,'decreasing digit travels downwards');
tick(time+=500);assert.equal(center(),'0469');
set(2500);run();assert.equal(center(),'2500');
set(-32);run();assert.equal(center(),'0032');
assert.equal(descend(svg,e=>e.tag==='text'&&e.textContent==='−').length,1);
set(9999);tick(time);tick(time+=50);set(0);run();assert.equal(center(),'0000');
set(213);tick(time);set(null);assert.equal(frames.size,0);assert.equal(digits(),'————');assert.equal(center(),'––––');
set(462);assert.equal(center(),'0462');const g=descend(svg,e=>e.attrs.id==='altimeter')[0];
portrait.matches=true;portrait.change();assert.match(g.attrs.transform,/translate\(201 1118\)/);assert.equal(center(),'0462');portrait.matches=false;portrait.change();assert.match(g.attrs.transform,/translate\(624 672\)/);assert.equal(center(),'0462');
reduced.matches=true;set(470);assert.equal(center(),'0470');assert.equal(frames.size,0);
window.altimeter.set(462,true);assert.equal(center(),'0462');assert.equal(frames.size,0);
console.log('PASS: cylinder projection, independent single-digit rotation, carry, reverse, large jumps, interruption, signed altitude, clearing, portrait/landscape and reduced motion');
