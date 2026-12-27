// Jednostki lokalne głowy. Czubek czaszki jest na y = -40, broda na y = 40.
function drawFace({skin, shade, hair, hairLight, beardColor=hair, beardLight=hairLight, style=0, beard=0, mood=0, detail=0}) {
  const ink='#1e1110', gold='#ffbe39', ivory='#fffaf1';
  const p=(d,c=ink,w=0)=>`<path d="${d}" fill="${c}" stroke="${w?ink:'none'}" stroke-width="${w}"/>`;
  const dot=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
  const line=(d,w=2)=>p(d,'none',w);
  const lock=(d,w=3.6)=>p(d,hair,w);
  const glint=d=>p(d,hairLight);
  const repeat=(d)=>d+`<g transform="scale(-1 1)">${d}</g>`;
  const tie=(d)=>p(d,gold,2.7);
  const shadeHair=d=>`<g opacity=".17">${p(d,'#130d1c')}</g>`;

  // Część fryzury za głową i część nad czołem.
  function hairdo(){
    switch(+style){
      case 1: return [
        lock('M-16 30Q-24 47 -39 39Q-44 44 -54 43Q-47 39 -49 31Q-59 40 -71 33Q-53 33 -72 17Q-81 12 -77 23C-91 18 -91 1 -76 -4C-102 -8 -96 -35 -80 -37Q-90 -21 -65 -25Q-81 -39 -60 -51Q-68 -34 -53 -37Q-49 -38 -44 -50Q-40 -62 -28 -61Q-25 -78 -7 -76C-20 -71 -18 -58 2 -61Q27 -65 25 -45C45 -45 49 -29 44 -18Q38 -2 57 -11Q55 6 42 3Q54 29 24 24Z')
        +shadeHair('M-70 -6Q-59 6 -51 -5L-28 -27L23 -32Q43 -30 38 -14L33 -1Q36 18 42 14Q46 25 17 20L-18 25L-33 38L-46 36Q-33 22 -61 11Q-71 6 -70 -6')
        +glint('M-57 -32Q-50 -29 -41 -45Q-37 -56 -28 -56Q-14 -43 1 -48Q-13 -36 -30 -38Q-44 -29 -57 -32'),
        lock('M-25 5Q-32 -3 -46 0Q-40 -4 -39 -9Q-45 -8 -53 -15C-28 -14 -29 -48 -4 -47Q12 -48 19 -38C5 -43 -5 -36 -9 -22Q-12 -11 -25 -10Z',3.1)
        +glint('M-45 -16Q-34 -14 -24 -30Q-16 -46 1 -43Q-14 -45 -18 -28Q-24 -13 -45 -16')
        +line('M-31 -60Q-31 -53 -23 -51M-25 -10Q-35 -7 -42 -10',2)
      ];
      case 2: return [
        lock('M-14 -43L-14 -52L-22 -51Q-19 -66 -6 -65Q3 -65 5 -56L0 -55L3 -39Z')
        +glint('M-18 -55Q-11 -67 -2 -58Q-11 -60 -12 -56ZM-10 -49L-8 -43L-3 -43L-5 -50Z')
        +line('M-15 -51Q-8 -56 0 -54',2.4),''
      ];
      case 3: return [
        lock('M-8 -37C-21 -81 -76 -65 -80 -27C-83 -7 -77 14 -90 16Q-98 17 -104 8C-103 29 -76 38 -60 13C-42 -9 -63 -28 -39 -36Q-26 -40 -22 -23Z')
        +glint('M-78 -17C-79 -50 -38 -70 -17 -45Q-45 -62 -69 -26L-61 -40Q-71 -33 -78 -17M-95 21Q-74 27 -67 -10Q-68 30 -95 21')
        +tie('M-33 -34Q-33 -45 -18 -45Q-11 -44 -11 -38L-27 -30Z'),
        lock('M-32 4Q-43 -17 -28 -34C-13 -51 21 -45 28 -24Q24 -30 7 -30C-23 -29 -25 -7 -15 5L-28 1Z',2.8)
        +glint('M-32 -11Q-30 -35 -5 -39Q-19 -33 -20 -27L-14 -31Q-27 -24 -32 -11M0 -39L8 -34Q15 -34 22 -31Q14 -38 0 -39')
      ];
      case 4: return [
        repeat(lock('M28 -13C24 -30 42 -35 42 -22C51 -25 56 -15 50 -11Q61 -1 49 1Q53 12 41 9Q38 20 24 15Z')
          +shadeHair('M28 -14Q42 -16 39 -6Q50 -8 48 0Q38 -4 39 5L34 11L24 9Z')),
        lock('M-31 6Q-38 0 -42 4Q-43 -4 -50 -5Q-43 -7 -44 -12Q-44 -22 -35 -20C-29 -26 -20 -17 -26 -11Q-19 -6 -26 1Q-29 0 -31 6Z',2.7)
        +glint('M-44 -8Q-39 -14 -42 -15Q-38 -19 -36 -16Q-31 -22 -27 -15Q-37 -17 -36 -8Z')
        +'<ellipse cx="-11" cy="-29" rx="8" ry="3.5" transform="rotate(-17 -11 -29)" fill="#fff" opacity=".43" stroke="none"/>'
      ];
      case 5: return ['',lock('M-32 -13Q-40 -22 -55 -27Q-49 -61 -9 -67Q13 -70 23 -63Q14 -53 10 -32L0 -32Q-8 -43 -21 -35Q-29 -30 -32 -13Z')
        +shadeHair('M2 -34Q6 -50 16 -64L20 -62Q12 -49 9 -34Z')
        +glint('M-51 -31Q-38 -59 -8 -63L-24 -55Q-36 -47 -43 -28Z')
        +p('M-50 -41L-35 -30L-48 -45ZM-40 -53L-26 -40L-36 -56ZM-25 -62L-14 -44L-21 -63ZM-7 -67L-5 -45L-3 -67Z')];
      case 6: return ['',lock('M-31 8Q-48 5 -54 -1Q-53 -52 -1 -54Q47 -55 48 -4L32 3L30 -15Q10 -17 -22 -14L-22 6Z')
        +glint('M-42 -16Q-40 -30 -25 -39L-32 -24L-21 -38Q-27 -25 -28 -20ZM2 -19L4 -35L7 -20ZM27 -19L22 -37Q30 -31 31 -21ZM35 -31Q40 -27 40 -16Z')
        +shadeHair('M-52 -1L-43 -7L-42 -1L-24 -9L-24 4L-30 6Z')];
      default: return ['',''];
    }
  }

  // Te same kształty zarostu mają niezależną paletę.
  const strand=(d,w=3.6)=>p(d,beardColor,w);
  const gleam=d=>p(d,beardLight);
  function braids(){
    const left=strand('M-24 47C-37 47 -36 57 -30 64Q-38 74 -29 83L-17 84Q-8 74 -15 66Q-5 57 -14 48Z',3.1)
      +gleam('M-31 54L-20 62Q-28 63 -31 54M-31 70L-19 79Q-28 80 -31 70')
      +line('M-31 63L-22 69L-15 65',2.5)
      +strand('M-27 90Q-38 96 -29 111Q-10 106 -19 90Z',3.1)
      +gleam('M-27 94Q-32 99 -29 106L-24 96Z')
      +tie('M-30 81Q-26 79 -16 81Q-12 85 -16 92L-31 91Q-35 86 -30 81Z')
      +dot(-27,85,2,ivory);
    return `<g transform="translate(5 0)">${repeat(left)}</g>`;
  }

  function facialHair(){
    switch(+beard){
      case 1: return braids()+strand('M-32 7Q-29 17 -16 19Q6 10 25 17Q30 17 32 9C33 26 54 32 41 49L37 43Q36 54 28 56L21 48Q9 58 -3 50L-12 48Q-16 54 -21 54L-24 47Q-33 50 -41 39L-37 39Q-42 26 -32 7Z')
        +gleam('M-34 25Q-30 23 -24 25L-33 36ZM-19 33Q-5 11 22 21Q-1 18 -19 33M30 22L39 35Q31 32 30 22')
        +shadeHair('M-30 37Q-14 51 -7 40Q7 51 24 41L32 52L24 49L18 48L1 51L-10 47L-19 51Z')
        +line('M-16 19Q-20 22 -21 30M25 17Q30 19 31 26',2.2);
      case 2: return strand('M8 39L13 30Q22 32 21 41L14 56Z',3.1)+gleam('M15 34L14 41L17 39Z');
      case 3: return strand('M9 18C-3 14 -22 18 -24 39Q-24 49 -31 49Q-16 56 -10 41L-10 46Q4 40 10 32C20 42 23 43 26 43L25 39Q31 56 46 50Q39 48 39 40Q36 14 9 18Z',3)
        +gleam('M-21 38Q-10 24 7 21Q-13 18 -21 38M17 21Q28 25 34 39Q34 25 17 21');
      case 4: return strand('M-5 34Q8 31 21 34Q27 41 18 49L16 43L11 51L7 44L4 51L-2 44L-4 49Q-11 45 -5 34Z',2.6)
        +gleam('M-3 36L12 35L1 39L-3 43Z');
      case 5: return strand('M-32 5L-24 6Q-21 26 -11 24Q-2 16 11 18Q25 16 29 23L32 8L34 27L30 40L23 43L22 48L13 47L5 51L1 47L-13 47L-20 40L-25 40L-33 23Z',3)
        +gleam('M-24 24L-13 30L-18 35ZM-10 37L7 45L-7 43Z');
      default: return '';
    }
  }

  function expression(){
    const lids=[
      'M-12 -2Q-4 -1 10 5C9 19 -12 17 -12 -2ZM12 5Q17 -4 29 -3C35 15 14 18 12 5Z',
      'M-12 1Q-5 -2 9 5C11 18 -14 17 -12 1ZM12 5C17 -5 30 -4 30 5C29 18 11 17 12 5Z',
      'M-13 4H9C9 20 -13 18 -13 4ZM12 4H30C31 18 13 19 12 4Z',
      'M-13 0L9 6C7 20 -12 15 -13 0ZM13 7L30 0Q30 20 13 7Z',
      'M-13 5C-10 -5 9 -5 10 6C9 19 -14 19 -13 5ZM12 5C12 -5 29 -5 30 5C31 18 13 19 12 5Z',
      'M-12 3Q-2 0 9 3C10 17 -13 18 -12 3ZM13 3Q21 0 30 3C31 17 12 17 13 3Z'
    ];
    const brows=[
      'M-12 -9L9 -4L8 0L-13 -7ZM12 -5L23 -15L26 -12L15 -2Z',
      'M-12 -6Q-5 -9 7 -4L7 -2L-10 -3ZM11 -9L14 -8L24 -16L27 -13Q12 2 11 -9Z',
      'M-15 -6Q-5 -5 9 -6L8 -3Q-7 -2 -15 -6ZM12 -5Q24 -10 30 -6L30 -4L12 -3Z',
      'M-15 -7L9 0V4L-15 -3ZM12 1L29 -9L31 -5L13 5Z',
      'M-14 -6Q-10 -14 5 -7Q-6 -9 -12 -4ZM14 -8Q20 -15 29 -9L29 -7Q21 -10 14 -6Z',
      'M-12 -6Q-2 -9 8 -6L8 -4Q-2 -6 -12 -4ZM14 -6Q22 -9 29 -6L29 -4Q22 -6 14 -4Z'
    ];
    const squint=+mood===2;
    const eyes=p(lids[mood],ivory)
      +dot(5.3,squint?7:5.6,3.8)+dot(26,squint?7:5.6,3.6)
      +(squint?line('M-13 4H9M12 4H30',2.2):'');
    return `<g class="eyes">${eyes}</g>`+p(brows[mood],ink,1.3)+line('M9 16H13',2.4);
  }

  function lips(){
    if(+beard===3)return '';
    const mouthInk=(+beard===1||+beard===5)?ivory:ink;
    return [
      p('M-4 23Q8 27 23 21Q15 31 -4 23Z',mouthInk,1.15),
      p('M-7 22Q9 26 23 22Q20 34 10 33Q-5 32 -7 22Z',ink,2)
        +p('M-2 24L4 25L4 28L7 28L7 25L17 24L16 28L0 27Z',ivory),
      p('M-3 29Q4 21 20 27Q9 24 -3 29Z',mouthInk,1.3),
      p('M-2 29Q6 23 21 27Q9 26 -2 29Z',mouthInk,1.8),
      p('M-5 22Q10 26 24 21Q14 36 -5 22Z',ivory,2.1),
      p('M2 25Q10 26 19 25Q10 27 2 25Z',mouthInk,1.8)
    ][mood];
  }

  function accent(){
    switch(+detail){
      case 1:return [[-19,13],[-15,18],[-10,15],[-21,20],[-8,21],[26,17],[29,14]]
        .map(([x,y])=>dot(x,y,1.55,shade)).join('');
      case 2:return tie('M-40 15C-50 24 -37 39 -30 26Q-28 19 -32 16L-35 19C-31 29 -44 29 -37 18Z')+dot(-41,21,1.4,ivory);
      case 3:return p('M2 14Q9 11 21 14L23 19L21 21H2Q-2 18 2 14Z','#ecae74',1.8)
        +p('M7 13L7 20H15L15 13Z','#ffdeaa')+dot(4,17,1,'#a76444')+dot(18,17,1,'#a76444');
      case 4:return p('M-15 -24L-7 -10L-12 -11L-6 -3L-9 -6ZM-8 12L-3 23L-6 21L-5 25L-10 13Z','#9e4234');
      default:return '';
    }
  }

  const [back,front]=hairdo();
  return `<g stroke-linecap="round" stroke-linejoin="round">
    ${back}
    ${p('M29 4C45 -6 46 20 28 17Z',shade,4.2)}
    ${p('M-32 5C-37 -23 -21 -41 1 -40C23 -40 34 -24 33 4C34 31 24 41 6 40Q-24 39 -31 14Z',skin,4.3)}
    ${p('M-30 3Q-28 -28 -7 -36Q-25 -20 -19 8Q-17 29 10 38Q-24 35 -30 3',shade)}
    ${front}
    ${p('M-27 7C-30 -3 -43 0 -41 11Q-39 21 -27 18',skin,4)}
    ${p('M-37 10Q-37 5 -31 8Q-34 10 -32 14Z',shade)}
    ${expression()}${facialHair()}${lips()}${accent()}
  </g>`;
}
