const CHARS_PER_TOKEN = 4; // andaza: tokenizer ki zaroorat nahi
export const DEFAULT_MAX_CHARS = 500 * CHARS_PER_TOKEN;
export const DEFAULT_OVERLAP_CHARS = 50 * CHARS_PER_TOKEN;

export type ChunkOptions = { maxChars?: number; overlapChars?: number };

// Bahut lamba paragraph: pehle sentences mein, phir bhi bada ho toh seedha kaat do
function splitLong(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    if (s.length > max) {
      if (cur) out.push(cur);
      cur = '';
      for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
      continue;
    }
    if (cur && cur.length + 1 + s.length > max) {
      out.push(cur);
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function chunkText(text: string, opts: ChunkOptions = {}): string[] {
  const max = opts.maxChars ?? DEFAULT_MAX_CHARS;
  const overlap = Math.min(opts.overlapChars ?? DEFAULT_OVERLAP_CHARS, Math.floor(max / 2));
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  // 1) Paragraphs; bade paragraphs ko aur todo
  const pieces = clean
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap((p) => (p.length > max ? splitLong(p, max) : [p]));

  // 2) Pieces ko max size tak pack karo
  const base: string[] = [];
  let cur = '';
  for (const p of pieces) {
    if (cur && cur.length + 2 + p.length > max) {
      base.push(cur);
      cur = p;
    } else {
      cur = cur ? `${cur}\n\n${p}` : p;
    }
  }
  if (cur) base.push(cur);

//   // 3) Overlap: har chunk (pehle ko chhodkar) ke aage pichhle chunk ka tail, taaki context na toote
//   return base.map((chunk, i) => {
//     if (i === 0 || overlap === 0) return chunk;
//     const prev = base[i - 1]!;
//     let tail = prev.slice(-overlap);
//     const space = tail.indexOf(' ');
//     if (prev.length > overlap && space > 0) tail = tail.slice(space + 1); // word beech mein na kate
//     return `${tail} ${chunk}`;
//   });
// }


  
  // 3) Overlap: previous chunk ka tail next chunk ke start mein add karo
  return base.map((chunk, i) => {
    if (i === 0 || overlap === 0) return chunk;

    const prev = base[i]!;
    let tail = prev.slice(-overlap);

    // Word ke beech se overlap start na ho
    if (prev.length > overlap) {
      const space = tail.indexOf(' ');
      if (space >= 0) {
        tail = tail.slice(space + 1);
      }
    }

    tail = tail.trim();

    return tail ? `${tail} ${chunk}` : chunk;
  });
}
