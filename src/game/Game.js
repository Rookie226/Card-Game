export function createGame({cards, rules, seed=1, decks=null}) {
  let rngState = seed >>> 0;
  const random = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };
  const shuffled = (arr) => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
  const byId = new Map(cards.map(c=>[c.id,c]));
  const defaultDeck = cards.filter(c=>c.type!=='Spell').flatMap(c=>[c.id,c.id]).concat(cards.filter(c=>c.type==='Spell').map(c=>c.id));
  const players = [0,1].map(i=>({life:rules.maxLife,karma:{...rules.startingKarma},hand:[],deck:shuffled(decks?.[i]||defaultDeck),field:Array(rules.fieldSlots).fill(null)}));
  const state={players,turn:0,active:0,unitsPlayed:0,spellsPlayed:0,log:[],winner:null};
  const note=m=>state.log.push(m);
  const draw=(p,n)=>{for(let i=0;i<n&&p.hand.length<rules.maxHand&&p.deck.length;i++)p.hand.push(p.deck.pop());};
  const costOf=c=>c.cost||{};
  const canPay=(p,c)=>{const cost=costOf(c),neutral=cost.Neutral||0;return p.karma.Good >= (cost.Good||0)+neutral && p.karma.Bad >= (cost.Bad||0)+neutral;};
  const pay=(p,c)=>{if(!canPay(p,c))return false; for(const k of ['Good','Bad'])p.karma[k]-=(costOf(c)[k]||0)+(costOf(c).Neutral||0);return true;};
  const startTurn=()=>{const p=state.players[state.active]; for(const k of ['Good','Bad'])p.karma[k]+=rules.karmaPerTurn[k]||0;state.unitsPlayed=0;state.spellsPlayed=0;draw(p,rules.startingHand);note(`Player ${state.active+1} turn`);};
  draw(players[0],rules.startingHand);
  note(`Player 1 turn`);
  const api={state,cards:byId,
    summon(cardId,slot){if(state.winner!==null)return false;const p=state.players[state.active],c=byId.get(cardId);if(!c||c.type==='Spell'||state.unitsPlayed>=rules.unitsPerTurn||p.field[slot]!==null||!p.hand.includes(cardId)||!pay(p,c))return false;p.hand.splice(p.hand.indexOf(cardId),1);p.field[slot]={cardId,attack:c.attack,life:c.life,canAttack:false};state.unitsPlayed++;note(`${c.name} summoned`);return true;},
    cast(cardId,target=null){const p=state.players[state.active],c=byId.get(cardId);if(!c||c.type!=='Spell'||state.spellsPlayed>=rules.spellsPerTurn||!p.hand.includes(cardId)||!pay(p,c))return false;p.hand.splice(p.hand.indexOf(cardId),1);state.spellsPlayed++;note(`${c.name} cast`);if(c.id==='buddhas-enlightenment')state.winner=state.active;else if(c.id==='yakshas-fury')state.players[1-state.active].field.forEach(u=>u&&damage(u,2));else if(c.id==='pirith-nulaya'||c.id==='kalis-blessing')p.field.forEach(u=>u&&heal(u,c.id==='kalis-blessing'?5:3));else if(c.id==='nagas-blessing'&&target)target.shield=1;else if(c.id==='mangala-yantra'&&target){target.attack++;target.life++;}else if(c.id==='rakshas-curse'&&target)damage(target,2);return true;},
    attack(slot){const p=state.players[state.active],u=p.field[slot];if(!u?.canAttack)return false;const enemy=state.players[1-state.active],def=enemy.field[slot];if(def){damage(def,u.attack);if(def.life>0)damage(u,def.attack);else earn('Bad',1);}else{enemy.life-=u.attack;earn('Bad',1);if(enemy.life<=0)state.winner=state.active;}u.canAttack=false;return true;},
    endTurn(){if(state.winner!==null)return false;state.active=1-state.active;for(const u of state.players[state.active].field)if(u)u.canAttack=true;startTurn();return true;},
    earn(type,n=1){state.players[state.active].karma[type]+=n;note(`${type} karma +${n}`);}
  };
  function damage(u,n){if(u.shield){const absorbed=Math.min(u.shield,n);u.shield-=absorbed;n-=absorbed;}u.life-=n;}
  function heal(u,n){const c=byId.get(u.cardId);u.life=Math.min(c.life,u.life+n);}
  function earn(type,n){state.players[state.active].karma[type]+=n;}
  return api;
}



