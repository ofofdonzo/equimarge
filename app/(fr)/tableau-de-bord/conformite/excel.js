import { buildXlsx } from '@/lib/xlsx.mjs';
import { dossierSheets } from '@/lib/classeurs.mjs';
import { storageName, todayISO } from '@/lib/conformite.mjs';
import { downloadBlob, XLSX_TYPE } from '@/lib/telecharger';

// Classeur Excel du dossier : une feuille par outil, avec filtres automatiques.
// t : textes dans la langue de la page (voir Workspace.jsx) ; le poste de travail exporte en français.
export function downloadWorkbook(t, data, company = '') {
  const today = todayISO();
  downloadBlob(
    new Blob([buildXlsx(dossierSheets(t, data, today))], { type: XLSX_TYPE }),
    `${t.excel.file}-${company ? storageName(company).toLowerCase() + '-' : ''}${today}.xlsx`
  );
}
