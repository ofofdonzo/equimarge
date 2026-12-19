// Archive ZIP sans compression ni dépendance : classeurs Excel (lib/xlsx.mjs) et sauvegarde (lib/sauvegarde.mjs).

const enc = new TextEncoder();

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Date au format MS-DOS, en heure locale. Sans date : 1er janvier 1980, pour un contenu qui ne dépend pas de l'heure.
function dosDate(d) {
  if (!d) return { time: 0, day: 0x21 };
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    day: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

// Morceaux de l'archive, dans l'ordre. files : [{ name, data }], où data est un Uint8Array, ou un Blob
// accompagné de sa taille et de son CRC (size, crc) : les gros fichiers restent ainsi hors de la mémoire.
export function zipParts(files, date = null) {
  // Au-delà, il faudrait le format ZIP64 : mieux vaut un refus clair qu'une archive illisible.
  if (files.length >= 0xffff) throw new Error('Archive impossible : plus de 65 000 fichiers.');
  const { time, day } = dosDate(date);
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const size = f.size ?? f.data.length;
    const crc = f.crc ?? crc32(f.data);

    const local = new Uint8Array(30 + name.length);
    const l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true);
    l.setUint16(4, 20, true);
    l.setUint16(6, 0x0800, true); // noms en UTF-8
    l.setUint16(10, time, true);
    l.setUint16(12, day, true);
    l.setUint32(14, crc, true);
    l.setUint32(18, size, true);
    l.setUint32(22, size, true);
    l.setUint16(26, name.length, true);
    local.set(name, 30);
    parts.push(local, f.data);

    const entry = new Uint8Array(46 + name.length);
    const c = new DataView(entry.buffer);
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint16(12, time, true);
    c.setUint16(14, day, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, size, true);
    c.setUint32(24, size, true);
    c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    entry.set(name, 46);
    central.push(entry);

    offset += local.length + size;
  }
  const centralSize = central.reduce((t, e) => t + e.length, 0);
  if (offset + centralSize > 0xffffffff) throw new Error('Archive impossible : plus de 4 Go de fichiers.');
  const end = new Uint8Array(22);
  const e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, centralSize, true);
  e.setUint32(16, offset, true);
  return [...parts, ...central, end];
}

// Archive complète en mémoire (fichiers en Uint8Array seulement)
export function zipStore(files) {
  const all = zipParts(files);
  const out = new Uint8Array(all.reduce((t, p) => t + p.length, 0));
  let pos = 0;
  for (const p of all) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}
