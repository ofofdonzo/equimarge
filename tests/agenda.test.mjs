import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agendaItems, groupByDay, parisDay } from '../lib/agenda.mjs';

const week = (now) => Array.from({ length: 7 }, (_, n) => parisDay(n, new Date(now)));

test('le jour est celui de Paris, même quand le serveur est encore la veille', () => {
  assert.equal(parisDay(0, new Date('2026-12-22T23:30:00Z')), '2026-12-23');
  assert.equal(parisDay(0, new Date('2026-07-01T22:30:00Z')), '2026-07-02');
  assert.equal(parisDay(2, new Date('2026-12-30T12:00:00Z')), '2027-01-01');
});

test('aucun jour sauté ni répété aux changements d’heure', () => {
  // 25 octobre 2026, 0 h 30 à Paris : la journée dure 25 h
  assert.deepEqual(week('2026-10-24T22:30:00Z').slice(0, 3), ['2026-10-25', '2026-10-26', '2026-10-27']);
  // 28 mars 2026, 23 h 30 à Paris : le lendemain dure 23 h
  assert.deepEqual(week('2026-03-28T22:30:00Z').slice(0, 3), ['2026-03-28', '2026-03-29', '2026-03-30']);
});

test('relances, réponses attendues et actions : une seule liste, triée, avec les bons liens', () => {
  const items = agendaItems({
    tracking: [{ request_id: 'R1', next_action: null, next_action_at: '2026-12-24', diagnostic_requests: { company: 'Alpha', contact_name: 'Camille', status: 'Contactée' } }],
    infos: [{ id: 'I1', dossier_id: 'D1', title: '', due_date: '2026-12-20', dossiers: { company: 'Beta' } }],
    actions: [{ id: 'A1', dossier_id: 'D2', title: 'Tenir le registre', owner: '', status: 'À faire', due_date: '2026-12-23', dossiers: { company: '' } }],
  });
  assert.deepEqual(items.map((i) => [i.date, i.title, i.who, i.href]), [
    ['2026-12-20', 'Demande d’information', 'Beta', '/admin/clients/D1'],
    ['2026-12-23', 'Tenir le registre', 'Dossier sans nom · À faire', '/admin/clients/D2'],
    ['2026-12-24', 'Relancer', 'Alpha · Camille · Contactée', '/admin?demande=R1'],
  ]);
  const { late, days } = groupByDay(items, ['2026-12-23', '2026-12-24', '2026-12-25']);
  assert.deepEqual(late.map((i) => i.key), ['iI1']);
  assert.deepEqual(days.map((d) => d.list.map((i) => i.key)), [['aA1'], ['rR1'], []]);
});

test('lecture en échec : les autres échéances restent affichées', () => {
  assert.deepEqual(agendaItems({ tracking: null, infos: null, actions: null }), []);
});
