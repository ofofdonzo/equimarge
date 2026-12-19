// Propose un fichier créé dans le navigateur au téléchargement.
export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Une grosse archive met du temps à s'écrire sur le disque : on garde son adresse une minute.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
