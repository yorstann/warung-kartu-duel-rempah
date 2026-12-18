// Card catalogue for Festival Rempah: Duel Kartu Lampion.
// Every card has a coin cost, a Daya Rasa (flavour power) and an effect.
// `copies` is how many of the card each 26-card deck holds.

export const CARDS = {
  serai:       { id: 'serai',       name: 'Serai',       cost: 0, power: 1, effect: 'coin',      copies: 4, hue: '#7fae4c', blurb: '+1 koin' },
  kunyit:      { id: 'kunyit',      name: 'Kunyit',      cost: 1, power: 3, effect: 'none',      copies: 4, hue: '#e8a91c', blurb: '' },
  lada:        { id: 'lada',        name: 'Lada',        cost: 1, power: 2, effect: 'draw',      copies: 3, hue: '#5b4a3f', blurb: 'Tarik 1 kartu' },
  jahe:        { id: 'jahe',        name: 'Jahe',        cost: 2, power: 4, effect: 'none',      copies: 4, hue: '#d9b380', blurb: '' },
  cabai:       { id: 'cabai',       name: 'Cabai',       cost: 2, power: 5, effect: 'none',      copies: 3, hue: '#d92b1f', blurb: '' },
  kayumanis:   { id: 'kayumanis',   name: 'Kayu Manis',  cost: 3, power: 5, effect: 'nextcoin',  copies: 2, hue: '#9a5a2e', blurb: '+1 koin ronde depan' },
  cengkeh:     { id: 'cengkeh',     name: 'Cengkeh',     cost: 3, power: 6, effect: 'none',      copies: 2, hue: '#6e4520', blurb: '' },
  pala:        { id: 'pala',        name: 'Pala',        cost: 4, power: 8, effect: 'none',      copies: 1, hue: '#8a6a45', blurb: '' },
  sambal:      { id: 'sambal',      name: 'Sambal Super', cost: 2, power: 0, effect: 'double',   copies: 1, hue: '#b30f06', blurb: 'Daya rempahmu ×2' },
  teh:         { id: 'teh',         name: 'Teh Manis',   cost: 2, power: 0, effect: 'heal',      copies: 1, hue: '#c97e2c', blurb: 'Pulih 4 nyawa' },
  pasartutup:  { id: 'pasartutup',  name: 'Pasar Tutup', cost: 3, power: 0, effect: 'skip',      copies: 1, hue: '#4a5d23', blurb: 'Lawan pas ronde depan' },
};

export const DECK_SIZE = Object.values(CARDS).reduce((sum, c) => sum + c.copies, 0); // 26

export function buildDeckIds() {
  const ids = [];
  for (const card of Object.values(CARDS)) {
    for (let i = 0; i < card.copies; i++) ids.push(card.id);
  }
  return ids;
}

export function cardOf(id) {
  return CARDS[id];
}

export function isSpice(id) {
  return CARDS[id].power > 0;
}
