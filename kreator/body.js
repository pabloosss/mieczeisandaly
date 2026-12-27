/* Punkty zmieniają wymiary, a nie skalę całego obrazka.
   Kolejność na sześciokącie od góry, zgodnie z ruchem wskazówek zegara. */
const BUDGET = 12;
const figures = [
  // nazwa, punkty, wzrost, noga, pół klatki, pół pasa, brzuch, ramię, noga (grubość), szyja
  ['Kulturysta',    [12,0,0], [437,209,63,32, 1,21,24,22]],
  ['Atleta',        [6,6,0],  [424,214,55,26, 0,17,22,17]],
  ['Akrobata',      [0,12,0], [408,222,42,23, 0,12,17,14]],
  ['Zapaśnik',      [0,6,6],  [397,193,51,43,12,16,24,18]],
  ['Osiłek',        [0,0,12], [385,162,63,63,23,19,25,22]],
  ['Siłacz',        [6,0,6],  [428,191,74,56, 9,24,28,25]],
  ['Wszechstronny', [4,4,4],  [407,198,51,32, 3,16,21,17]],
  ['Nowicjusz',     [0,0,0],  [370,185,42,26, 0,12,17,14]]
];
function proportions(points) {
  // Grupujemy wspólne punkty trzech cech, potem dwóch, na końcu pojedynczej.
  const [s,a,v] = points, m = Math.min(s,a,v), left = BUDGET-s-a-v;
  const sa = Math.min(s,a)-m, av = Math.min(a,v)-m, vs = Math.min(v,s)-m;
  const weights = [s-m-sa-vs, sa*2, a-m-sa-av, av*2, v-m-vs-av, vs*2, 3*m, left];
  const dims = figures[0][2].map((_,j)=> weights.reduce((sum,w,i)=>sum+w*figures[i][2][j],0)/BUDGET);
  const preset = weights.indexOf(BUDGET);
  const arch = weights.slice(0,7);
  const max = Math.max(...arch);
  const label = max === 0 ? figures[7][0] : arch.filter(w=>w===max).length>1 ? 'Mieszana' : figures[arch.indexOf(max)][0];
  return {dims, weights, left, preset, label};
}

function drawBody(look, dims) {
  const [height,leg,chest,waist,belly,arm,thigh,neck]=dims;
  const {skin,shade}=look;
  const foot=490, head=foot-height+40, belt=foot-leg, chin=head+38;
  const t=belt-chin, h=thigh, elbow=chest+1.62*arm+3+belly*.48, fist=elbow+8;
  const knuckles=t+38, mid=t*.64, pit=t*.43;
  const knee=leg*.56, spread=31+thigh*.97+(waist-26)*.46, ankle=spread-4;
  const kneeWidth=h*.55, footWidth=h*.48, hipX=waist*.72;
  const pec=chest*.97, abs=(height-371)/29-belly*.094, abOpacity=Math.max(0,Math.min(1,abs-.16));
  const path=(d,c=skin,stroke='#1e1110',w=4.4)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,w=3.3,c='#1e1110')=>path(d,'none',c,w);
  const tint=d=>path(d,shade,'none');
  const twin=node=>node+'<g transform="scale(-1 1)">'+node+'</g>';
  const legShape=path(`M${hipX-h} 20
    Q${hipX+h} 6 ${spread+h*.72} ${.31*leg}
    Q${spread+h} ${.44*leg} ${spread+kneeWidth} ${knee-5}
    Q${spread+kneeWidth+3} ${knee} ${spread+kneeWidth} ${knee+6}
    C${spread+h*1.23} ${knee+26} ${ankle+footWidth} ${leg-44} ${ankle+footWidth} ${leg-19}
    C${ankle+footWidth+1} ${leg-11} ${ankle+footWidth+25} ${leg-10} ${ankle+footWidth+25} ${leg-4}
    Q${ankle+footWidth+25} ${leg+1} ${ankle+footWidth+13} ${leg}
    L${ankle-footWidth} ${leg}
    Q${ankle-footWidth-8} ${leg} ${ankle-footWidth-5} ${leg-10}
    C${ankle-footWidth} ${leg-33} ${spread-h*1.62} ${knee+30} ${spread-kneeWidth-2} ${knee+6}
    Q${spread-kneeWidth-5} ${knee} ${spread-kneeWidth-3} ${knee-6}
    Q${hipX-h*.56} ${.42*leg} ${hipX-h} 20Z`)
    +tint(`M${spread-kneeWidth} ${knee+8} Q${spread-h*.61} ${leg-57} ${ankle-footWidth+3} ${leg-31}
       Q${spread-h-5} ${leg-55} ${spread-kneeWidth} ${knee+8}`);
  const palm=14+arm*.16;
  const edge=chest+arm*1.39;
  const side=`M-1 -19H${neck}L${neck+1} 1 Q${neck+8} 6 ${chest*.82} 12
     C${chest+10} 8 ${edge+6} 29 ${edge} ${pit*.84}
     Q${elbow+arm*1.14} ${pit+1} ${elbow+arm*.59} ${mid}
     C${elbow+arm*1.46} ${mid+arm+3} ${fist+arm*.67} ${knuckles-34} ${fist+palm*.8} ${knuckles-17}
     Q${fist+palm*1.16} ${knuckles+1} ${fist+7} ${knuckles+8}
     Q${fist-6} ${knuckles+11} ${fist-9} ${knuckles+4}
     Q${fist-palm-6} ${knuckles+4} ${fist-palm} ${knuckles-7}
     Q${fist-palm} ${knuckles-15} ${fist-arm*.73} ${knuckles-17}
     C${fist-arm*.61} ${knuckles-25} ${elbow-arm*1.55} ${mid+arm+5} ${elbow-arm*.68} ${mid}
     Q${chest-3} ${mid-10} ${chest-2} ${pit}
     C${chest*.92+belly*.45} ${pit+15} ${waist+belly} ${t-27} ${waist} ${t+5} L-1 ${t+5}`;
  const halfArm=path(side)+tint(`M${chest+1} ${pit-4} Q${chest+10} ${mid-13} ${elbow-arm*.35} ${mid}
     Q${elbow-arm-1} ${mid+14} ${fist-8} ${knuckles-18}
     Q${elbow-arm*1.19} ${mid+19} ${elbow-arm*.48} ${mid-1}
     Q${chest} ${mid-11} ${chest+1} ${pit-4}`)
     +line(`M${fist-9} ${knuckles+4}q5 -1 4 -8`,2.9)
     +tint(`M1 ${pit+3} Q${.46*chest} ${pit+21} ${chest-4} ${pit-4} Q${.67*chest} ${pit+29} 1 ${pit+3}`)
     +line(`M0 ${pit-5} C4 ${pit+14} ${pec+5} ${pit+18} ${pec-3} ${pit-9}`,3.5);
  const midriff=`<g opacity="${abOpacity}">${twin(path(`M5 ${t*.66} Q11 ${t*.65} 15 ${t*.68} Q10 ${t*.73} 5 ${t*.66} M7 ${t*.76} Q16 ${t*.73} 7 ${t*.86}Z`,'#331912','none'))}</g>
    <g opacity="${1-abOpacity}"><circle cx="0" cy="${t*.84}" r="2.8" fill="${shade}" stroke="#1e1110" stroke-width="2.4"/></g>
    <g opacity="${Math.min(1,Math.max(0,(belly-9)/12))}">${line(`M-27 ${t*.73} Q0 ${t*.68} 27 ${t*.73}`,3.4)}</g>`;
  const base=waist+17,panel=waist*.51;
  const cloth=path(`M-${waist} 0H${waist} L${base} 38 Q0 54 -${base} 38Z`,'#982429')
    +path(`M-${panel*.84} 4 H${panel*.84} L${panel+6} 48L1 55L-${panel+6} 48Z`,'#b53532')
    +path(`M-${waist+2} -4Q0 1 ${waist+2} -4L${waist+3} 6 Q0 13 -${waist+3} 6Z`,'#62201d');
  return `<g stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="0" cy="${foot+2}" rx="${spread+51}" ry="9" fill="#6a3017" opacity=".34"/>
    <g transform="translate(0 ${belt})">${twin(legShape)}</g>
    <g class="breath" style="transform-origin:0px ${belt}px"><g transform="translate(0 ${chin})">${twin(halfArm)}${midriff}</g>
    <g transform="translate(0 ${head})">${drawFace(look)}</g></g>
    <g transform="translate(0 ${belt})">${cloth}</g></g>`;
}
