'use strict';
/* Gladiator ze stawami. Bierze wymiary i wygląd z kreatora, a pozy są wspólne dla każdej sylwetki.
   Zawodnik patrzy w prawo. Rywala odbijamy lustrzanie w arenie. Stopy stoją na y = 0.
   Kąty: 0 w prawo, 90 w dół. sA/sB ramię i przedramię z bronią, w broń, hA/hB ręka z tarczą. */
const GUARD = {x:0, y:0, crouch:15, lean:4, head:-3, rot:0, sA:128, sB:42, w:-58, hA:78, hB:-14,
  bx:-46, by:0, br:0, fx:44, fy:0, fr:0};
const pose = p => ({...GUARD, ...p});
const POSES = {
  guard:GUARD,
  // zamachy i trafienia
  thrustBack:pose({x:-12, crouch:20, lean:-6, sA:160, sB:28, w:-6, hA:70}),
  thrust:pose({x:52, crouch:30, lean:20, sA:6, sB:-10, w:-14, hA:115, hB:40, fx:88, bx:-66, br:14}),
  slashBack:pose({x:-14, crouch:12, lean:-12, sA:-128, sB:-78, w:-140, hA:60, hB:-10}),
  slash:pose({x:46, crouch:30, lean:22, sA:14, sB:10, w:22, hA:120, hB:70, fx:86, bx:-60, br:12}),
  heavyBack:pose({x:-26, crouch:32, lean:-20, head:6, sA:-150, sB:-118, w:-205, hA:30, hB:-20, bx:-62}),
  heavy:pose({x:66, crouch:40, lean:30, head:-14, sA:20, sB:14, w:30, hA:135, hB:120, fx:100, bx:-74, br:20}),
  bashBack:pose({x:-10, crouch:26, lean:-4, hA:115, hB:-30, sA:140}),
  bash:pose({x:58, crouch:28, lean:20, hA:18, hB:-6, sA:150, sB:80, w:-30, fx:86, bx:-64, br:14}),
  block:pose({crouch:34, lean:-2, head:8, hA:42, hB:-58, sA:140, sB:60, w:-40, fx:52, bx:-56}),
  hurt:pose({x:-24, crouch:24, lean:-22, head:-20, sA:150, sB:95, w:20, hA:110, hB:60, fx:52}),
  dodge:pose({x:-34, crouch:36, lean:-24, head:10, sA:150, sB:80, w:-40, hA:60, hB:-10, bx:-58}),
  rest:pose({crouch:38, lean:26, head:16, sA:62, sB:86, w:88, hA:98, hB:104, fx:46, bx:-52}),
  taunt:pose({crouch:8, lean:-5, head:-8, sA:-20, sB:-34, w:-8, hA:125, hB:150}),
  taunt2:pose({crouch:14, lean:5, head:4, sA:-4, sB:-12, w:14, hA:125, hB:150}),
  cheer:pose({crouch:4, lean:-4, head:-12, sA:-112, sB:-80, w:-82, hA:-52, hB:-82}),
  cheer2:pose({y:-12, crouch:0, lean:2, head:-8, sA:-100, sB:-96, w:-98, hA:-66, hB:-94}),
  cast:pose({crouch:24, lean:-12, head:-6, sA:-128, sB:-60, w:-88, hA:70, hB:-20}),
  castOut:pose({x:16, crouch:26, lean:14, sA:4, sB:-4, w:-14, hA:110, hB:60, fx:66}),
  drink:pose({crouch:6, lean:-10, head:-22, sA:112, sB:70, w:60, hA:34, hB:-128}),
  runA:pose({crouch:24, lean:18, sA:155, sB:80, w:-30, hA:50, hB:-20, fx:58, fy:-16, fr:-14, bx:-62, by:-8, br:34}),
  runB:pose({crouch:14, lean:18, sA:130, sB:50, w:-40, hA:80, hB:-10, fx:-14, fy:0, bx:16, by:-24, br:20}),
  backA:pose({crouch:22, lean:-8, fx:16, fy:-9, bx:-64, by:0}),
  jump:pose({y:-92, crouch:4, lean:12, sA:-120, sB:-62, w:-110, hA:30, hB:-30, fx:50, fy:-26, fr:-18, bx:-34, by:-40, br:36}),
  knees:pose({x:-14, crouch:96, lean:14, head:26, sA:105, sB:92, w:70, hA:100, hB:95, fx:34, bx:-88, br:62, by:-6}),
  down:pose({x:-40, y:-30, crouch:6, lean:-3, head:-4, rot:-88, sA:104, sB:96, w:91, hA:62, hB:88, fx:34, bx:-14, fr:16, br:-8})
};

const WEAPON_ART = (() => {
  const ink='#1e1110';
  const p=(d,c,w=3.4)=>`<path d="${d}" fill="${c}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`;
  return {
    sword:p('M-13 -4H13V4H-13Z','#8b3022')+`<circle cx="-16" r="6" fill="#ffb331" stroke="${ink}" stroke-width="3"/>`
      +p('M18 -9L106 -8L128 0L106 8L18 9Z','#fffdeb')+p('M20 1H121L106 6H20Z','#99bcc1',0)+p('M12 -21Q20 -23 21 -15V15Q20 23 12 21Z','#ffc042'),
    spear:p('M-88 -4H132V4H-88Z','#9a5a2c')+p('M-88 1H132V4H-88Z','#6d3719',0)
      +p('M128 -7H140V7H128Z','#ffc042')+p('M138 -9Q152 -18 186 0Q152 18 138 9Z','#fffdeb')+p('M140 2H180Q154 13 140 7Z','#99bcc1',0)
      +p('M112 -5H124V5H112Z','#b53532',2.6),
    axe:p('M-22 -5H104V5H-22Z','#8a4d27')+p('M76 -6Q70 -36 58 -44Q92 -56 118 -34Q106 -20 104 -6Z','#fffdeb')
      +p('M64 -43Q92 -51 112 -33Q92 -42 64 -43Z','#99bcc1',0)+p('M76 5Q74 16 68 22H110Q104 16 104 5Z','#99bcc1')+p('M74 -9H106V9H74Z','#ffc042')
  };
})();

function createFighter(hero, {weapon='sword', armored=true}={}) {
  const NS='http://www.w3.org/2000/svg', look=lookOf(hero);
  const {dims}=proportions(hero.points), [height,leg,chest,waist,,arm,thigh]=dims;
  const parts=drawBody(look,dims,true,true), {t,pit}=parts;
  const {skin,shade,fabric,fold}=look, ink='#1e1110', W=4.4;
  const leather='#572820', gold='#ffc34e', bronze='#d97c2e', copper='#973e1d';
  const shoulderY=10+arm*.8, reach=t+30-shoulderY, upper=reach*.48, fore=reach*.47;
  const sX=-(chest-arm*.3), hX=chest-arm*.45;
  const thighLen=leg*.47, shinLen=leg*.47, ankleH=13, hip=waist*.5;
  const path=(d,c,w=0)=>`<path d="${d}" fill="${c}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`;

  // Każdy odcinek ma staw w (0,0) i biegnie w dół. Kontur całej kończyny leży pod wypełnieniem.
  const a=arm, h=thigh, foot=h*.48, k=h*.6, palm=13+a*.17;
  const armUp=`M${-a} 0Q${-a} ${-a} 0 ${-a}Q${a} ${-a} ${a} 0Q${a*1.02} ${upper*.6} ${a*.66} ${upper}Q0 ${upper+a*.9} ${-a*.66} ${upper}Q${-a*1.02} ${upper*.6} ${-a} 0Z`;
  const armLow=`M${-a*.66} 0Q0 ${-a*.9} ${a*.66} 0Q${a*1.16} ${fore*.34} ${a*.62} ${fore}H${-a*.62}Q${-a*1.05} ${fore*.34} ${-a*.66} 0Z`;
  const legUp=`M${-h} 0Q${-h} ${-h} 0 ${-h}Q${h} ${-h} ${h} 0Q${h*1.08} ${thighLen*.5} ${k} ${thighLen}Q0 ${thighLen+k*1.2} ${-k} ${thighLen}Q${-h*.95} ${thighLen*.5} ${-h} 0Z`;
  const legLow=`M${-k} 0Q0 ${-k*1.2} ${k} 0Q${k+1} ${shinLen*.4} ${foot} ${shinLen}Q0 ${shinLen+6} ${-foot} ${shinLen}Q${-h*1.18} ${shinLen*.38} ${-k} 0Z`;
  const footShape=`M${-foot} -6H${foot}Q${foot+3} 3 ${foot+20} 4Q${foot+28} 6 ${foot+25} ${ankleH}H${-foot-5}Q${-foot-9} 4 ${-foot} -6Z`;
  const fistShape=`M${-palm} ${-palm*.5}Q${-palm*.8} ${-palm} 0 ${-palm*.95}Q${palm} ${-palm} ${palm} 0Q${palm} ${palm} 0 ${palm}Q${-palm*1.1} ${palm*.9} ${-palm} ${-palm*.5}Z`;
  const outline=d=>`<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${W*2}"/>`;
  const bracer=path(`M${-a*.72-2} ${fore*.62}H${a*.72+2}L${a*.62+3} ${fore}H${-a*.62-3}Z`,leather,3.4)
    +path(`M${-a*.7} ${fore*.74}H${a*.7}V${fore*.86}H${-a*.7}Z`,gold,2);
  const greave=path(`M${-k-4} 6L0 -11L${k+4} 6Q${k+6} ${shinLen*.4} ${foot+4} ${shinLen-10}L0 ${shinLen-5}L${-foot-4} ${shinLen-10}Q${-h*1.24} ${shinLen*.4} ${-k-4} 6Z`,bronze,3.8)
    +path(`M${-k} 14L-2 21V${shinLen-9}L${-foot-1} ${shinLen-13}Q${-h*1.1} ${shinLen*.4} ${-k} 14Z`,copper)
    +path(`M${-k-4} 6L0 -11L${k+4} 6L${k+3} 14L0 21L${-k-3} 14Z`,gold,3.4)+path('M0 -4l6 9 -6 8 -6 -8Z',copper);
  const sandal=path(`M${-foot-7} ${ankleH-5}H${foot+27}Q${foot+28} ${ankleH+2} ${foot+22} ${ankleH+2}H${-foot-4}Q${-foot-9} ${ankleH+2} ${-foot-7} ${ankleH-5}Z`,leather,2.8)
    +`<path d="M${-foot} -3H${foot}M${foot-2} -2L${foot+11} ${ankleH-5}" stroke="${leather}" stroke-width="5" fill="none"/>`;
  const limb=(id,segments)=>['o','f'].map(layer=>segments.map(([part,shape,extra=''])=>
      `<g data-j="${id}${part}">${layer==='o' ? outline(shape) : path(shape,skin)+extra}</g>`).join('')).join('');
  const armLimb=id=>limb(id,[
    ['A',armUp,path(`M${-a+1} 4Q${-a*.95} ${upper*.6} ${-a*.6} ${upper-2}Q${-a*.2} ${upper*.5} ${-a+1} 4Z`,shade)],
    ['B',armLow,path(`M${-a*.62} 4Q${-a*.96} ${fore*.34} ${-a*.58} ${fore*.7}Q${-a*.2} ${fore*.3} ${-a*.62} 4Z`,shade)+bracer]]);
  const legLimb=id=>limb(id,[
    ['A',legUp,path(`M${-h+2} 8Q${-h*.86} ${thighLen*.5} ${-k+1} ${thighLen-4}Q${-h*.2} ${thighLen*.5} ${-h+2} 8Z`,shade)],
    ['B',legLow,path(`M${-k+1} 12Q${-h*1.05} ${shinLen*.4} ${-foot+2} ${shinLen-8}Q${-h*.4} ${shinLen*.5} ${-k+1} 12Z`,shade)+`<g class="kit">${greave}</g>`],
    ['F',footShape,sandal]]);
  const fist=id=>`<g data-j="${id}H">${path(fistShape,skin,W)}<path d="M${palm*.1} ${-palm*.35}H${palm*.85}M${palm*.05} ${palm*.15}H${palm*.9}" stroke="${ink}" stroke-width="2.4" fill="none"/></g>`;
  const shield=weapon==='spear' ? '' : `<g data-j="S"><ellipse rx="37" ry="47" fill="${gold}" stroke="${ink}" stroke-width="4.4"/>
      <ellipse rx="29" ry="38" fill="${fabric}" stroke="${ink}" stroke-width="2.6"/><path d="M-29 4A29 38 0 0 0 29 4A33 38 0 0 1 -29 4Z" fill="${fold}"/>
      <path d="M0 -36V36M-28 0H28" stroke="${gold}" stroke-width="5"/><circle r="12" fill="${bronze}" stroke="${ink}" stroke-width="3.4"/>
      <path d="M-6 -3Q-3 -8 3 -7" stroke="#fff0a4" stroke-width="3" fill="none"/></g>`;

  const el=document.createElementNS(NS,'g');
  el.setAttribute('class','fighter');
  el.innerHTML=`<ellipse class="shade" cx="0" cy="5" rx="${66+thigh}" ry="11" fill="#6a3017" opacity=".32"/>
   <g data-j="body" stroke-linecap="round" stroke-linejoin="round">
    <g data-j="torsoBack">${armLimb('h')}</g>
    ${legLimb('q')}${legLimb('p')}
    <g data-j="torso"><g transform="scale(.9 1)">${parts.trunk}<g class="kit">${parts.cuirass+parts.shoulder.strap}</g></g>
      <g data-j="head">${drawFace(look)}</g></g>
    <g data-j="cloth">${parts.cloth}</g>
    <g data-j="torsoFront">${fist('h')}${shield}<g data-j="weapon"><g transform="scale(${weapon==='spear'?1.05:1.25})">${WEAPON_ART[weapon]}</g></g>${armLimb('s')}${fist('s')}
      <g data-j="pad" class="kit"><g transform="scale(.9 1)">${parts.shoulder.pad}</g></g></g>
   </g>`;
  const joints={};
  el.querySelectorAll('[data-j]').forEach(n=>(joints[n.dataset.j]??=[]).push(n));
  const set=(id,...ops)=>{ for(const n of joints[id]??[])n.setAttribute('transform',ops.join(' ')); };
  const T=(x,y)=>`translate(${x.toFixed(2)} ${y.toFixed(2)})`, R=n=>`rotate(${n.toFixed(2)})`;
  const rad=Math.PI/180;
  const along=(x,y,angle,len)=>[x+Math.cos(angle*rad)*len, y+Math.sin(angle*rad)*len];

  // Stopa zostaje na ziemi, a kolano wynika z długości uda i podudzia.
  function placeLeg(id,x0,y0,x,y,turn) {
    let dx=x-x0, dy=y-ankleH-y0, d=Math.hypot(dx,dy);
    const max=(thighLen+shinLen)*.999;
    if(d>max){ dx*=max/d; dy*=max/d; d=max; }
    const base=Math.atan2(dy,dx), bend=Math.acos(Math.min(1,Math.max(-1,(thighLen**2+d*d-shinLen**2)/(2*thighLen*d))));
    const hipAngle=(base-bend)/rad, [kx,ky]=along(x0,y0,hipAngle,thighLen);
    const ax=x0+dx, ay=y0+dy;
    set(id+'A',T(x0,y0),R(hipAngle-90));
    set(id+'B',T(kx,ky),R(Math.atan2(ay-ky,ax-kx)/rad-90));
    set(id+'F',T(ax,ay),R(turn));
  }
  const tip={x:0,y:0};
  function apply(p, time=0, calm=1) {
    const breath=Math.sin(time/480)*calm;
    // Masywny gladiator stoi trochę szerzej, żeby uda się nie zlewały.
    const wide=(thigh-17)*.9;
    const hipY=-(leg*.94+4)+p.crouch-breath*1.2;
    set('body',T(p.x,p.y),R(p.rot));
    el.firstElementChild.setAttribute('transform',`translate(${p.x.toFixed(1)} 0) scale(${Math.max(.6,1+p.y/300).toFixed(3)} 1)`);
    placeLeg('q',hip*.75,hipY+14,p.fx+wide,p.fy,p.fr);
    placeLeg('p',-hip*.75,hipY+14,p.bx-wide,p.by,p.br);
    const torso=[T(0,hipY),R(p.lean+breath*.8),T(0,-t)];
    set('torso',...torso); set('torsoBack',...torso); set('torsoFront',...torso);
    set('cloth',T(0,hipY),R(p.lean*.35));
    set('head',T(2,-38),R(p.head-p.lean*.4));
    const sa=p.sA+breath*1.5, sb=p.sB-breath*1.5, y=shoulderY;
    const [ex,ey]=along(sX,y,sa,upper), [wx,wy]=along(ex,ey,sb,fore+palm*.6);
    set('sA',T(sX,y),R(sa-90)); set('sB',T(ex,ey),R(sb-90)); set('sH',T(wx,wy),R(p.w));
    set('weapon',T(wx,wy),R(p.w+breath));
    set('pad',T(sX,y),R(Math.max(-26,Math.min(34,(((sa-90+540)%360)-180)*.3))),T(-sX,-y));
    const [ux,uy]=along(hX,y,p.hA,upper), [vx,vy]=along(ux,uy,p.hB+breath*2,fore+palm*.6);
    set('hA',T(hX,y),R(p.hA-90)); set('hB',T(ux,uy),R(p.hB+breath*2-90)); set('hH',T(vx,vy),R(p.hB));
    set('S',T(vx+4,vy),R((p.hB+14)*.4));
    tip.x=p.x+vx; tip.y=hipY-t+vy;
  }
  const kit=on=>el.classList.toggle('bare',!on);
  kit(armored);
  apply(GUARD);
  return {el, apply, kit, height, tip};
}
const mixPose=(a,b,n)=>{ const out={}; for(const key in GUARD)out[key]=a[key]+(b[key]-a[key])*n; return out; };
