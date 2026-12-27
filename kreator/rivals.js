'use strict';
/* Kolejni przeciwnicy. Budowa i wygląd mają ten sam format co postać z kreatora.
   points: siła, zręczność, żywotność. skills: atak, obrona, charyzma, kondycja, magia. */
const rivals = [
  {name:'Zadyszkus', title:'Pierwszy dzień w pracy', weapon:'sword', armor:0,
   skin:1, style:4, hair:1, beard:2, beardColor:1, mood:6, detail:1, cloth:2,
   points:[2,0,3], skills:[1,1,0,0,0], lines:['Mama wie, że tu jestem.','Możemy to przełożyć?','Uważaj, mam... kolkę!']},
  {name:'Tyczkus', title:'Trzyma wszystkich na dystans', weapon:'spear', armor:16,
   skin:4, style:2, hair:0, beard:4, beardColor:0, mood:7, detail:2, cloth:3,
   points:[2,5,2], skills:[3,0,2,3,0], lines:['Stąd też cię widzę, krasnalu!','Nie dosięgniesz!','Długa ta włócznia, co?']},
  {name:'Kotletus Maximus', title:'Zjadł poprzedniego rywala', weapon:'axe', armor:30,
   skin:0, style:0, hair:2, beard:5, beardColor:2, mood:3, detail:4, cloth:1,
   points:[3,0,7], skills:[3,0,1,3,0], lines:['Pachniesz jak obiad.','Podano do stołu!','Jesteś na jeden kęs.']},
  {name:'Krwawy Marcel', title:'Mistrz tej areny', weapon:'sword', armor:36,
   skin:2, style:5, hair:6, beard:7, beardColor:6, mood:0, detail:6, cloth:5,
   points:[4,4,3], skills:[3,2,1,2,2], lines:['Ta publiczność przyszła dla mnie.','Autografy rozdaję po walce.','Kto cię tu wpuścił?']}
];
const heroLines = ['Moja babcia bije mocniej!','Masz sandały na odwrót!','To miecz czy wykałaczka?','Ładna spódniczka!','Oddaj hełm, przyda się na zupę!'];
if (typeof module!=='undefined') module.exports={rivals, heroLines};
