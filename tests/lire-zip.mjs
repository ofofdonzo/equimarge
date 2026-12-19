import assert from 'node:assert/strict';
import { crc32 } from '../lib/zip.mjs';

// Lit une archive ZIP non compressée (répertoire central) : { nom: octets }. Le CRC de chaque fichier est vérifié.
export function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  assert.equal(v.getUint32(end, true), 0x06054b50, 'fin de répertoire central');
  const count = v.getUint16(end + 10, true);
  let p = v.getUint32(end + 16, true);
  const files = {};
  for (let i = 0; i < count; i++) {
    assert.equal(v.getUint32(p, true), 0x02014b50);
    const size = v.getUint32(p + 24, true);
    const nameLen = v.getUint16(p + 28, true);
    const offset = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen));
    const localNameLen = v.getUint16(offset + 26, true);
    const data = bytes.subarray(offset + 30 + localNameLen, offset + 30 + localNameLen + size);
    assert.equal(crc32(data), v.getUint32(p + 16, true), `CRC de ${name}`);
    files[name] = data;
    p += 46 + nameLen;
  }
  return files;
}

// Même chose, avec le contenu en texte (BOM compris)
export function readZip(bytes) {
  const text = new TextDecoder('utf-8', { ignoreBOM: true });
  return Object.fromEntries(Object.entries(unzip(bytes)).map(([name, data]) => [name, text.decode(data)]));
}
