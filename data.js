// Schaal 1:5 (ca. 4,5 km in het spel voor ca. 22 km echt). x = oost, z = zuid.
// ref:true = naam/volgorde naar de werkelijkheid (uit het hoofd, niet gecontroleerd). ref:false = placeholder.
// Alle coördinaten en afstanden zijn geschat: pas ze hier aan.
export const POINTS=[[0,0],[250,0],[500,-20],[650,-100],[720,-280],[660,-700],[560,-1300],[450,-1900],[340,-2500],[330,-2800],[420,-3000],[600,-3200],[800,-3450],[950,-3700]];
export const SIGNS=[ // s = meters langs de route
 {s:60,t:['A20 Utrecht','Amsterdam'],ref:true},
 {s:420,t:['Kleinpolderplein','A13 Den Haag ↖'],ref:true,m:['100','100','100']},
 {s:1000,t:['Rotterdam The Hague','Airport'],ref:true},
 {s:1550,t:['Delft-Zuid','afrit dicht'],ref:false,m:['100','100','100']},
 {s:2100,t:['Delft','afrit dicht'],ref:false,m:['x','70','70']},
 {s:3000,t:['A4 Amsterdam','Den Haag'],ref:true,m:['100','100','100']},
 {s:3800,t:['A4 rechtdoor','A12 dicht'],ref:true,m:['100','100','100']},
 {s:-260,t:['Tankstation','rechts ↘'],ref:false}]; // negatief = vanaf het einde
export const STUBS=[ // afgesloten takken: side -1 links, 1 rechts
 {s:680,side:1,label:'A20 Gouda',ref:true},{s:1600,side:1,label:'Delft-Zuid',ref:false},{s:2150,side:1,label:'Delft',ref:false},
 {s:3250,side:-1,label:'Den Haag-Zuid',ref:false},{s:3850,side:1,label:'A12 Utrecht',ref:true},{s:3850,side:-1,label:'A12 Den Haag',ref:true}];
export const CLOSED=[{a:2050,b:2350,lane:0}]; // rijstrook 0 = links
export const NAV=[[60,'Invoegen: A20 richting Utrecht/Amsterdam'],[680,'Links aanhouden → A13 Den Haag'],[1600,'Afrit afgesloten, rij rechtdoor'],[2050,'Linkerrijstrook dicht'],[3200,'Rechts aanhouden → A4 Amsterdam'],[3850,'A12 afgesloten, rechtdoor op de A4'],[-90,'Eindbestemming: tankstation rechts']];
export const LANDMARKS=[{n:'Airport',s:1050,off:-90},{n:'Delft',s:2100,off:-220},{n:'Tankstation',s:1300,off:35},{n:'Einde',s:-50,off:20}];
export const CARS=[{n:'Stadshatch',acc:6,top:47,turn:1.7,grip:7,color:0x3b82f6},{n:'GT coupé',acc:9,top:65,turn:1.9,grip:8,color:0xe23b4e},{n:'Sportsedan',acc:11,top:75,turn:1.6,grip:6,color:0xd8dde8}];
export const LANES=[-3.6,0,3.6],HALF=6.5;
