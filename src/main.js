import * as THREE from 'three';
import { Engine } from './core/Engine.js';
import { Board } from './game/Board.js';
import { Backdrop } from './game/Backdrop.js';
import { createGame } from './game/Game.js';
import { createAI } from './game/ai.js';

const [cardData, rules] = await Promise.all(['/data/cards.json', '/data/rules.json'].map(async path => (await fetch(path)).json()));
const cards = cardData.cards;
const game = createGame({ cards, rules, seed: Date.now() });
const root = document.querySelector('#scene');
let selected = null, selectedCard = null, selectedTargets = [], locked = false, handFilter = 'all';
const engine = new Engine(root, event => {
  if (locked) return;
  if (event.kind === 'card') {
    if (selectedCard) {
      const target = game.state.players[event.mesh.owner].field[event.mesh.slot];
      if (selectedCard === 'mayas-illusion') {
        selectedTargets.push(target);
        if (selectedTargets.length === 2) {
          if (game.cast(selectedCard, selectedTargets)) selectedCard = null;
          selectedTargets = [];
          render();
        } else toast('Select an opponent unit to swap with');
      } else if (game.cast(selectedCard, target)) {
        selectedCard = null;
        render();
      } else toast('That spell cannot target this unit');
    } else if (event.mesh.owner === 0) {
      if (selected !== null) {
        game.attack(selected);
        selected = null;
        render();
      } else {
        selected = event.mesh.slot;
        render();
        toast('Unit selected. Press ATTACK SELECTED to strike its opposing slot.');
      }
    }
  } else if (event.kind === 'slot' && event.owner === 0 && selectedCard) {
    if (game.summon(selectedCard, event.slot)) {
      selectedCard = null;
      render();
    } else toast('That slot is unavailable. Check the slot, turn limit, and Karma cost.');
  }
});
new Backdrop(engine.scene);
const board = new Board(engine.scene, () => {});
const ai = createAI({ game, delay: 550 });

function costBadge(type, amount) {
  if (!amount) return '';
  const label = type.toUpperCase();
  const icon = type === 'neutral' ? '<b>N</b>' : `<img src="/assets/ui/icons/karma-${type}.svg" alt="">`;
  return `<span class="cost ${type}">${icon} ${label} ${amount}</span>`;
}

function affordability(card, player) {
  if (card.type === 'Spell' && game.state.spellsPlayed >= rules.spellsPerTurn) return 'SPELL USED';
  if (card.type !== 'Spell' && game.state.unitsPlayed >= rules.unitsPerTurn) return 'UNIT USED';
  const cost = card.cost || {};
  const neutral = cost.Neutral || 0;
  const short = [];
  const goodNeeded = (cost.Good || 0) + neutral;
  const badNeeded = (cost.Bad || 0) + neutral;
  if (player.karma.Good < goodNeeded) short.push(`GOOD ${goodNeeded - player.karma.Good}`);
  if (player.karma.Bad < badNeeded) short.push(`BAD ${badNeeded - player.karma.Bad}`);
  return short.length ? `NEED ${short.join(' · ')}` : 'READY';
}

function render() {
  board.sync(game.state, cards);
  const player = game.state.players[0];
  const slotUi = document.querySelector('#slot-ui');
  const selectedData = cards.find(card => card.id === selectedCard);
  slotUi.classList.toggle('active', Boolean(selectedData && selectedData.type !== 'Spell'));
  slotUi.querySelectorAll('[data-slot]').forEach(button => {
    button.onclick = () => {
      if (selectedCard && game.summon(selectedCard, Number(button.dataset.slot))) {
        selectedCard = null;
        render();
      } else toast('That slot is unavailable. Check the slot, turn limit, and Karma cost.');
    };
  });

  const attackButton = document.querySelector('#attack-selected');
  attackButton.classList.toggle('active', selected !== null);
  attackButton.disabled = locked || selected === null;
  attackButton.onclick = () => {
    if (selected !== null && !locked) {
      game.attack(selected);
      selected = null;
      render();
    }
  };

  document.querySelector('#life0').textContent = player.life;
  document.querySelector('#life1').textContent = game.state.players[1].life;
  document.querySelector('#good').textContent = player.karma.Good;
  document.querySelector('#bad').textContent = player.karma.Bad;
  document.querySelector('#turn').textContent = Math.ceil(game.state.turn / 2);
  document.querySelector('#handcount').textContent = `(${player.hand.length})`;
  document.querySelector('#end').disabled = locked || game.state.winner !== null;
  const turnState = document.querySelector('#turn-state');
  const turnHelp = document.querySelector('#turn-help');
  const turnSteps = document.querySelector('#turn-steps');
  const winner = game.state.winner;
  turnState.textContent = winner !== null ? (winner === 0 ? 'VICTORY' : 'DEFEAT') : (locked ? 'OPPONENT TURN' : 'YOUR TURN');
  turnHelp.textContent = winner !== null ? 'The duel is over.' : (locked ? 'The AI is resolving its actions…' : selectedCard ? (selectedData?.type === 'Spell' ? 'Choose a target or click the selected spell again to cast.' : 'Choose an open slot on your side.') : selected !== null ? 'Unit selected. Choose a target with the board card, or cancel by selecting it again.' : 'Play up to one unit and one spell, then attack with ready units.');
  turnSteps.innerHTML = `<span>UNITS ${game.state.unitsPlayed}/${rules.unitsPerTurn}</span><span>SPELLS ${game.state.spellsPlayed}/${rules.spellsPerTurn}</span><span>READY ATTACKS ${player.field.filter(unit => unit?.canAttack).length}</span>`;

  const hand = document.querySelector('#hand');
  const handCards = player.hand.map(id => cards.find(card => card.id === id)).filter(Boolean);
  const visibleCards = handCards.filter(card => handFilter === 'all' || (handFilter === 'spell' ? card.type === 'Spell' : card.type !== 'Spell'));
  hand.innerHTML = visibleCards.length ? visibleCards.map(card => {
    const kind = card.type === 'Spell' ? 'spell' : 'unit';
    const status = affordability(card, player);
    const statusClass = status === 'READY' ? 'ready' : 'needs-karma';
    const selectedClass = selectedCard === card.id ? 'selected' : '';
    return `<button class="handcard ${kind}-card ${selectedClass}" data-id="${card.id}" ${locked ? 'disabled' : ''} aria-label="${kind} card ${card.name}, ${status}">
      <span class="card-kind ${kind}">${kind === 'spell' ? '✦ SPELL' : '⚔ UNIT'}</span>
      <strong>${card.name}</strong>
      <div class="cost-row">${costBadge('good', card.cost.Good)}${costBadge('bad', card.cost.Bad)}${costBadge('neutral', card.cost.Neutral)}</div>
      <small>${card.ability?.text || ''}</small>
      <span class="play-status ${statusClass}">${status}</span>
    </button>`;
  }).join('') : `<div class="empty-hand">No ${handFilter === 'all' ? 'cards' : `${handFilter} cards`} in your hand.</div>`;

  document.querySelectorAll('[data-hand-filter]').forEach(button => {
    button.classList.toggle('active', button.dataset.handFilter === handFilter);
    button.onclick = () => { handFilter = button.dataset.handFilter; render(); };
  });
  document.querySelector('#log').textContent = game.state.log.slice(-5).join('\n');

  hand.querySelectorAll('.handcard').forEach(element => {
    element.onclick = () => {
      if (locked) return;
      const card = cards.find(item => item.id === element.dataset.id);
      const status = affordability(card, player);
      if (status !== 'READY') {
        toast(`Need ${status.slice(5)} Karma to play ${card.name}.`);
        return;
      }
      if (card.type === 'Spell') {
        if (selectedCard === card.id) {
          if (game.cast(card.id)) {
            selectedCard = null;
            selectedTargets = [];
          } else toast('Choose a valid target on the board, or check your spell limit.');
          render();
        } else {
          selectedCard = card.id;
          selectedTargets = [];
          render();
          toast(['mangala-yantra', 'nagas-blessing'].includes(card.id) ? 'Choose a friendly unit' : card.id === 'rakshas-curse' ? 'Choose an opponent unit' : card.id === 'mayas-illusion' ? 'Choose your unit, then an opponent unit' : 'Spell selected. Click it again to cast.');
        }
      } else {
        selectedCard = card.id;
        render();
        toast('Unit selected. Choose an open slot on your side.');
      }
    };
  });
  if (game.state.winner !== null) toast(game.state.winner === 0 ? 'You win!' : 'You lose!');
}

document.querySelector('#end').onclick = async () => {
  if (locked || game.state.winner !== null) return;
  locked = true;
  selected = null;
  selectedCard = null;
  selectedTargets = [];
  game.endTurn();
  render();
  await ai.takeTurn();
  locked = false;
  render();
};

function toast(message) {
  const element = document.querySelector('#toast');
  element.textContent = message;
  element.style.display = 'block';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { element.style.display = 'none'; }, 2200);
}

render();
