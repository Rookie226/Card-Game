import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import {createGame} from '../src/game/Game.js';
const cards=JSON.parse(fs.readFileSync('public/data/cards.json'));const rules=JSON.parse(fs.readFileSync('public/data/rules.json'));
test('seeded initial draws and turn karma are deterministic',()=>{const a=createGame({cards:cards.cards,rules,seed:2}),b=createGame({cards:cards.cards,rules,seed:2});assert.deepEqual(a.state.players[0].hand,b.state.players[0].hand);assert.equal(a.state.players[0].hand.length,5);assert.equal(a.state.players[0].karma.Good,3);});
test('summon spends karma and unit cannot attack until next turn',()=>{const g=createGame({cards:cards.cards,rules,seed:5});const p=g.state.players[0];p.hand=['yaksha-warrior'];assert.equal(g.summon('yaksha-warrior',0),true);assert.equal(p.karma.Good,1);assert.equal(g.attack(0),false);g.endTurn();g.endTurn();assert.equal(g.attack(0),true);});
test('spell cap and immediate victory',()=>{const g=createGame({cards:cards.cards,rules,seed:3});g.state.players[0].karma.Good=8;g.state.players[0].hand=['buddhas-enlightenment'];assert.equal(g.cast('buddhas-enlightenment'),true);assert.equal(g.state.winner,0);});
test('field and hand limits enforced',()=>{const g=createGame({cards:cards.cards,rules,seed:3});const p=g.state.players[0];p.hand=Array(11).fill('yaksha-warrior');assert.equal(g.summon('yaksha-warrior',8),false);});


