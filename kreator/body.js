/* Punkty zmieniają wymiary, a nie skalę całego obrazka.
   Kolejność na sześciokącie od góry, zgodnie z ruchem wskazówek zegara. */
const BUDGET = 12;
const figures = [
  // nazwa, wzrost, noga, pół klatki, pół pasa, brzuch, ramię, noga (grubość), szyja
  ['Kulturysta',    [437,209,63,32, 1,21,24,22]],
  ['Atleta',        [424,214,55,26, 0,17,22,17]],
  ['Akrobata',      [408,222,42,23, 0,12,17,14]],
  ['Zapaśnik',      [397,193,51,43,12,16,24,18]],
  ['Osiłek',        [385,162,63,63,23,19,25,22]],
  ['Siłacz',        [428,191,74,56, 9,24,28,25]],
  ['Wszechstronny', [407,198,51,32, 3,16,21,17]],
  ['Nowicjusz',     [370,185,42,26, 0,12,17,14]]
];
function proportions(points) {
  // Grupujemy wspólne punkty trzech cech, potem dwóch, na końcu pojedynczej.
  const [s,a,v] = points, m = Math.min(s,a,v), left = BUDGET-s-a-v;
  const sa = Math.min(s,a)-m, av = Math.min(a,v)-m, vs = Math.min(v,s)-m;
  const weights = [s-m-sa-vs, sa*2, a-m-sa-av, av*2, v-m-vs-av, vs*2, 3*m, left];
  const dims = figures[0][1].map((_,j)=> weights.reduce((sum,w,i)=>sum+w*figures[i][1][j],0)/BUDGET);
  const arch = weights.slice(0,7);
  const max = Math.max(...arch);
  const label = max === 0 ? figures[7][0] : arch.filter(w=>w===max).length>1 ? 'Mieszana' : figures[arch.indexOf(max)][0];
  return {dims, weights, left, label};
}

// rig=true zwraca osobne części dla zawodnika ze stawami (fighter.js).
function drawBody(look, dims, armored=false, rig=false) {
  const [height,leg,chest,waist,belly,arm,thigh,neck]=dims;
  const {skin,shade,fabric,fold,beltColor}=look;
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
  const gold='#ffc34e', gleam='#fff0a4', bronze='#d97c2e', copper='#973e1d', leather='#572820';
  const stud=(x,y,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${gold}" stroke="#301612" stroke-width="2.3"/>`;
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
    +tint(`M${hipX-h+8} 34L${hipX+h*.83} 33Q${hipX+h*.33} ${leg*.34} ${spread-kneeWidth+1} ${knee-8}
       Q${hipX-h*.27} ${leg*.4} ${hipX-h+8} 34Z
       M${spread-kneeWidth-1} ${knee+8} Q${spread-h*.42} ${knee+23} ${ankle-footWidth+3} ${leg-31}
       Q${spread-h*1.14} ${knee+20} ${spread-kneeWidth-1} ${knee+8}`);
  const palm=14+arm*.16;
  const edge=chest+arm*1.39;
  const side=`M-1 -19H${neck}L${neck+1} 1 Q${neck+8} 6 ${chest*.82} 12
     C${chest+10} 8 ${edge+6} 29 ${edge} ${pit*.84}
     Q${elbow+arm*1.14} ${pit+1} ${elbow+arm*.59} ${mid}
     C${elbow+arm*1.46} ${mid+arm+3} ${fist+arm*.67} ${knuckles-34} ${fist+palm*.8} ${knuckles-17}
     Q${fist+palm*1.16} ${knuckles+3} ${fist+10} ${knuckles+7}
     Q${fist+6} ${knuckles+10} ${fist+3} ${knuckles+8}
     Q${fist-4} ${knuckles+11} ${fist-9} ${knuckles+4}
     Q${fist-palm-6} ${knuckles+4} ${fist-palm} ${knuckles-7}
     Q${fist-palm} ${knuckles-15} ${fist-arm*.73} ${knuckles-17}
     C${fist-arm*.61} ${knuckles-25} ${elbow-arm*1.55} ${mid+arm+5} ${elbow-arm*.68} ${mid}
     Q${chest-3} ${mid-10} ${chest-2} ${pit}
     C${chest*.92+belly*.45} ${pit+15} ${waist+belly} ${t-27} ${waist} ${t+5} L-1 ${t+5}`;
  const halfArm=path(side)+tint(`M${chest+1} ${pit-4} Q${chest+10} ${mid-13} ${elbow-arm*.35} ${mid}
     Q${elbow-arm-1} ${mid+14} ${fist-8} ${knuckles-18}
     Q${elbow-arm*1.19} ${mid+19} ${elbow-arm*.48} ${mid-1}
     Q${chest} ${mid-11} ${chest+1} ${pit-4}`)
     +tint(`M${fist-palm+2} ${knuckles-6}q7 8 11 0 q5 7 17 4 q-4 14 -17 4 q-13 3 -11 -8Z`)
     +line(`M${fist-9} ${knuckles+4}q7 -2 4 -10l-4 -1 M${fist+3} ${knuckles+7}l2 -6`,2.7)
     +tint(`M${chest*.92-3} ${pit+1} Q${waist+belly-9} ${t*.78} ${waist-4} ${t}
        L${waist-1} ${t} Q${waist+belly+1} ${t*.76} ${chest-4} ${pit+1}Z`)
     +tint(`M1 ${pit+3} Q${.46*chest} ${pit+21} ${chest-4} ${pit-4} Q${.67*chest} ${pit+29} 1 ${pit+3}`)
     +line(`M0 ${pit-5} C4 ${pit+14} ${pec+5} ${pit+18} ${pec-3} ${pit-9}`,3.5);
  const midriff=`<g opacity="${abOpacity}">${twin(tint(`M2 ${t*.56}Q6 ${t*.68} 22 ${t*.63}Q15 ${t*.71} 2 ${t*.68}Z
       M2 ${t*.68}Q6 ${t*.79} 18 ${t*.75}Q14 ${t*.82} 2 ${t*.8}Z`)
       +line(`M4 ${t*.66}q6 1 11 -1M4 ${t*.78}q5 1 8 0`,2.4))}</g>
    <g opacity="${1-abOpacity}"><circle cx="0" cy="${t*.84}" r="2.8" fill="${shade}" stroke="#1e1110" stroke-width="2.4"/></g>
    <g opacity="${Math.min(1,Math.max(0,(belly-9)/12))}">${line(`M-27 ${t*.73} Q0 ${t*.68} 27 ${t*.73}`,3.4)}</g>`;
  const base=waist+17,panel=waist*.51;
  const cloth=path(`M-${waist} 0H${waist} L${base} 38 Q0 54 -${base} 38Z`,fold)
    +path(`M-${panel*.84} 4 H${panel*.84} L${panel+6} 48L1 55L-${panel+6} 48Z`,fabric)
    +twin(path(`M${panel*.84} 8L${panel+4} 47L0 53L${panel*.62} 43Z`,fold,'none'))
    +path(`M-${waist+2} -5Q0 0 ${waist+2} -5L${waist+3} 7 Q0 14 -${waist+3} 7Z`,beltColor)
    +path('M-10 -4H10L12 8L0 15L-12 8Z',gold,'#1e1110',3.3)
    +path('M-6 0H6L0 9Z',copper,'none');
  // Wszystkie części korzystają z tych samych wymiarów co rysunek skóry.
  // Pas zostaje w biodrach. Płyta, skórzane paski i naramiennik oddychają razem z torsem.
  function cuirass(){
    const a=chest+2, b=waist+3, high=pit+2, collar=neck+5, rim=t*.69;
    const back=path(`M-1 26L${a} 20L${a} ${high} C${chest*.92+belly*.45+5} ${pit+15} ${waist+belly+4} ${t-27} ${b} ${t+3}H-1`,leather);
    const bands=path(`M-1 ${pit}H${a} Q${waist+belly+2} ${t*.8} ${b} ${t-16}
        Q${waist*.67} ${t-11} -1 ${t-8}`,copper,'#301612',3.3)
      +path(`M-1 ${pit}H${a} L${(a+b+belly)/2} ${rim+4}
        Q${waist*.7} ${rim+10} -1 ${rim+12}`,bronze,'#301612',3.3);
    const plate=path(`M-4 18Q${neck*.7} 16 ${collar} 0L${a-4} 9Q${a-11} 31 ${a+1} ${high}
        L${a-2} ${high+10} Q${a*.78} ${high+17} 0 ${rim+1}`,bronze)
      +path(`M${a-10} 16Q${a-11} 35 ${a-2} ${high}L${a-5} ${high+8}
        L0 ${rim-1}Q${a*.72} ${high} ${a-10} 16Z`,copper,'none')
      +line(`M-2 24Q${neck} 21 ${collar+2} 7`,4,gold);
    // Skrzydła dopasowują rozpiętość do klatki, oprawa kamienia ma stały rozmiar.
    const tip=a-12, gemY=pit*.85+5;
    const wing=path(`M6 ${gemY-6} Q${tip*.7} ${gemY-11} ${tip} ${gemY-19}
        Q${tip} ${gemY-9} ${tip-9} ${gemY-4}L${tip-1} ${gemY-6}
        Q${tip-3} ${gemY+4} 6 ${gemY+9}Z`,gold,'#301612',2.7)
      +line(`M11 ${gemY-4}L${tip-4} ${gemY-14}`,2.5,gleam);
    const gem=path(`M0 ${gemY-17}l13 14 -13 21 -13 -21Z`,gold,'#301612',3)
      +path(`M0 ${gemY-10}l7 8 -7 12 -7 -12Z`,fabric,'#39180e',2.2);
    return twin(back)+twin(bands)+twin(plate)+twin(wing)+gem;
  }

  function shoulder(){
    const inside=chest-9, outside=edge+14, crest=chest+arm*.45, hem=pit*.8;
    const strap=path(`M${chest-14} 8L${chest-2} 8Q${chest-6} 29 ${chest+5} ${pit-2}
        L${chest-3} ${pit+4}Q${chest-19} ${pit*.6} ${chest-14} 8Z`,leather,'#301612',3)
      +stud(chest-8,20);
    const pad=path(`M${inside+3} 18 Q${outside} 8 ${outside+1} ${hem+6}
        L${outside-4} ${hem+13}Q${crest} ${hem+9} ${inside+4} ${hem+15}Z`,leather)
      +path(`M${inside-1} 9Q${crest} -10 ${outside-9} 13Q${outside} 22 ${outside+1} ${hem}
        L${outside-3} ${hem+6}Q${crest} ${hem} ${inside+5} ${hem+7}
        L${inside-2} ${hem+1}Z`,gold)
      +path(`M${inside+2} 13Q${crest} -4 ${outside-11} 17L${outside-5} ${hem-4}
        Q${crest} ${hem-9} ${inside+3} ${hem-3}Z`,bronze,'none')
      +path(`M${inside+2} 15Q${crest} -1 ${outside-12} 17L${outside-5} ${hem-4}
        L${outside-14} ${hem-6}Q${crest+9} 10 ${inside+2} 15Z`,copper,'none')
      +line(`M${crest-6} 6q12 -1 19 9`,3.3,gleam)
      +stud(inside+11,hem-8,3.8);
    const flipped='<g transform="scale(-1 1)">'+pad+'</g>';
    return rig ? {strap, pad:flipped} : strap+flipped;
  }

  function greave(){
    const inner=spread-kneeWidth-6, outer=spread+kneeWidth+6;
    const left=ankle-footWidth-4, right=ankle+footWidth+4, hem=leg-20;
    const boot=path(`M${left} ${hem-8}H${right}V${hem+4}Q${ankle} ${hem+11} ${left-1} ${hem+4}Z`,leather,'#1e1110',3.3)
      +path(`M${left-3} ${leg-5}H${right+20}Q${right+22} ${leg+2} ${right+15} ${leg+2}
        H${left}Q${left-5} ${leg+2} ${left-3} ${leg-5}Z`,leather,'#1e1110',3)
      +line(`M${right-6} ${hem+5}L${right+5} ${leg-5}M${right-6} ${hem+5}L${left+6} ${leg-5}`,5,leather);
    const plate=path(`M${inner} ${knee+3}L${spread} ${knee-10}L${outer} ${knee+3}
        Q${outer+5} ${knee+16} ${right} ${hem}L${ankle} ${hem+5}L${left} ${hem}
        Q${inner-h*.71} ${knee+22} ${inner} ${knee+3}Z`,bronze)
      +path(`M${inner+3} ${knee+10}L${spread-2} ${knee+19}L${ankle} ${hem+1}
        L${left+2} ${hem-2} Q${inner-h*.44} ${knee+18} ${inner+3} ${knee+10}Z`,copper,'none')
      +line(`M${spread} ${knee+11}L${ankle} ${hem-3}`,4.5,gold)
      +path(`M${inner} ${knee+3}L${spread} ${knee-10}L${outer} ${knee+3}
        L${outer-1} ${knee+12}L${spread} ${knee+19}L${inner+1} ${knee+12}Z`,gold,'#1e1110',3.5)
      +path(`M${spread} ${knee-4}l7 9 -7 8 -7 -8Z`,copper,'none');
    return boot+plate;
  }
  if(rig){
    const trunk=path(`M-1 -19H${neck}L${neck+1} 1Q${neck+8} 6 ${chest*.82} 11
       Q${chest+5} 14 ${chest+2} ${pit*.7}L${chest-2} ${pit}
       C${chest*.92+belly*.45} ${pit+15} ${waist+belly} ${t-27} ${waist} ${t+8}L-1 ${t+8}`)
      +tint(`M${chest*.92-3} ${pit+1}Q${waist+belly-9} ${t*.78} ${waist-4} ${t}L${waist-1} ${t}Q${waist+belly+1} ${t*.76} ${chest-4} ${pit+1}Z
        M1 ${pit+3}Q${.46*chest} ${pit+21} ${chest-4} ${pit-4}Q${.67*chest} ${pit+29} 1 ${pit+3}`)
      +line(`M0 ${pit-5}C4 ${pit+14} ${pec+5} ${pit+18} ${pec-3} ${pit-9}`,3.5);
    return {trunk:twin(trunk)+midriff, cuirass:cuirass(), shoulder:shoulder(), cloth, t, pit, edge};
  }
  return `<g stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="0" cy="${foot+2}" rx="${spread+51}" ry="9" fill="#6a3017" opacity=".34"/>
    <g transform="translate(0 ${belt})">${twin(legShape+(armored?greave():''))}</g>
    <g class="breath" style="transform-origin:0px ${belt}px"><g transform="translate(0 ${chin})">${twin(halfArm)}${armored?cuirass()+shoulder():midriff}</g>
    <g transform="translate(0 ${head})">${drawFace(look)}</g></g>
    <g transform="translate(0 ${belt})">${cloth}</g></g>`;
}
