'use client';
import { useState } from 'react';
import { Plus } from '@/components/icons';
import { ACTION_STATUSES, actionTitle, DOMAINS, isLate, labelIn, PRIORITIES } from '@/lib/conformite.mjs';

const ALL = 'toutes';
const LATE = 'retard';
const FILTERS = [ALL, ...ACTION_STATUSES, LATE];

// readOnly : le client consulte le plan rédigé par Equimarge sans pouvoir le modifier.
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Actions({ t, actions, domain, today, readOnly = false, onAdd, onUpdate, onRemove }) {
  const ta = t.actions;
  const [filter, setFilter] = useState(ALL);
  const inDomain = actions.filter((a) => !domain || a.domain === domain);
  const matching = (f) => inDomain.filter((a) => (f === ALL ? true : f === LATE ? isLate(a, today) : a.status === f));
  const filterLabel = (f) => (f === ALL ? ta.all : f === LATE ? ta.late : labelIn(t, f));
  const rows = matching(filter);
  const set = (id, field) => (e) => onUpdate(id, { [field]: e.target.value || (field === 'due_date' ? null : '') });

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{ta.title}</h2>
        {!readOnly && (
          <button
            className="btn ghost sm"
            type="button"
            onClick={() => onAdd({ domain: domain || 'rgpd', title: '', owner: '', due_date: null, priority: 'Moyenne', status: 'À faire', source: null })}
          >
            <Plus size={16} />Ajouter une action
          </button>
        )}
      </div>
      <div className="chips" role="group" aria-label={ta.filter} style={{ marginBottom: 14 }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {filterLabel(f)} <span className="count">{matching(f).length}</span>
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="empty">
          <p className="note">
            {inDomain.length > 0
              ? ta.noMatch
              : readOnly
                ? ta.none
                : 'Aucune action. Ajoutez-en une, ou utilisez les actions recommandées de l’auto-diagnostic.'}
          </p>
        </div>
      ) : (
        <fieldset className="plain" disabled={readOnly}>
          <div className="scroll">
            <table className="tbl-wide tbl-form">
              <thead>
                <tr>
                  <th className="col-main">{ta.action}</th><th>{ta.domain}</th><th>{ta.owner}</th><th>{ta.due}</th><th>{ta.priority}</th><th>{ta.status}</th>{!readOnly && <th></th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className={isLate(a, today) ? 'late' : undefined}>
                    <td><input aria-label={ta.action} maxLength={300} value={actionTitle(t, a)} placeholder={ta.placeholder} onChange={set(a.id, 'title')} /></td>
                    <td>
                      <select className="status" aria-label={ta.domain} value={a.domain} onChange={set(a.id, 'domain')}>
                        {DOMAINS.map((d) => <option key={d.key} value={d.key}>{labelIn(t, d.label)}</option>)}
                      </select>
                    </td>
                    <td><input aria-label={ta.owner} maxLength={120} value={a.owner} placeholder={readOnly ? '' : 'Qui ?'} onChange={set(a.id, 'owner')} /></td>
                    <td>
                      <input className="date" type="date" aria-label={ta.due} value={a.due_date || ''} onChange={set(a.id, 'due_date')} />
                      {isLate(a, today) && <span className="pill bad">{ta.late}</span>}
                    </td>
                    <td>
                      <select className="status" aria-label={ta.priority} value={a.priority} onChange={set(a.id, 'priority')}>
                        {PRIORITIES.map((p) => <option key={p} value={p}>{labelIn(t, p)}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="status" aria-label={ta.status} value={a.status} onChange={set(a.id, 'status')}>
                        {ACTION_STATUSES.map((s) => <option key={s} value={s}>{labelIn(t, s)}</option>)}
                      </select>
                    </td>
                    {!readOnly && (
                      <td><button className="del" type="button" aria-label={`Supprimer ${a.title || 'l’action'}`} onClick={() => onRemove(a.id)}>×</button></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>
      )}
    </section>
  );
}
