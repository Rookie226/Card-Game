import * as THREE from 'three';

const realms = {
  deva: { label: 'DEVA REALM', color: '#d7ad55', fill: '#352817', crop: [111, 39, 301, 210], spellCrop: [31, 514, 220, 172] },
  asura: { label: 'ASURA REALM', color: '#e35837', fill: '#351815', crop: [485, 39, 301, 210], spellCrop: [286, 514, 220, 172] },
  human: { label: 'HUMAN REALM', color: '#67a9e7', fill: '#172b3d', crop: [860, 39, 301, 210], spellCrop: [539, 514, 220, 172] },
  animal: { label: 'ANIMAL REALM', color: '#83c756', fill: '#1e3219', crop: [111, 514, 301, 210], spellCrop: [793, 514, 220, 172] },
  ghost: { label: 'GHOST / PRETA REALM', color: '#bd75e5', fill: '#291d38', crop: [485, 514, 301, 210], spellCrop: [1041, 514, 220, 172] },
  hell: { label: 'HELL REALM', color: '#f07b32', fill: '#3b1d12', crop: [860, 514, 301, 210], spellCrop: [1296, 514, 220, 172] }
};
const artAtlas = new Image();
artAtlas.src = '/assets/cards/realm-artwork-atlas.png';
const spellAtlas = new Image();
spellAtlas.src = '/assets/cards/card-type-artwork-atlas.png';

function realmFor(card) {
  const value = (card.realm || '').toLowerCase();
  if (value.includes('deva')) return realms.deva;
  if (value.includes('asura')) return realms.asura;
  if (value.includes('animal')) return realms.animal;
  if (value.includes('ghost') || value.includes('preta')) return realms.ghost;
  if (value.includes('hell')) return realms.hell;
  if (value.includes('human')) return realms.human;
  // ASSUMPTION: legacy cards without realm data use their established card type.
  if (card.type === 'Angel') return realms.deva;
  if (card.type === 'Demon') return realms.asura;
  if (card.type === 'Ghost') return realms.ghost;
  return realms.human;
}

export class CardMesh extends THREE.Group {
  constructor(card, owner, slot, click) {
    super();
    this.card = card;
    this.owner = owner;
    this.slot = slot;
    this.baseY = owner === 0 ? 0.1 : 2.35;
    this.position.set((slot - 1.5) * 1.65, this.baseY, 0);
    const realm = realmFor(card);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.72, .09), new THREE.MeshStandardMaterial({ color: realm.color, roughness: .42 }));
    this.add(plate);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.62), new THREE.MeshStandardMaterial({ color: realm.fill, roughness: .8 }));
    face.position.z = .06;
    this.add(face);

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    const draw = () => {
      ctx.fillStyle = realm.fill;
      ctx.fillRect(0, 0, 512, 768);
      const isSpell = card.type === 'Spell';
      const artwork = isSpell ? spellAtlas : artAtlas;
      const crop = isSpell ? realm.spellCrop : realm.crop;
      if (artwork.complete && artwork.naturalWidth) {
        const [sx, sy, sw, sh] = crop;
        ctx.drawImage(artwork, sx, sy, sw, sh, 18, 142, 476, 276);
      } else {
        ctx.fillStyle = realm.color;
        ctx.fillRect(18, 142, 476, 276);
        ctx.fillStyle = '#f7e8c8';
        ctx.font = 'bold 30px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText(realm.label, 256, 292, 450);
      }
      ctx.fillStyle = '#10141ddd';
      ctx.fillRect(18, 12, 476, 112);
      ctx.fillStyle = realm.color;
      ctx.fillRect(18, 12, 7, 112);
      ctx.fillStyle = '#f2dfb6';
      ctx.textAlign = 'left';
      ctx.font = 'bold 30px Georgia';
      ctx.fillText(card.name, 38, 52, 432);
      ctx.font = 'bold 17px Arial';
      ctx.fillStyle = realm.color;
      ctx.fillText(`${isSpell ? 'SPELL' : 'UNIT'}  ·  ${realm.label}`, 38, 84, 432);
      const entries = [['GOOD', card.cost?.Good, '#e2bd79'], ['BAD', card.cost?.Bad, '#e7785b'], ['NEUTRAL', card.cost?.Neutral, '#7ebacc']].filter(x => x[1]);
      let costX = 38;
      for (const [label, value, color] of entries) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(costX, 93, label === 'NEUTRAL' ? 113 : 88, 26, 7);
        ctx.fill();
        ctx.fillStyle = '#17191e';
        ctx.font = 'bold 15px Arial';
        ctx.fillText(`${label} ${value}`, costX + 8, 112);
        costX += label === 'NEUTRAL' ? 121 : 96;
      }
      ctx.fillStyle = '#10141ddd';
      ctx.fillRect(18, 426, 476, isSpell ? 194 : 144);
      ctx.fillStyle = realm.color;
      ctx.font = 'bold 22px Georgia';
      ctx.textAlign = 'left';
      ctx.fillText(card.ability?.name || (isSpell ? 'Spell Effect' : 'Ability'), 38, 460, 438);
      ctx.fillStyle = '#eee5d4';
      ctx.font = '19px Arial';
      const words = (card.ability?.text || card.flavour || 'No ability text').split(/\s+/);
      let line = '', row = 0;
      for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > 432 && line) {
          if (row >= 3) break;
          ctx.fillText(line, 38, 490 + row * 23);
          line = word;
          row++;
        } else line = next;
      }
      if (line && row < 4) ctx.fillText(line, 38, 490 + row * 23, 432);
      ctx.fillStyle = '#10141ddd';
      ctx.fillRect(18, 594, 476, 154);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2bd79';
      ctx.font = 'bold 20px Arial';
      ctx.fillText(`RARITY · ${(card.rarity || 'COMMON').toUpperCase()}`, 38, 626, 430);
      if (isSpell) {
        ctx.fillStyle = realm.color;
        ctx.font = 'bold 28px Georgia';
        ctx.fillText('✦  SPELL EFFECT', 38, 698);
        ctx.fillStyle = '#eee5d4';
        ctx.font = '18px Arial';
        ctx.fillText('Cast from hand · resolves immediately', 38, 729, 430);
      } else {
        ctx.fillStyle = '#f3eee4';
        ctx.font = 'bold 26px Arial';
        ctx.fillText(`⚔ ${card.attack ?? '—'} ATK`, 38, 698);
        ctx.fillText(`♥ ${card.life ?? '—'} LIFE`, 280, 698);
      }
    };
    draw();
    for (const atlas of [artAtlas, spellAtlas]) {
      if (!atlas.complete) {
        atlas.addEventListener('load', draw, { once: true });
        atlas.addEventListener('error', draw, { once: true });
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.62), new THREE.MeshBasicMaterial({ map: texture }));
    label.position.z = .07;
    this.add(label);
    this.userData.onClick = click;
    this.userData.cardMesh = this;
    this.castShadow = true;
  }
}
