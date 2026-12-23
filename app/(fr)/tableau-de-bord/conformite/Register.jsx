'use client';
import { useState } from 'react';
import { Plus } from '@/components/icons';
import { labelIn, LEGAL_BASES } from '@/lib/conformite.mjs';

// Champs du registre des activités de traitement (article 30 du RGPD) ; libellés et exemples : `register.fields` dans `t`
const FIELDS = [
  { key: 'name', max: 200 },
  { key: 'purpose', max: 1000, area: true },
  { key: 'data_subjects', max: 500 },
  { key: 'data_categories', max: 1000, area: true },
  { key: 'recipients', max: 1000, area: true },
  { key: 'transfers', max: 500 },
  { key: 'retention', max: 500 },
  { key: 'security', max: 1000, area: true },
];

const EMPTY = {
  name: '', purpose: '', legal_basis: 'Contrat', data_subjects: '', data_categories: '',
  sensitive: false, recipients: '', transfers: '', retention: '', security: '',
};

// readOnly : le client consulte le registre tenu par Equimarge sans pouvoir le modifier.
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Register({ t, records, readOnly = false, onAdd, onUpdate, onRemove }) {
  const tr = t.register;
  const [open, setOpen] = useState(null);

  async function add() {
    const row = await onAdd(EMPTY);
    if (row) setOpen(row.id);
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{tr.title}</h2>
        {!readOnly && <button className="btn ghost sm" type="button" onClick={add}><Plus size={16} />Ajouter un traitement</button>}
      </div>
      <p className="note" style={{ marginTop: 0 }}>{tr.note}</p>
      {records.length === 0 ? (
        <div className="empty">
          <p className="note">
            {readOnly ? tr.none : 'Aucun traitement recensé. Commencez par celui que vous utilisez le plus.'}
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 10 }}>
          {records.map((r) => (
            <details key={r.id} className="record" open={open === r.id} onToggle={(e) => e.currentTarget.open && setOpen(r.id)}>
              <summary>
                <span className="record-name">{r.name || tr.unnamed}</span>
                <span className="row" style={{ gap: 8 }}>
                  {r.sensitive && <span className="pill warn">{tr.sensitivePill}</span>}
                  <span className="pill none">{labelIn(t, r.legal_basis)}</span>
                </span>
              </summary>
              <fieldset className="plain grid2 record-body" disabled={readOnly}>
                {FIELDS.map((f) => (
                  <div key={f.key} className="field">
                    <label htmlFor={`${f.key}-${r.id}`}>{tr.fields[f.key].label}</label>
                    {f.area ? (
                      <textarea id={`${f.key}-${r.id}`} rows={2} maxLength={f.max} placeholder={tr.fields[f.key].placeholder} value={r[f.key]} onChange={(e) => onUpdate(r.id, { [f.key]: e.target.value })} />
                    ) : (
                      <input id={`${f.key}-${r.id}`} maxLength={f.max} placeholder={tr.fields[f.key].placeholder} value={r[f.key]} onChange={(e) => onUpdate(r.id, { [f.key]: e.target.value })} />
                    )}
                  </div>
                ))}
                <div className="field">
                  <label htmlFor={`basis-${r.id}`}>{tr.legalBasis}</label>
                  <select id={`basis-${r.id}`} value={r.legal_basis} onChange={(e) => onUpdate(r.id, { legal_basis: e.target.value })}>
                    {LEGAL_BASES.map((b) => <option key={b} value={b}>{labelIn(t, b)}</option>)}
                  </select>
                </div>
                <label className="check" style={{ alignSelf: 'end' }}>
                  <input type="checkbox" checked={r.sensitive} onChange={(e) => onUpdate(r.id, { sensitive: e.target.checked })} />
                  <span>{tr.sensitive}</span>
                </label>
              </fieldset>
              {!readOnly && (
                <div className="row" style={{ justifyContent: 'flex-end', paddingBottom: 14 }}>
                  <button type="button" className="link-btn" onClick={() => onRemove(r.id)}>Supprimer ce traitement</button>
                </div>
              )}
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
