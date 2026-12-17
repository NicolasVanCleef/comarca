/* COMARCA — datos */
'use strict';
const CM = (typeof window !== 'undefined' ? window : globalThis).CM = {};
CM.VERSION = '1.2.0';

CM.RES = {
  food: { n: 'Comida' }, gold: { n: 'Oro' }, faith: { n: 'Fe' }, prod: { n: 'Producción' }, bread: { n: 'Pan' }, tools: { n: 'Herramientas' },
};
CM.RES_KEYS = ['food', 'gold', 'faith', 'prod', 'bread', 'tools'];

CM.TERRAIN = {
  grass: { n: 'Pradera', build: true },
  forest: { n: 'Bosque', build: false },
  mountain: { n: 'Montaña', build: false },
  water: { n: 'Agua', build: false },
  sand: { n: 'Arenal', build: true },
  snow: { n: 'Tundra', build: true },
};

CM.FEATURES = {
  cows: { n: 'Vacas', d: 'Un rebaño pasta tranquilo. Se puede cazar o, con Bestias domadas, construir un establo.' },
  chickens: { n: 'Gallinas', d: 'Gallinas sueltas. Se pueden cazar o domesticar con un establo.' },
  deer: { n: 'Ciervos', d: 'Ciervos en el bosque. Cazarlos da comida.' },
  fish: { n: 'Peces', d: 'Un banco de peces. Un muelle encima produce más comida.' },
  ore: { n: 'Veta de mineral', d: 'Una mina sobre esta veta produce más oro.' },
  chest: { n: 'Cofre', d: 'Un cofre olvidado. Abrilo para quedarte con lo que tenga.' },
  ruins: { n: 'Ruinas', d: 'Restos de un pueblo antiguo. Investigarlos da conocimiento o materiales.' },
  settlers: { n: 'Viajeros', d: 'Una familia de viajeros busca un lugar donde quedarse.' },
  village: { n: 'Aldea nativa', d: 'Una aldea vecina. Podés comerciar con ella.' },
  wolves: { n: 'Lobos', d: 'Una manada de lobos. Atacan los edificios y la gente cercanos hasta que los ahuyentes.' },
  bandits: { n: 'Bandidos', d: 'Un campamento de bandidos. Roban oro cada pocos días hasta que los expulses.' },
  obelisk: { n: 'Obelisco', d: 'Una piedra antigua que zumba. Tocarla puede traer una bendición… o una maldición.' },
  stump: { n: 'Tocones', d: 'Bosque talado. Si la casilla queda vacía, los árboles vuelven a crecer.' },
};

/* Edificios
 cost: recursos al empezar; days: días de obra; work: gente que pasa a trabajar ahí;
 y: rendimiento diario; on: terrenos válidos; need: condición extra; adj: bonificaciones recibidas por vecinos (8 alrededor) */
CM.BUILD = {
  camp:     { n: 'Campamento', cost: {}, days: 0, work: 0, y: { food: 2, prod: 1, gold: 1 }, on: [], special: true, d: 'El corazón de tu comarca.' },
  house:    { n: 'Casa', cost: { prod: 8 }, days: 2, work: 0, y: { food: -1, gold: 1 }, people: 3, on: ['grass', 'sand', 'snow'], d: 'Suma 3 habitantes que pagan 1 de oro en impuestos y comen 1 de comida por día.' },
  farm:     { n: 'Granja', cost: { gold: 4, prod: 4 }, days: 2, work: 2, y: { food: 3 }, on: ['grass'], d: 'Produce comida. Rinde más junto a molinos y agua.',
    adj: [{ k: 'b:windmill', r: 'food', n: 2 }, { k: 'b:granary', r: 'food', n: 1 }, { k: 't:water', r: 'food', n: 1, max: 1 }] },
  wood:     { n: 'Leñador', cost: { gold: 6 }, days: 2, work: 2, y: { prod: 2 }, on: ['grass', 'snow', 'sand'], d: 'Produce madera. +1 por cada bosque vecino.',
    adj: [{ k: 't:forest', r: 'prod', n: 1, max: 3 }, { k: 'b:chapel', r: 'prod', n: 1 }, { k: 'b:watermill', r: 'prod', n: 1 }] },
  mine:     { n: 'Mina', cost: { gold: 8, prod: 6 }, days: 3, work: 3, y: { gold: 2, prod: 1 }, on: ['mountain'], d: 'Sólo en montañas. Sobre una veta da +3 de oro.',
    adj: [{ k: 'self:ore', r: 'gold', n: 3 }] },
  chapel:   { n: 'Capilla', cost: { gold: 12, prod: 12 }, days: 3, work: 3, y: { faith: 4 }, on: ['grass', 'sand', 'snow'], d: 'Genera fe. Le suma a mercados y leñadores vecinos, pero le quita oro a las tabernas.',
    adj: [{ k: 'b:tavern', r: 'faith', n: 1 }, { k: 'b:tower', r: 'faith', n: 2 }, { k: 'b:graveyard', r: 'faith', n: 2 }, { k: 'f:obelisk', r: 'faith', n: 3 }] },
  market:   { n: 'Mercado', cost: { prod: 12 }, days: 2, work: 2, y: { gold: 2 }, on: ['grass', 'sand', 'snow'], tech: 'trade', d: 'Genera oro. +1 por cada casa vecina (hasta 4).',
    adj: [{ k: 'b:house', r: 'gold', n: 1, max: 4 }, { k: 'b:chapel', r: 'gold', n: 1 }, { k: 'f:village', r: 'gold', n: 2 }] },
  tavern:   { n: 'Taberna', cost: { gold: 8, prod: 8 }, days: 2, work: 2, y: { gold: 3, food: -1 }, on: ['grass', 'sand', 'snow'], tech: 'brew', d: 'Mucho oro. +1 por casa vecina; −2 junto a una capilla.',
    adj: [{ k: 'b:house', r: 'gold', n: 1, max: 3 }, { k: 'b:chapel', r: 'gold', n: -2 }] },
  windmill: { n: 'Molino de viento', cost: { gold: 6, prod: 10 }, days: 2, work: 1, y: {}, on: ['grass', 'snow'], tech: 'mill', d: 'Cada granja vecina produce +2 de comida.' },
  watermill:{ n: 'Molino de agua', cost: { gold: 6, prod: 8 }, days: 2, work: 1, y: { prod: 2 }, on: ['grass', 'sand', 'snow'], tech: 'mill', need: 'nearWater', d: 'Junto al agua. +1 de comida por granja vecina y le suma producción a los leñadores cercanos.',
    adj: [{ k: 'b:farm', r: 'food', n: 1, max: 3 }] },
  dock:     { n: 'Muelle', cost: { gold: 4, prod: 6 }, days: 2, work: 2, y: { food: 2 }, on: ['water'], tech: 'fish', need: 'nearLand', d: 'Sobre el agua, junto a tierra. Sobre peces da +3.',
    adj: [{ k: 'self:fish', r: 'food', n: 3 }, { k: 'b:lighthouse', r: 'food', n: 1 }] },
  stable:   { n: 'Establo', cost: { prod: 8 }, days: 2, work: 1, y: { food: 4 }, on: ['grass', 'snow', 'sand'], tech: 'beasts', need: 'animals', d: 'Sobre vacas o gallinas: comida todos los días.' },
  lighthouse:{ n: 'Faro', cost: { gold: 10, prod: 10 }, days: 3, work: 1, y: { gold: 2 }, on: ['grass', 'sand', 'snow'], tech: 'light', need: 'nearWater', d: 'En la costa. Al terminarlo explora las casillas de alrededor.' },
  tower:    { n: 'Torre de guardia', cost: { gold: 5, prod: 10 }, days: 2, work: 2, y: {}, on: ['grass', 'sand', 'snow'], tech: 'guard', d: 'Protege las casillas vecinas de lobos y bandidos.' },
  graveyard:{ n: 'Cementerio', cost: { prod: 6 }, days: 2, work: 0, y: { faith: 1 }, on: ['grass', 'sand', 'snow'], tech: 'med', d: 'Le da +2 de fe a las capillas vecinas y suaviza las plagas.' },
  granary:  { n: 'Granero', cost: { prod: 10 }, days: 2, work: 1, y: {}, on: ['grass', 'sand', 'snow'], tech: 'store', d: 'Reduce a la mitad la pérdida de cosechas por clima. +1 de comida a granjas vecinas.' },
  library:  { n: 'Biblioteca', cost: { gold: 15, prod: 10 }, days: 3, work: 2, y: { faith: 1 }, on: ['grass', 'sand', 'snow'], tech: 'lore', d: 'Da 1 punto de saber cada 4 días.' },
};
CM.BUILD.bakery = { n: 'Panadería', cost: { gold: 8, prod: 10 }, days: 2, work: 2, y: {}, on: ['grass', 'sand', 'snow'], tech: 'bake', d: 'Junto a un molino de viento, convierte 2 de comida en 2 de pan por día. Las casonas comen pan y el pan alegra al pueblo.' };
CM.BUILD.sawmill = { n: 'Aserradero', cost: { gold: 6, prod: 8 }, days: 2, work: 2, y: { prod: 2 }, on: ['grass', 'sand', 'snow'], tech: 'saw', d: 'Procesa la madera: +1 de producción por cada leñador vecino, y cada leñador vecino rinde +1.',
  adj: [{ k: 'b:wood', r: 'prod', n: 1, max: 3 }] };
CM.BUILD.smithy = { n: 'Herrería', cost: { gold: 10, prod: 12 }, days: 3, work: 2, y: {}, on: ['grass', 'sand', 'snow'], tech: 'smith', d: 'Con una mina a 2 casillas o menos, convierte 1 de oro y 2 de producción en 1 herramienta por día.' };
CM.BUILD.wood.adj.push({ k: 'b:sawmill', r: 'prod', n: 1 });
CM.BUILD_ORDER = ['house', 'farm', 'wood', 'mine', 'chapel', 'market', 'tavern', 'windmill', 'watermill', 'bakery', 'sawmill', 'smithy', 'dock', 'stable', 'lighthouse', 'tower', 'graveyard', 'granary', 'library'];

/* Niveles de casa (estilo Anno): cada nivel pide servicios cerca */
CM.HOUSE_LV = [null,
  { n: 'Cabaña', add: 0, gold: 1, food: -1 },
  { n: 'Casa', add: 2, gold: 2, food: -1, cost: { prod: 10, gold: 6 }, need: [['chapel', 2], ['market', 2]] },
  { n: 'Casona', add: 3, gold: 4, food: -2, bread: -1, faith: 1, cost: { prod: 14, gold: 12, tools: 2 }, need: [['tavern', 2], ['bread', 0]] },
];

/* Ánimo del pueblo */
CM.MOOD_LV = [
  { min: 0, n: 'Furioso', m: 0.75, c: '#c0302a' },
  { min: 25, n: 'Descontento', m: 0.9, c: '#d9803a' },
  { min: 45, n: 'Tranquilo', m: 1, c: '#7a8a3a' },
  { min: 75, n: 'Alegre', m: 1.15, c: '#2f8a3a' },
];

/* Libro de leyes (estilo Frostpunk): permanentes, algunas se excluyen entre sí */
CM.LAWS = {
  ration:    { n: 'Raciones', d: 'Las casas comen 1 de comida menos.', mood: -10, ex: 'feast', cost: { faith: 4 } },
  feast:     { n: 'Mesa abundante', d: 'Las casas comen 1 de comida más.', mood: 10, ex: 'ration', cost: { gold: 6 } },
  overtime:  { n: 'Jornada extendida', d: 'Granjas, leñadores y minas rinden +1.', mood: -8, ex: 'rest', cost: { faith: 6 } },
  rest:      { n: 'Día de descanso', d: 'Leñadores y minas rinden −1.', mood: 8, ex: 'overtime', cost: { gold: 4 } },
  sermons:   { n: 'Sermones obligatorios', d: 'Las capillas dan +2 de fe.', mood: -5, ex: 'freedom', cost: { gold: 6 } },
  freedom:   { n: 'Libertad de culto', d: 'Las capillas dan −1 de fe.', mood: 6, ex: 'sermons', cost: { faith: 4 } },
  curfew:    { n: 'Toque de queda', d: 'Lobos y bandidos no pueden atacar edificios.', mood: -6, cost: { gold: 8 } },
  harvesttax:{ n: 'Tasa de cosecha', d: 'Cada granja paga +1 de oro.', mood: -4, cost: { faith: 4 } },
  opendoors: { n: 'Puertas abiertas', d: 'Cada 6 días llega un habitante nuevo. La aldea gasta 1 de comida por día.', mood: 3, cost: { food: 8 } },
  levy:      { n: 'Leva obligatoria', d: 'Reclutar milicianos cuesta la mitad.', mood: -5, cost: { gold: 6 } },
};
CM.LAW_COOLDOWN = 4;

CM.TECHS = {
  trade:  { n: 'Comercio', d: 'Desbloquea el mercado.' },
  brew:   { n: 'Cervecería', d: 'Desbloquea la taberna.' },
  mill:   { n: 'Oficio molinero', d: 'Desbloquea los molinos de viento y de agua.' },
  fish:   { n: 'Pesca', d: 'Desbloquea el muelle.' },
  beasts: { n: 'Bestias domadas', d: 'Desbloquea el establo sobre animales.' },
  light:  { n: 'Faros', d: 'Desbloquea el faro.' },
  guard:  { n: 'Guardia', d: 'Desbloquea la torre de guardia.' },
  med:    { n: 'Medicina', d: 'Desbloquea el cementerio. Las plagas se llevan menos gente.' },
  store:  { n: 'Graneros', d: 'Desbloquea el granero.' },
  lore:   { n: 'Saber', d: 'Desbloquea la biblioteca.' },
  feet:   { n: 'Pies ligeros', d: 'Explorar tarda un día menos y podés explorar dos casillas a la vez.' },
  guild:  { n: 'Gremios', d: 'Podés tener una obra más en marcha al mismo tiempo.' },
  rotate: { n: 'Rotación de cultivos', d: 'Las granjas producen +1 de comida.' },
  mason:  { n: 'Mampostería', d: 'Las casas suman +1 habitante. Las minas dan +1 de producción.' },
};

CM.FACTIONS = {
  corona: { n: 'Corona del Valle', d: 'Equilibrados. Cada casa suma un habitante más y empiezan con más oro.', color: '#d9553f', start: { gold: 10 } },
  norte:  { n: 'Clanes del Norte', d: 'Leñadores +1. El invierno no afecta sus granjas. Empiezan con más producción.', color: '#4a5bd8', start: { prod: 10 } },
  arena:  { n: 'Sultanato de Arena', d: 'Mercados y tabernas +1 de oro. Explorar no cuesta comida. Empiezan sabiendo Comercio.', color: '#f0a43a', start: { food: 5 }, techs: ['trade'] },
};

CM.SEASONS = [{ n: 'Primavera' }, { n: 'Verano' }, { n: 'Otoño' }, { n: 'Invierno' }];
CM.SEASON_LEN = 8;
CM.WEATHER = {
  clear: { n: 'Despejado', d: 'Un día tranquilo.' },
  rain: { n: 'Lluvia', d: 'Las granjas producen +1.' },
  drought: { n: 'Sequía', d: 'Las granjas rinden la mitad.' },
  snow: { n: 'Nevada', d: 'Las granjas rinden la mitad y los leñadores −1.' },
  storm: { n: 'Tormenta', d: 'Nadie sale a explorar hoy.' },
};

/* Tributos: grupos de recursos que el Rey va pidiendo */
CM.TRIBUTES = [
  { food: 10, gold: 8 },
  { prod: 14, faith: 6 },
  { gold: 14, people: 2 },
  { food: 18, faith: 10 },
  { prod: 18, gold: 14 },
  { faith: 16, people: 3 },
  { food: 24, gold: 18 },
  { prod: 24, faith: 18, gold: 10 },
];
CM.TRIBUTE_FIRST = 12;
CM.TRIBUTE_EVERY = 10;
CM.TRIBUTE_GROWTH = 1.25;
CM.CAMPAIGN_GOAL = 8;
CM.MAX_POSTPONE = 3;
CM.DAY_MS = 6000;

/* Cultivos (granjas). s: estaciones en que rinde (0 prim, 1 ver, 2 oto, 3 inv); seed: oro para sembrar; y: extra sobre la granja */
CM.CROPS = {
  wheat:   { n: 'Trigo', s: [0, 1, 2], seed: 0, y: {}, c: 'y', d: 'Rinde de primavera a otoño. Sembrarlo es gratis.' },
  straw:   { n: 'Frutillas', s: [0], seed: 3, y: { food: 3 }, c: 'r', d: 'Sólo en primavera, pero rinden mucho.' },
  corn:    { n: 'Maíz', s: [1], seed: 3, y: { food: 3 }, c: 'Y', d: 'Sólo en verano. Mucha comida.' },
  pumpkin: { n: 'Zapallos', s: [2], seed: 4, y: { food: 4 }, c: 'o', d: 'Sólo en otoño. La mejor cosecha del año.' },
  turnip:  { n: 'Nabos', s: [3, 0], seed: 2, y: {}, c: 'p', d: 'Aguantan el frío: rinden en invierno y primavera.' },
  flax:    { n: 'Lino', s: [0, 1, 2], seed: 2, y: { gold: 3, food: -2 }, c: 'u', d: 'Se vende bien: da oro a cambio de menos comida.' },
  hops:    { n: 'Lúpulo', s: [1, 2], seed: 3, y: { gold: 1 }, c: 'g', d: 'Verano y otoño. +1 oro, y las tabernas vecinas ganan +2 oro.' },
};
CM.CROP_ORDER = ['wheat', 'straw', 'corn', 'pumpkin', 'turnip', 'flax', 'hops'];

/* Decretos del Rey: al pagar un tributo se elige 1 de 3 */
CM.DECREES = {
  harvest:  { n: 'Cédula de cosecha', d: 'Todas las granjas dan +1 de comida.' },
  forest:   { n: 'Fueros del bosque', d: 'Leñadores +1 de producción. Los bosques talados vuelven a crecer el doble de rápido.' },
  tithe:    { n: 'Diezmo', d: 'Capillas +2 de fe.', con: 'Las tabernas dan −1 de oro.' },
  hearth:   { n: 'Impuesto de chimenea', d: 'Cada casa paga +1 de oro.', con: 'Cada casa come 1 de comida más.' },
  couriers: { n: 'Correos del Rey', d: 'Explorar tarda un día menos y podés mandar un explorador más.' },
  guild:    { n: 'Carta de gremio', d: 'Podés tener una obra más en marcha.' },
  mining:   { n: 'Derecho de minería', d: 'Las minas dan +2 de oro y se construyen en un día menos.' },
  mercy:    { n: 'Indulgencia', d: 'El próximo tributo pide un 30% menos.' },
  settlers: { n: 'Colonos del reino', d: 'Llegan 4 habitantes nuevos ahora.', con: 'Traen hambre: −6 de comida.' },
  school:   { n: 'Escuela real', d: '+3 puntos de saber ahora.' },
  garrison: { n: 'Guarnición', d: 'Lobos y bandidos no pueden atacar. Echarlos no cuesta vidas.' },
  fair:     { n: 'Feria franca', d: 'Mercados +2 de oro. Las aldeas te pagan un 50% más.' },
  austerity:{ n: 'Austeridad', d: 'Los edificios cuestan un 25% menos.', con: 'La aldea pierde 1 de comida por día.' },
  clemency: { n: 'Clemencia', d: 'Ganás una prórroga extra para los tributos.' },
  granary:  { n: 'Granero real', d: 'El clima y el invierno no afectan a tus granjas.', con: 'Cuesta 2 de oro por día.' },
  shrine:   { n: 'Santuario', d: 'La aldea genera +2 de fe por día y las plagas no matan a nadie.' },
};
CM.FESTIVAL_DAY = 6;

CM.TECHS.bake = { n: 'Panadería', d: 'Desbloquea la panadería: pan a partir de comida, junto a un molino.' };
CM.TECHS.saw = { n: 'Aserradero', d: 'Desbloquea el aserradero, que potencia a los leñadores.' };
CM.TECHS.smith = { n: 'Herrería', d: 'Desbloquea la herrería: herramientas a partir de oro y producción.' };
