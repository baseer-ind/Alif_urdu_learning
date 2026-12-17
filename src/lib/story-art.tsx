// Original flat-vector illustrations for story books, drawn as inline SVG.
// Keyed by scene name; a story page references one by `art`.

const tortoise = (x:number,y:number,s:number) => `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="26" rx="48" ry="9" fill="#00000022"/>
  <rect x="-34" y="12" width="11" height="14" rx="5" fill="#9CCC65"/><rect x="20" y="12" width="11" height="14" rx="5" fill="#9CCC65"/>
  <path d="M-46 8a46 30 0 0 1 92 0z" fill="#66BB6A"/>
  <g stroke="#2E7D32" stroke-width="2.4" fill="none" opacity=".7"><path d="M-30 -6v12"/><path d="M0 -14v20"/><path d="M30 -6v12"/><path d="M-22 0h44"/></g>
  <path d="M-46 8a46 30 0 0 1 92 0" fill="none" stroke="#2E7D32" stroke-width="3.5"/>
  <circle cx="50" cy="4" r="12" fill="#9CCC65"/><circle cx="55" cy="1" r="2.4" fill="#2A2320"/>
  <path d="M46 10q6 4 10 0" stroke="#2A2320" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;

const hare = (x:number,y:number,s:number,sleep:boolean) => {
  const eyes = sleep
    ? `<path d="M-9 -9q4 3 8 0M4 -9q4 3 8 0" stroke="#2A2320" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<circle cx="-5" cy="-9" r="3" fill="#2A2320"/><circle cx="8" cy="-9" r="3" fill="#2A2320"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="40" rx="30" ry="8" fill="#00000022"/>
    <ellipse cx="0" cy="18" rx="24" ry="24" fill="#B0BEC5"/>
    <circle cx="26" cy="30" r="8" fill="#CFD8DC"/>
    <g><rect x="-13" y="-52" width="10" height="36" rx="5" fill="#CFD8DC"/><rect x="-10.5" y="-49" width="5" height="30" rx="2.5" fill="#FFB4C0"/>
       <rect x="5" y="-52" width="10" height="36" rx="5" fill="#CFD8DC"/><rect x="7.5" y="-49" width="5" height="30" rx="2.5" fill="#FFB4C0"/></g>
    <circle cx="2" cy="-6" r="17" fill="#CFD8DC"/>${eyes}
    <circle cx="1.5" cy="-2" r="2.6" fill="#FF8A9B"/>
    <path d="M-4 2q5 4 10 0" stroke="#2A2320" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${sleep?'<text x="26" y="-30" font-family="Fredoka,sans-serif" font-size="16" fill="#7C5CFC">z z Z</text>':''}</g>`;
};

const tree = (x:number,y:number,s:number) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-9" y="-8" width="18" height="72" rx="4" fill="#8B5A2B"/><circle cx="0" cy="-30" r="46" fill="#5FB85b"/><circle cx="-36" cy="-8" r="30" fill="#66bb6a"/><circle cx="36" cy="-8" r="30" fill="#66bb6a"/></g>`;
const ground = (c:string) => `<rect width="400" height="360" fill="${c}"/><rect y="272" width="400" height="88" fill="#BDE8A8"/>`;
const flag = (x:number) => `<g transform="translate(${x},150)"><rect x="-3" y="0" width="6" height="130" fill="#6b5a4a"/><g>${[0,1,2].map(r=>[0,1,2].map(col=>`<rect x="${3+col*14}" y="${r*14}" width="14" height="14" fill="${(r+col)%2?'#2A2320':'#fff'}"/>`).join('')).join('')}</g></g>`;

// ---- Characters and props for the picture books made from the course books ----
const g = (x:number,y:number,s:number,body:string,flip=false) => `<g transform="translate(${x},${y}) scale(${flip?-s:s},${s})">${body}</g>`;
const eye = (x:number,y:number,r=2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2A2320"/>`;
const fox = (x:number,y:number,s:number,{flip=false,jump=false,happy=false}={}) => g(x,y,s,`
  <ellipse cx="0" cy="${jump?60:34}" rx="40" ry="8" fill="#00000022"/>
  <path d="M-30 6q-44 -6 -46 -40q18 18 40 18z" fill="#F28C38"/><path d="M-70 -26q4 -6 0 -12q-8 6 -6 14z" fill="#fff"/>
  <ellipse cx="0" cy="6" rx="34" ry="20" fill="#F28C38"/><ellipse cx="4" cy="12" rx="18" ry="10" fill="#FFE3C7"/>
  <rect x="-24" y="16" width="9" height="${jump?12:20}" rx="4" fill="#C9672A"/><rect x="14" y="16" width="9" height="${jump?12:20}" rx="4" fill="#C9672A"/>
  <path d="M18 -34l6 -22l12 18z" fill="#F28C38"/><path d="M34 -36l14 -18l4 22z" fill="#F28C38"/>
  <path d="M14 -20q14 -26 36 -14q10 8 20 14q-8 12 -30 10q-22 0 -26 -10z" fill="#F28C38"/>
  <path d="M40 -8q14 2 30 -4q-6 10 -26 10z" fill="#FFE3C7"/><circle cx="70" cy="-11" r="4" fill="#2A2320"/>
  ${happy?'<path d="M36 -24q4 -4 8 0" stroke="#2A2320" stroke-width="2.4" fill="none" stroke-linecap="round"/>':eye(40,-22,3)}`,flip);
const crow = (x:number,y:number,s:number,{open=false,bread=false,flip=false}={}) => g(x,y,s,`
  <path d="M-30 4q-22 4 -34 16q20 2 36 -6z" fill="#263238"/>
  <ellipse cx="0" cy="0" rx="30" ry="22" fill="#37474F"/><path d="M-14 -4q14 -6 26 8q-18 8 -30 0z" fill="#263238"/>
  <circle cx="24" cy="-18" r="15" fill="#37474F"/>${eye(29,-21,3)}<circle cx="30" cy="-22" r="1" fill="#fff"/>
  ${open?'<path d="M36 -20l22 -8l-20 4z" fill="#FFB300"/><path d="M36 -14l20 8l-20 -4z" fill="#FFB300"/>':'<path d="M36 -20l22 3l-22 5z" fill="#FFB300"/>'}
  ${bread?'<rect x="46" y="-24" width="20" height="13" rx="5" fill="#D9A15B" stroke="#A86F2E" stroke-width="2"/>':''}
  <path d="M-6 20v12M6 20v12" stroke="#FFB300" stroke-width="3" stroke-linecap="round"/>
  ${open?'<text x="58" y="-34" font-family="Fredoka,sans-serif" font-size="20" fill="#7C5CFC">♪ ♫</text>':''}`,flip);
const grapes = (x:number,y:number,s=1) => g(x,y,s,[[0,0],[-9,0],[9,0],[-4.5,9],[4.5,9],[0,18],[-13,-9],[13,-9],[0,-9]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="6" fill="#7E57C2"/>`).join('')+'<path d="M0 -14v-10" stroke="#5D4037" stroke-width="2.5"/>');
const vine = `<rect x="250" y="40" width="10" height="236" fill="#8B5A2B"/><rect x="150" y="40" width="210" height="10" rx="5" fill="#8B5A2B"/>
  ${[160,200,240,290,330].map((x,k)=>`<ellipse cx="${x}" cy="${46+(k%2)*8}" rx="26" ry="16" fill="#66BB6A"/>`).join('')}${grapes(190,74)}${grapes(300,78)}${grapes(236,70,.9)}`;
const branch = `<path d="M400 150q-110 -6 -200 18" stroke="#8B5A2B" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="360" cy="128" r="34" fill="#66BB6A"/><circle cx="300" cy="140" r="24" fill="#5FB85B"/>`;
const bread = (x:number,y:number) => `<rect x="${x-12}" y="${y-8}" width="24" height="15" rx="6" fill="#D9A15B" stroke="#A86F2E" stroke-width="2"/>`;
const boy = (x:number,y:number,s:number,{shout=false,laugh=false,sad=false,flip=false}={}) => g(x,y,s,`
  <ellipse cx="0" cy="62" rx="26" ry="6" fill="#00000022"/>
  <rect x="-13" y="34" width="10" height="28" rx="4" fill="#5D4037"/><rect x="3" y="34" width="10" height="28" rx="4" fill="#5D4037"/>
  <path d="M-20 -6h40l4 46h-48z" fill="#4FC3F7"/>
  ${shout?'<rect x="-30" y="-34" width="10" height="32" rx="5" fill="#4FC3F7" transform="rotate(-20 -25 -2)"/><rect x="20" y="-34" width="10" height="32" rx="5" fill="#4FC3F7" transform="rotate(20 25 -2)"/>':'<rect x="-30" y="-4" width="10" height="30" rx="5" fill="#4FC3F7"/><rect x="20" y="-4" width="10" height="30" rx="5" fill="#4FC3F7"/>'}
  <circle cx="0" cy="-24" r="18" fill="#E0A77A"/><path d="M-18 -28q2 -18 18 -18t18 16q-10 -8 -36 2z" fill="#3E2723"/>
  ${eye(-6,-24)}${eye(7,-24)}
  ${shout?'<ellipse cx="1" cy="-13" rx="5" ry="6" fill="#7A2E2E"/>':laugh?'<path d="M-7 -15q8 9 16 0z" fill="#7A2E2E"/>':sad?'<path d="M-6 -11q7 -6 14 0" stroke="#2A2320" stroke-width="2" fill="none"/>':'<path d="M-5 -15q6 5 12 0" stroke="#2A2320" stroke-width="2" fill="none" stroke-linecap="round"/>'}`,flip);
const goat = (x:number,y:number,s:number,flip=false) => g(x,y,s,`
  <ellipse cx="0" cy="30" rx="30" ry="6" fill="#00000022"/>
  ${[-18,-8,8,18].map(a=>`<rect x="${a-3}" y="6" width="6" height="22" rx="3" fill="#8D8D8D"/>`).join('')}
  <ellipse cx="0" cy="0" rx="28" ry="15" fill="#F5F5F5" stroke="#BDBDBD" stroke-width="2"/>
  <ellipse cx="30" cy="-14" rx="11" ry="9" fill="#F5F5F5" stroke="#BDBDBD" stroke-width="2"/>${eye(33,-16,2)}
  <path d="M26 -22q-4 -12 -12 -12M32 -22q0 -12 -6 -14" stroke="#8D6E63" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M36 -6l2 8l-5 -6z" fill="#BDBDBD"/>`,flip);
const villager = (x:number,y:number,s:number,coat:string,turban:string) => g(x,y,s,`
  <ellipse cx="0" cy="74" rx="26" ry="6" fill="#00000022"/>
  <rect x="-14" y="40" width="11" height="34" rx="4" fill="#ECEFF1"/><rect x="3" y="40" width="11" height="34" rx="4" fill="#ECEFF1"/>
  <path d="M-22 -8h44l6 54h-56z" fill="${coat}"/>
  <circle cx="0" cy="-28" r="19" fill="#C68B5E"/><path d="M-20 -34q20 -26 40 0q-20 -8 -40 0z" fill="${turban}"/><ellipse cx="0" cy="-38" rx="21" ry="9" fill="${turban}"/>
  ${eye(-7,-27)}${eye(7,-27)}<ellipse cx="0" cy="-17" rx="4" ry="5" fill="#7A2E2E"/><path d="M-10 -12q10 10 20 0" fill="#4E342E"/>
  <text x="18" y="-52" font-family="Fredoka,sans-serif" font-size="24" fill="#FF6B5E">?</text>`);
const lion = (x:number,y:number,s:number) => g(x,y,s,`
  <ellipse cx="0" cy="40" rx="50" ry="8" fill="#00000022"/>
  <ellipse cx="-10" cy="14" rx="46" ry="24" fill="#F9A825"/>
  ${[-44,-30,10,24].map(a=>`<rect x="${a}" y="24" width="12" height="16" rx="5" fill="#E08E0B"/>`).join('')}
  <path d="M-54 6q-26 -6 -24 -26" stroke="#F9A825" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="-78" cy="-22" r="7" fill="#8D4E0E"/>
  <circle cx="34" cy="-10" r="32" fill="#8D4E0E"/><circle cx="34" cy="-8" r="21" fill="#F9A825"/>
  ${eye(27,-13,3)}${eye(42,-13,3)}<path d="M30 -2h9l-4.5 5z" fill="#4E342E"/><path d="M28 6q6 6 13 0" stroke="#4E342E" stroke-width="2" fill="none"/>`);
const mound = `<path d="M60 276q80 -110 170 0z" fill="#A5D6A7"/>`;
const sun = (x:number,y:number,hot=false) => `<circle cx="${x}" cy="${y}" r="${hot?40:28}" fill="${hot?'#FFB300':'#FFD766'}"/>${hot?[0,45,90,135,180,225,270,315].map(a=>`<rect x="${x-3}" y="${y-62}" width="6" height="14" rx="3" fill="#FFB300" transform="rotate(${a} ${x} ${y})"/>`).join(''):''}`;
const bucket = (x:number,y:number,level:number,pebbles:number) => `<g transform="translate(${x},${y})">
  <path d="M-44 -70q44 -40 88 0" stroke="#78909C" stroke-width="4" fill="none"/>
  <path d="M-40 -70h80l-10 80h-60z" fill="#B0BEC5"/><path d="M${-40+10*(1-level)} ${-70+80*(1-level)}h${80-20*(1-level)}l${-10*level} ${80*level}h-${60}z" fill="#4FC3F7" opacity=".85"/>
  ${Array.from({length:pebbles},(_,k)=>`<ellipse cx="${-24+(k%5)*12}" cy="${2-Math.floor(k/5)*9}" rx="6" ry="4.5" fill="#8D8D8D"/>`).join('')}
  <path d="M-40 -70h80l-10 80h-60z" fill="none" stroke="#607D8B" stroke-width="3"/></g>`;
const house = `<rect y="0" width="400" height="360" fill="#DFF3FF"/><rect y="272" width="400" height="88" fill="#BDE8A8"/>${sun(330,60)}
  <rect x="90" y="140" width="220" height="134" fill="#FFE0B2"/><path d="M70 146l130 -86l130 86z" fill="#E57373"/>
  <rect x="180" y="200" width="44" height="74" rx="4" fill="#8D6E63"/><circle cx="214" cy="240" r="3" fill="#FFD54F"/>
  <rect x="112" y="168" width="44" height="38" fill="#81D4FA" stroke="#8D6E63" stroke-width="4"/><rect x="246" y="168" width="44" height="38" fill="#81D4FA" stroke="#8D6E63" stroke-width="4"/>
  <path d="M134 168v38M112 187h44M268 168v38M246 187h44" stroke="#8D6E63" stroke-width="3"/>`;
const room = (wall:string) => `<rect width="400" height="360" fill="${wall}"/><rect y="270" width="400" height="90" fill="#D7B98E"/><path d="M0 270h400" stroke="#B08A5A" stroke-width="4"/>`;
const kitchen = `${room('#FFF4E0')}<rect x="40" y="200" width="320" height="70" fill="#A1887F"/><rect x="40" y="192" width="320" height="10" fill="#8D6E63"/>
  <rect x="90" y="150" width="70" height="44" rx="8" fill="#B0BEC5"/><rect x="80" y="146" width="90" height="8" rx="4" fill="#78909C"/>
  <path d="M110 140q6 -16 0 -28M130 140q6 -16 0 -28" stroke="#CFD8DC" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="250" cy="182" rx="34" ry="12" fill="#FF8A65"/><rect x="300" y="150" width="30" height="42" rx="6" fill="#4DB6AC"/>
  <rect x="60" y="70" width="280" height="10" fill="#8D6E63"/>${[90,140,190,240,290].map((x,k)=>`<rect x="${x}" y="${40+(k%2)*6}" width="26" height="${30-(k%2)*6}" rx="5" fill="${['#FFB74D','#81C784','#E57373','#64B5F6','#FFD54F'][k]}"/>`).join('')}`;
const charpai = `${room('#EDE7F6')}<rect x="150" y="60" width="100" height="80" fill="#81D4FA" stroke="#8D6E63" stroke-width="6"/><path d="M200 60v80M150 100h100" stroke="#8D6E63" stroke-width="4"/>
  <rect x="70" y="210" width="260" height="14" rx="5" fill="#8D6E63"/><rect x="70" y="236" width="260" height="10" rx="4" fill="#8D6E63"/>
  ${Array.from({length:12},(_,k)=>`<path d="M${84+k*21} 222l14 16M${98+k*21} 222l-14 16" stroke="#E6C27A" stroke-width="3"/>`).join('')}
  <rect x="78" y="220" width="12" height="60" rx="3" fill="#6D4C41"/><rect x="310" y="220" width="12" height="60" rx="3" fill="#6D4C41"/>
  <ellipse cx="110" cy="206" rx="30" ry="12" fill="#fff" stroke="#CFD8DC" stroke-width="2"/>`;
const cupboard = `${room('#E8F5E9')}<rect x="120" y="50" width="160" height="224" rx="6" fill="#A1887F" stroke="#6D4C41" stroke-width="5"/>
  ${[0,1,2,3].map(r=>`<rect x="132" y="${62+r*52}" width="136" height="44" rx="3" fill="#FFF8E1"/>`).join('')}
  ${[['#E57373',140,72],['#64B5F6',170,80],['#FFD54F',200,76],['#81C784',150,126],['#BA68C8',190,124],['#FF8A65',230,130],['#4DB6AC',160,180],['#F06292',210,176]].map(([c,x,yy])=>`<rect x="${x}" y="${yy}" width="22" height="${(Number(x)%3)*6+24}" rx="3" fill="${c}"/>`).join('')}`;
const courtyard = `<rect width="400" height="360" fill="#FFE9C6"/>${sun(70,110)}<rect y="250" width="400" height="110" fill="#E6CFA8"/>
  ${Array.from({length:8},(_,k)=>`<path d="M${k*50} 250v110" stroke="#D4B98C" stroke-width="2"/>`).join('')}<rect x="0" y="130" width="400" height="20" fill="#D7A86E"/>
  <ellipse cx="320" cy="240" rx="28" ry="10" fill="#4CAF50"/><rect x="306" y="214" width="28" height="30" rx="6" fill="#E57373"/>
  ${boy(200,210,1.1)}<rect x="150" y="262" width="100" height="16" rx="6" fill="#8D6E63"/>`;
const forest = (sky:string) => `${ground(sky)}${tree(60,236,.8)}${tree(340,240,.75)}`;

const BOOK_ART:Record<string,string> = {
  'house-front': house,
  'house-kitchen': kitchen,
  'house-bed': charpai,
  'house-cupboard': cupboard,
  'house-yard': courtyard,
  'grapes-see': `${ground('#E8F5E9')}${sun(60,60)}${vine}${fox(100,240,1)}`,
  'grapes-jump': `${ground('#E8F5E9')}${vine}${fox(150,170,1,{jump:true})}<path d="M120 250q10 -30 20 -50" stroke="#F28C38" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`,
  'grapes-sour': `${ground('#FFF1CC')}${vine}${fox(110,240,1,{flip:true})}<text x="30" y="150" font-family="Fredoka,sans-serif" font-size="30" fill="#7C5CFC">Hmph!</text>`,
  'grapes-moral': `${ground('#ECE6FF')}${vine}${fox(90,240,.9,{flip:true,happy:true})}${grapes(90,120,1.4)}<path d="M66 96l48 48M114 96l-48 48" stroke="#FF6B5E" stroke-width="6" stroke-linecap="round"/>`,
  'fox-crow-fly': `${ground('#DFF3FF')}${sun(70,60)}${tree(300,230,1)}${crow(170,110,1.2,{bread:true})}`,
  'fox-crow-branch': `${ground('#DFF3FF')}${branch}${crow(250,124,1.1,{bread:true})}`,
  'fox-crow-talk': `${ground('#FFF1CC')}${branch}${crow(250,124,1,{bread:true})}${fox(110,240,1)}<path d="M190 200q20 -30 50 -40" stroke="#7C5CFC" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`,
  'fox-crow-sing': `${ground('#FFF1CC')}${branch}${crow(250,124,1,{open:true})}${bread(240,210)}${fox(110,240,1)}<path d="M276 130v60" stroke="#A86F2E" stroke-width="2" stroke-dasharray="4 6"/>`,
  'fox-crow-run': `${ground('#E8F5E9')}${branch}${crow(250,124,1)}${fox(200,240,1,{flip:true,happy:true})}${bread(118,228)}`,
  'fox-crow-moral': `${ground('#ECE6FF')}<g transform="translate(200,150)"><circle r="70" fill="#FFF"/><circle r="70" fill="none" stroke="#7C5CFC" stroke-width="6"/><path d="M-30 -10q30 -40 60 0q-30 40 -60 0z" fill="#FFD766"/><circle r="12" fill="#2A2320"/></g>${crow(70,250,.7)}${fox(320,250,.7,{flip:true})}`,
  'lie-goats': `${ground('#E8F5E9')}${sun(330,60)}${tree(60,236,.8)}${goat(160,250,1)}${goat(280,240,.9,true)}${boy(220,200,1)}`,
  'lie-think': `${ground('#FFF1CC')}${goat(110,250,.9)}${boy(240,200,1.1,{laugh:true})}<g transform="translate(300,90)"><ellipse rx="56" ry="34" fill="#fff" stroke="#CFD8DC" stroke-width="3"/><circle cx="-40" cy="48" r="8" fill="#fff" stroke="#CFD8DC" stroke-width="3"/><text x="-26" y="10" font-family="Fredoka,sans-serif" font-size="28" fill="#7C5CFC">hee!</text></g>`,
  'lie-shout': `${ground('#DFF3FF')}${mound}${boy(145,154,1.1,{shout:true})}<text x="200" y="110" font-family="Fredoka,sans-serif" font-size="30" fill="#FF6B5E">!!!</text>${goat(320,256,.8,true)}`,
  'lie-ask': `${ground('#FFF1CC')}${villager(110,190,1,'#7986CB','#FFB74D')}${villager(210,196,.95,'#A1887F','#E57373')}${boy(320,206,.9,{laugh:true})}`,
  'lie-laugh': `${ground('#FFF1CC')}${boy(200,196,1.2,{laugh:true})}<text x="250" y="110" font-family="Fredoka,sans-serif" font-size="30" fill="#7C5CFC">ha ha!</text>${villager(70,196,.8,'#7986CB','#FFB74D')}`,
  'lie-lion': `${ground('#FFE0D6')}${tree(50,236,.6)}${lion(160,240,1.1)}${goat(290,262,.8,true)}${boy(350,220,.75,{shout:true})}`,
  'lie-moral': `${ground('#ECE6FF')}${boy(200,196,1.2,{sad:true})}<text x="200" y="80" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="34" fill="#0FA594">✓ truth</text>`,
  'crow-hot': `${ground('#FFE7C2')}${sun(320,70,true)}${tree(80,236,.8)}${crow(220,200,1.1,{open:true})}`,
  'crow-search': `${forest('#FFE7C2')}${sun(200,60,true)}${crow(200,150,1)}<path d="M120 160q40 -40 80 -10" stroke="#37474F" stroke-width="3" stroke-dasharray="6 6" fill="none"/>`,
  'crow-pebbles': `${ground('#E8F5E9')}${bucket(220,262,.3,5)}${crow(110,232,1,{flip:true})}<ellipse cx="80" cy="282" rx="7" ry="5" fill="#8D8D8D"/><ellipse cx="62" cy="286" rx="7" ry="5" fill="#8D8D8D"/>`,
  'crow-rise': `${ground('#E8F5E9')}${bucket(220,262,.65,15)}${crow(110,232,1,{flip:true})}<path d="M290 230v-40l-8 10M290 190l8 10" stroke="#0FA594" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  'crow-drink': `${ground('#DFF3FF')}${sun(330,60)}${bucket(220,262,.9,20)}${crow(196,170,1)}`,
};

const ART:Record<string,string> = {
  ...BOOK_ART,
  pair: `${ground('#D8F3EE')}<circle cx="330" cy="60" r="30" fill="#FFD766"/>${tree(60,250,.8)}${tortoise(140,228,1.15)}${hare(300,214,1.05,false)}`,
  tease: `${ground('#FFF1CC')}${tortoise(110,250,1)}${hare(290,208,1.2,false)}<text x="250" y="150" font-family="Fredoka,sans-serif" font-size="26" fill="#FF6B5E">!!</text>`,
  startline: `${ground('#ECE6FF')}${flag(330)}<rect x="60" y="250" width="200" height="6" rx="3" fill="#fff"/>${tortoise(120,232,1)}${hare(210,220,.95,false)}<rect x="150" y="40" width="110" height="30" rx="8" fill="#FF6B5E"/><text x="205" y="61" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="18" fill="#fff">START</text>`,
  sleep: `${ground('#D8F3EE')}<circle cx="320" cy="60" r="26" fill="#FFD766"/>${tree(150,250,1.1)}${hare(150,262,1.1,true)}`,
  pass: `${ground('#FFF1CC')}${tree(320,230,.75)}${hare(320,246,.72,true)}${tortoise(130,262,1.2)}`,
  win: `${ground('#ECE6FF')}${flag(300)}${tortoise(170,262,1.2)}${[['#FF6B5E',120,60],['#FFC23D',240,50],['#7C5CFC',180,90],['#0FA594',270,100]].map(c=>`<circle cx="${c[1]}" cy="${c[2]}" r="6" fill="${c[0]}"/>`).join('')}`,
  trophy: `${ground('#FFF1CC')}<g transform="translate(200,120)"><path d="M-34 -40h68v22a34 34 0 0 1-68 0z" fill="#FFC23D"/><path d="M-34 -30c-22 0-22 26 6 28M34 -30c22 0 22 26-6 28" stroke="#FFC23D" stroke-width="7" fill="none"/><rect x="-10" y="14" width="20" height="20" fill="#E0A82E"/><rect x="-26" y="34" width="52" height="12" rx="3" fill="#C8902A"/><text x="0" y="-8" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" fill="#fff">★</text></g>${tortoise(200,280,1.1)}<text x="70" y="90" font-size="22">✨</text><text x="320" y="110" font-size="22">✨</text>`,
};

export const storyArtKeys = Object.keys(ART);

export function StoryArt({art,className}:{art:string;className?:string}) {
  const scene = ART[art] ?? ART['pair'];
  return (
    <div
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{__html:`<svg viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">${scene}</svg>`}}
    />
  );
}
