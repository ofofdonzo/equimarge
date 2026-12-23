'use client';
import { Plus } from '@/components/icons';
import { DOMAINS, labelIn, RISK_STATUSES, riskLevel } from '@/lib/conformite.mjs';

const SCALE = [1, 2, 3, 4, 5];

// readOnly : le client consulte la cartographie établie par Equimarge sans pouvoir la modifier.
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Risks({ t, risks, domain, readOnly = false, onAdd, onUpdate, onRemove }) {
  const tr = t.risks;
  const rows = risks.filter((r) => !domain || r.domain === domain);
  const set = (id, field, number) => (e) => onUpdate(id, { [field]: number ? Number(e.target.value) : e.target.value });

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{tr.title}</h2>
        {!readOnly && (
          <button
            className="btn ghost sm"
            type="button"
            onClick={() => onAdd({ domain: domain || 'rgpd', title: '', probability: 3, impact: 3, measure: '', status: 'Ouvert' })}
          >
            <Plus size={16} />Ajouter un risque
          </button>
        )}
      </div>
      <p className="note" style={{ marginTop: 0 }}>{tr.note}</p>
      {rows.length === 0 ? (
        <div className="empty"><p className="note">{domain ? tr.noneDomain : tr.none}</p></div>
      ) : (
        <fieldset className="plain" disabled={readOnly}>
        <div className="scroll">
          <table className="tbl-wide tbl-form">
            <thead>
              <tr>
                <th className="col-main">{tr.risk}</th><th>{tr.domain}</th><th>{tr.probability}</th><th>{tr.impact}</th><th>{tr.score}</th><th className="col-mid">{tr.measure}</th><th>{tr.status}</th>{!readOnly && <th></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const l = riskLevel(r.probability, r.impact);
                return (
                  <tr key={r.id}>
                    <td><input aria-label={tr.risk} maxLength={300} value={r.title} placeholder={tr.placeholder} onChange={set(r.id, 'title')} /></td>
                    <td>
                      <select className="status" aria-label={tr.domain} value={r.domain} onChange={set(r.id, 'domain')}>
                        {DOMAINS.map((d) => <option key={d.key} value={d.key}>{labelIn(t, d.label)}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="status" aria-label={tr.probability} value={r.probability} onChange={set(r.id, 'probability', true)}>
                        {SCALE.map((n) => <option key={n}>{n}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="status" aria-label={tr.impact} value={r.impact} onChange={set(r.id, 'impact', true)}>
                        {SCALE.map((n) => <option key={n}>{n}</option>)}
                      </select>
                    </td>
                    <td className="num"><span className="row" style={{ gap: 8, justifyContent: 'flex-end', flexWrap: 'nowrap' }}>{l.score}<span className={'pill ' + l.state}>{labelIn(t, l.label)}</span></span></td>
                    <td><input aria-label={tr.measure} maxLength={1000} value={r.measure} placeholder={tr.measurePlaceholder} onChange={set(r.id, 'measure')} /></td>
                    <td>
                      <select className="status" aria-label={tr.status} value={r.status} onChange={set(r.id, 'status')}>
                        {RISK_STATUSES.map((s) => <option key={s} value={s}>{labelIn(t, s)}</option>)}
                      </select>
                    </td>
                    {!readOnly && (
                      <td><button className="del" type="button" aria-label={`Supprimer ${r.title || 'le risque'}`} onClick={() => onRemove(r.id)}>×</button></td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </fieldset>
      )}
    </section>
  );
}
