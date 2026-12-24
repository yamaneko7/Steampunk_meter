/* Recessed four-drum mechanical altimeter. The renderer never invents GPS values. */
(() => {
  const svg=document.getElementById('panel'), defs=svg.querySelector('defs');
  const ns='http://www.w3.org/2000/svg';
  function E(tag,attrs={},parent){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(parent)parent.append(e);return e;}
  const R=(p,x,y,w,h,fill,attrs={})=>E('rect',{x,y,width:w,height:h,fill,...attrs},p);
  const P=(p,d,fill,attrs={})=>E('path',{d,fill,...attrs},p);
  function lin(id,stops,vertical=true){const g=E('linearGradient',{id,x1:0,y1:0,x2:vertical?0:1,y2:vertical?1:0},defs);stops.forEach(([offset,color,opacity=1])=>E('stop',{offset,'stop-color':color,'stop-opacity':opacity},g))}
  function rad(id,stops,cx=.5,cy=.5,rr=.5){const g=E('radialGradient',{id,cx,cy,r:rr},defs);stops.forEach(([offset,color,opacity=1])=>E('stop',{offset,'stop-color':color,'stop-opacity':opacity},g))}
  const G=id=>'url(#'+id+')';
  lin('alt-back',[[0,'#080401'],[.18,'#4d1d04'],[.26,'#211004'],[.53,'#060403'],[.82,'#090603'],[1,'#542407']]);
  rad('alt-bulb',[[0,'#ffc06a',.96],[.10,'#f9a043',.82],[.24,'#c5580e',.50],[.55,'#b34800',.13],[1,'#b34800',0]],.5,.48,.5);
  lin('alt-wall-top',[[0,'#090402'],[.12,'#231007'],[.38,'#1b0d06'],[.75,'#100702'],[1,'#030201']]);
  lin('alt-wall-bottom',[[0,'#050201'],[.11,'#170903'],[.4,'#2f1709'],[.78,'#462410'],[1,'#1d0c04']]);
  lin('alt-wall-side',[[0,'#3b1b09'],[.12,'#291207'],[.45,'#1c0b03'],[.82,'#090401'],[1,'#020101']],false);
  // Blackened steel wheel, not grey. Only a narrow glancing amber highlight at the rear/top edge.
  lin('alt-wheel-black',[[0,'#040201'],[.05,'#120904'],[.11,'#42220d'],[.17,'#25190e'],[.29,'#100e0b'],[.56,'#090908'],[.79,'#060504'],[.92,'#050302'],[.98,'#321408'],[1,'#060302']]);
  lin('alt-wheel-side',[[0,'#000'],[.13,'#0b0603'],[.26,'#381d0c'],[.43,'#1a1008'],[.65,'#080503'],[.93,'#020201'],[1,'#000']],false);
  lin('alt-rim',[[0,'#281003'],[.1,'#643319'],[.22,'#925833'],[.43,'#23150c'],[.7,'#0c0704'],[.92,'#351706'],[1,'#090301']]);
  // Faded ivory paint: amber reflection at the upper part, no emissive glow.
  lin('alt-type',[[0,'#d6bd91'],[.22,'#cdb58d'],[.46,'#bbaa8a'],[.75,'#a29377'],[1,'#7d715d']]);
  lin('alt-recess-shadow',[[0,'#000',.94],[.12,'#000',.51],[.31,'#000',0],[.66,'#000',0],[.9,'#000',.57],[1,'#000',.9]]);
  lin('alt-deep-sides',[[0,'#000',.99],[.08,'#000',.57],[.18,'#000',0],[.82,'#000',0],[.92,'#000',.50],[1,'#000',.99]],false);
  const clip=E('clipPath',{id:'alt-opening'},defs);R(clip,0,0,587,86,'white',{rx:5});
  const patch=E('image',{id:'altitude-panel-art',preserveAspectRatio:'none'},svg);
  const group=E('g',{id:'altimeter','aria-label':'高度未取得'},svg);
  const opening=E('g',{'clip-path':G('alt-opening')},group);
  R(opening,0,0,587,86,'#020101');
  // Perspective of opening: the inner opening is narrower and back inside the housing.
  R(opening,60,21,467,47,G('alt-back'),{rx:2});
  for(const x of [141,222,303,384]){
    E('ellipse',{cx:x,cy:21,rx:56,ry:16,fill:G('alt-bulb'),opacity:.85},opening);
    E('ellipse',{cx:x,cy:66,rx:45,ry:6,fill:G('alt-bulb'),opacity:.42},opening);
  }
  // Rear light reflected along the edges and highlights beneath the axle.
  P(opening,'M63 21 L524 21', 'none',{stroke:'#f5a14c','stroke-width':1.3,opacity:.35});
  P(opening,'M63 68 L524 68','none',{stroke:'#d77127','stroke-width':1.0,opacity:.32});
  const mechanism=E('g',{id:'alt-mechanism'},opening);
  // Blackened support axle and slim copper gear at the left of the independent drums.
  R(mechanism,66,28,31,33,'#040302',{rx:3});
  R(mechanism,75,22,17,46,G('alt-wheel-black'),{rx:2});
  R(mechanism,89,22,6,46,G('alt-rim'));
  for(let j=0;j<11;j++){const y=23+j*4;P(mechanism,'M89 '+y+' h6','none',{stroke:j%2?'#100905':'#6a3c1d','stroke-width':.75,opacity:.85});}
  R(mechanism,96,28,4,33,'#050302');
  const w=74,gap=7,wx=104,wy=21,h=47;
  const rollers=[];
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const wheelClip=E('clipPath',{id:'alt-wheel-clip'},defs);R(wheelClip,0,0,w,h,'white',{rx:2});
  const signs=E('text',{x:83,y:32,'font-family':'Cinzel, Georgia, serif','font-weight':500,'text-anchor':'middle','font-size':28,fill:G('alt-type')},mechanism);
  signs.textContent='';
  for(let i=0;i<4;i++){
    const x=wx+i*(w+gap);
    const wheel=E('g',{class:'alt-wheel','data-digit':'—',transform:'translate('+x+' '+wy+')'},mechanism);
    // Recessed end caps and the slight elliptic edge of the cylinder.
    R(wheel,-2.0,0,w+4,h,'#010100',{rx:3});
    P(wheel,'M3 0 Q-2 23.5 3 47 H71 Q76 23.5 71 0 Z',G('alt-wheel-black'));
    R(wheel,3,0,2.1,h,G('alt-rim'),{rx:1,opacity:.63});
    R(wheel,w-4.7,0,2.2,h,G('alt-rim'),{rx:1,opacity:.72});
    R(wheel,5,1,w-10,h-2,G('alt-wheel-side'),{opacity:.13,rx:1});
    E('image',{href:'assets/drum-surface.png',x:0,y:0,width:w,height:h,preserveAspectRatio:'none',transform:i%2?'translate('+w+' 0) scale(-1 1)':''},wheel);
    // Rounded specular highlight on the very top of the black curved face.
    P(wheel,'M6 6 Q37 4 68 6','none',{stroke:'#a75b2a','stroke-width':1.15,opacity:.14});
    P(wheel,'M6 8 Q37 6.8 68 8','none',{stroke:'#e9a46c','stroke-width':.43,opacity:.10});
    P(wheel,'M6 43 Q37 44.5 68 43','none',{stroke:'#a15d2c','stroke-width':.72,opacity:.12});
    const label=E('g',{'clip-path':G('alt-wheel-clip'),'font-family':'Cinzel, Georgia, serif','font-weight':'500','text-anchor':'middle'},wheel);
    // Three adjacent markings are projected around a cylindrical surface. Only
    // the slit is visible; the front housing masks everything outside it.
    const marks=Array.from({length:3},()=>E('text',{class:'alt-digit',x:0,y:0,'font-size':44,'font-variant-numeric':'tabular-nums',fill:G('alt-type')},label));
    rollers.push({wheel,marks,phase:0,target:0,start:0});
  }
  mechanism.append(signs);
  // Fixed unit plate, set behind the opening's front edge.
  const unitPanel=E('g',{},mechanism);
  R(unitPanel,431,23,90,45,'#090604',{rx:2});
  P(unitPanel,'M433 25 H520','none',{stroke:'#62371a','stroke-width':1,opacity:.6});
  const unit=E('text',{class:'alt-unit',x:476,y:54,'text-anchor':'middle','font-family':'Georgia,serif','font-size':35,fill:G('alt-type')},unitPanel);unit.textContent='m';
  // Front walls hide the back edges of the assembly and deepen the opening.
  P(opening,'M0 0 H587 L527 21 H60 Z',G('alt-wall-top'));
  P(opening,'M5 3 H582 L527 21 H60 Z','none',{stroke:'#3c200d','stroke-width':0.4,opacity:.65});
  P(opening,'M0 0 L60 21 V68 L0 86 Z',G('alt-wall-side'));
  
  P(opening,'M0 0 L60 21 V68 L0 86 Z',G('alt-wall-side'),{transform:'translate(587 0) scale(-1 1)'});
  P(opening,'M0 86 H587 L527 68 H60 Z',G('alt-wall-bottom'));
  P(opening,'M8 84 L60 68 H527 L579 84','none',{stroke:'#8b4820','stroke-width':.7,opacity:.30});
  R(opening,0,0,587,86,G('alt-recess-shadow'),{rx:5,opacity:.44});
  R(opening,0,0,587,86,G('alt-deep-sides'),{rx:5,opacity:.78});
  P(opening,'M60 68 H527','none',{stroke:'#5b2a0c','stroke-width':.55,opacity:.4});
  const portrait=window.matchMedia('(orientation: portrait)');
  let stretch=1, value=null, animation=null, frame=null, demo=false;
  const mod=n=>((n%10)+10)%10;
  // Radius in panel units, ten engraved markings around the circumference.
  // Sine projects angular movement and cosine foreshortens the glyphs.
  function renderRoller(r,unknown=false){
    const center=Math.round(r.phase);
    r.wheel.setAttribute('data-digit',unknown?'—':mod(Math.round(r.target)));
    for(let j=0;j<3;j++){
      const mark=r.marks[j], index=center+j-1;
      if(unknown && j!==1){mark.setAttribute('visibility','hidden');continue;}
      const a=(index-r.phase)*Math.PI/5, c=Math.cos(a);
      if(!unknown && c<=0){mark.setAttribute('visibility','hidden');continue;}
      mark.setAttribute('visibility','visible');
      mark.textContent=unknown?'–':String(mod(index));
      const sy=unknown?stretch:Math.max(.1,c)*stretch;
      const y=unknown?h/2: h/2+60*Math.sin(a);
      mark.setAttribute('transform','translate('+w/2+' '+(y+12.5*sy)+') scale(1 '+sy+')');
      mark.setAttribute('opacity',unknown?'.72':String(.6+.4*Math.max(0,c)));
    }
  }
  function paint(){
    signs.textContent=value!==null&&value<0?'−':'';
    group.setAttribute('aria-label',value===null?'高度未取得':(demo?'デモ ':'')+value+' m');
    group.setAttribute('data-altitude',value===null?'':value);
    for(const r of rollers)renderRoller(r,value===null);
  }
  function cancel(){if(frame!==null)cancelAnimationFrame(frame);frame=null;animation=null;}
  function animate(t){
    if(!animation)return;
    if(animation.time===null)animation.time=t;
    const progress=Math.min(1,(t-animation.time)/animation.duration);
    const eased=1-Math.pow(1-progress,3);
    for(const r of rollers)r.phase=r.start+(r.target-r.start)*eased;
    paint();
    if(progress<1){frame=requestAnimationFrame(animate);return;}
    // Rebase after each completed movement so long drives cannot accumulate
    // large angular values. At rest the front face is exactly centered.
    for(const r of rollers)r.phase=r.target=mod(Math.round(r.target));
    animation=null;frame=null;paint();
  }
  function set(v,isDemo=false){
    const next=typeof v==='number'&&Number.isFinite(v)&&Math.abs(Math.round(v))<=9999?Math.round(v):null;
    if(next===value&&demo===isDemo)return;
    const old=value, changedMode=demo!==isDemo;
    value=next;demo=isDemo;
    if(next===null||old===null||changedMode||reduceMotion.matches){
      cancel();
      for(let i=0;i<4;i++){const d=next===null?0:Math.floor(Math.abs(next)/10**(3-i))%10;rollers[i].phase=rollers[i].target=d;}
      paint();return;
    }
    cancel();
    let maxSteps=0;
    for(let i=0;i<4;i++){
      const r=rollers[i], place=10**(3-i);
      const before=Math.floor(Math.abs(old)/place),after=Math.floor(Math.abs(next)/place);
      let steps=after-before;
      // Large jumps must finish quickly. Preserve direction and final digit,
      // while avoiding long fictitious sequences of intermediate altitude.
      if(Math.abs(steps)>10)steps=Math.sign(steps)*(Math.abs(steps)%10||10);
      r.start=r.phase;r.target+=steps;
      // Limit any unfinished backlog if rapid samples arrive during a roll.
      const remaining=r.target-r.start;
      if(Math.abs(remaining)>10)r.start=r.target-Math.sign(remaining)*10;
      maxSteps=Math.max(maxSteps,Math.abs(r.target-r.start));
    }
    if(maxSteps===0){paint();return;}
    animation={time:null,duration:Math.min(430,220+maxSteps*24)};
    paint();frame=requestAnimationFrame(animate);
  }
  function update(){
    const [x,y,wPanel,hPanel]=portrait.matches?[201,1118,538,107]:[624,672,587,86];
    const p=portrait.matches?[187,1052,568,194,'assets/altitude-panel-portrait.png']:[600,632,640,143,'assets/altitude-panel-landscape.png'];
    [['x',p[0]],['y',p[1]],['width',p[2]],['height',p[3]],['href',p[4]]].forEach(([key,v])=>patch.setAttribute(key,v));
    const sx=wPanel/587,sy=hPanel/86;
    group.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')');
    stretch=Math.min(sx,sy)/sy;
    unit.setAttribute('transform','translate(0 '+(54*(1-stretch))+') scale(1 '+stretch+')');
    paint();
  }
  portrait.addEventListener('change',update);update();
  window.altimeter={set};
})();
