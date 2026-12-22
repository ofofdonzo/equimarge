import { buildXlsx } from '@/lib/xlsx.mjs';
import { dossierSheets } from '@/lib/classeurs.mjs';
import { storageName, todayISO } from '@/lib/conformite.mjs';
import { downloadBlob, XLSX_TYPE } from '@/lib/telecharger';

// Classeur Excel du dossier : une feuille par outil, avec filtres automatiques.
export function downloadWorkbook(data, company = '') {
  const today = todayISO();
  downloadBlob(
    new Blob([buildXlsx(dossierSheets(data, today))], { type: XLSX_TYPE }),
    `conformite-${company ? storageName(company).toLowerCase() + '-' : ''}${today}.xlsx`
  );
}
