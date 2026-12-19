'use client';
import { useState, useSyncExternalStore } from 'react';
import { backupStatus, createBackup, LAST_BACKUP_KEY } from '@/lib/sauvegarde.mjs';
import { fileSize } from '@/lib/conformite.mjs';
import { downloadBlob } from '@/lib/telecharger';
import { Alert, Download } from '@/components/icons';

// Date de la dernière sauvegarde, gardée dans ce navigateur : `storage` prévient les autres onglets, EVENT celui-ci.
const EVENT = 'equimarge:sauvegarde-faite';
const subscribe = (cb) => {
  window.addEventListener('storage', cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(EVENT, cb);
  };
};
const readLast = () => {
  try {
    return localStorage.getItem(LAST_BACKUP_KEY);
  } catch {
    return null; // Stockage indisponible (navigation privée)
  }
};

// null tant que le navigateur n'a pas pris la main sur la page
function useBackupStatus() {
  const last = useSyncExternalStore(subscribe, readLast, () => undefined);
  return last === undefined ? null : backupStatus(last);
}

// Rappel en haut du poste de travail, seulement quand une sauvegarde est à faire
export function BackupReminder() {
  if (!useBackupStatus()?.due) return null;
  return <a className="pill bad" href="#sauvegarde"><Alert size={12} /> Sauvegarde à faire</a>;
}

const plural = (n, word) => `${n.toLocaleString('fr-FR')} ${word}${n > 1 ? 's' : ''}`;

// Bouton « Tout sauvegarder » du poste de travail : une archive ZIP avec toutes les données et tous les fichiers.
export default function Backup({ supabase }) {
  const status = useBackupStatus();
  const [step, setStep] = useState(''); // étape en cours ; vide : rien en cours
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');

  async function run() {
    setErr('');
    setDone(null);
    setStep('Préparation');
    try {
      const backup = await createBackup(supabase, { onProgress: setStep });
      downloadBlob(backup.blob, backup.name);
      try {
        localStorage.setItem(LAST_BACKUP_KEY, JSON.stringify({ date: backup.date, problems: backup.problems.length }));
      } catch {
        // Stockage indisponible : l'archive est téléchargée, seule la date n'est pas retenue
      }
      window.dispatchEvent(new Event(EVENT));
      setDone(backup);
    } catch (e) {
      setErr('Sauvegarde impossible : ' + (e?.message || e));
    }
    setStep('');
  }

  return (
    <section className="panel" id="sauvegarde" aria-label="Sauvegarde">
      <div className="panel-head">
        <h2>Sauvegarde</h2>
        <button type="button" className={'btn sm' + (status?.due ? '' : ' ghost')} onClick={run} disabled={Boolean(step)}>
          <Download size={16} /> {step ? 'Sauvegarde en cours…' : 'Tout sauvegarder'}
        </button>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {status && (
          <div className="row" style={{ gap: 8 }}>
            <span>{status.text}</span>
            {status.due && <span className="pill bad"><Alert size={12} /> {status.reminder}</span>}
          </div>
        )}
        <div role="status">
          {step && <span className="save busy">{step}</span>}
          {done && !done.problems.length && (
            <span className="save">
              {done.name} : {plural(done.rows, 'ligne')}, {plural(done.files, 'fichier')}, {fileSize(done.blob.size)}. Vérifiez qu’elle est bien dans vos téléchargements.
            </span>
          )}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        {done?.problems.length > 0 && (
          <div className="err" role="alert">
            <b>Sauvegarde incomplète.</b> L’archive {done.name} est téléchargée, mais il y manque des données :
            <ul style={{ margin: '6px 0 0', paddingLeft: 20, overflowWrap: 'anywhere' }}>
              {done.problems.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        )}
        <p className="note" style={{ margin: 0 }}>
          Une archive ZIP avec toutes vos données (demandes, dossiers, messages) et les fichiers des clients. Les comptes de
          connexion ne sont pas inclus. L’archive contient des données personnelles : rangez-la sur un disque chiffré.
        </p>
      </div>
    </section>
  );
}
