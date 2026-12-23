'use client';
import { useState } from 'react';
import { Download } from '@/components/icons';
import { FILE_ACCEPT, fileSize } from '@/lib/conformite.mjs';
import { fill, langInfo } from '@/lib/i18n.mjs';

// Documents du dossier : livrables d'Equimarge et pièces transmises par le client.
// `only` : 'Client' ou 'Livrable' pour n'afficher qu'une des deux listes (espace client sur le site).
// t : textes dans la langue de la page (voir Workspace.jsx).
export default function Documents({ t, documents, infos, role, offline, only = null, onUpload, onOpen, onRemove }) {
  const td = t.documents;
  const admin = role === 'admin';
  const [kind, setKind] = useState('Livrable');
  const titleOf = (id) => infos.find((i) => i.id === id)?.title;
  const groups = [
    { kind: 'Livrable', title: td.deliverables, empty: admin ? 'Aucun livrable déposé.' : td.noDeliverable },
    { kind: 'Client', title: admin ? 'Documents transmis par le client' : td.yours, empty: td.noDocument },
  ].filter((g) => !only || g.kind === only);
  const heading = only === 'Livrable' ? td.headingDeliverables : only === 'Client' ? td.headingUpload : td.heading;
  const canUpload = admin || only !== 'Livrable';

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{heading}</h2>
        <span className="row" style={{ gap: 8 }}>
          {admin && (
            <select className="status" aria-label="Type de document" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="Livrable">Livrable</option>
              <option value="Client">Document du client</option>
            </select>
          )}
          {canUpload && <label className={'btn ghost sm file-btn' + (offline ? ' disabled' : '')}>
            {admin ? 'Déposer un document' : td.upload}
            <input
              type="file"
              accept={FILE_ACCEPT}
              disabled={offline}
              onChange={(e) => { if (e.target.files[0]) onUpload(e.target.files[0], { kind: admin ? kind : 'Client' }); e.target.value = ''; }}
            />
          </label>}
        </span>
      </div>
      {only === 'Livrable' ? (
        <p className="note" style={{ marginTop: 0 }}>{td.deliverablesNote}</p>
      ) : (
        <p className="note" style={{ marginTop: 0 }}>{only === 'Client' && td.uploadNote}{td.formats}</p>
      )}
      <div className={groups.length > 1 ? 'grid2' : undefined}>
        {groups.map((g) => {
          const list = documents.filter((d) => d.kind === g.kind);
          return (
            <div key={g.kind}>
              <h3 className="mini">{g.title}</h3>
              {list.length === 0 ? (
                <div className="empty"><p className="note">{g.empty}</p></div>
              ) : (
                <ul className="doc-list">
                  {list.map((d) => (
                    <li key={d.id}>
                      <span className="doc-name">
                        <b>{d.name}</b>
                        <span className="note">
                          {new Date(d.created_at).toLocaleDateString(langInfo(t.lang).tag)}, {fileSize(d.size, t.lang)}
                          {d.info_request_id && titleOf(d.info_request_id) ? `, ${titleOf(d.info_request_id)}` : ''}
                        </span>
                      </span>
                      <span className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                        <button type="button" className="btn ghost sm" onClick={() => onOpen(d)} aria-label={fill(td.download, { name: d.name })}>
                          <Download size={16} />
                        </button>
                        {admin && (
                          <button type="button" className="del" aria-label={`Supprimer ${d.name}`} onClick={() => onRemove(d)}>×</button>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
