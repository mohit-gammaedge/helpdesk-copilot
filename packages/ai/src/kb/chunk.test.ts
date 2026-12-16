import { describe, expect, it } from 'vitest';
import { chunkText } from './chunk.js';

const para = (n: number) => `Paragraph ${n}. ` + 'word '.repeat(60).trim(); // ~310 chars

describe('chunkText', () => {
  it('returns [] for empty text', () => {
    expect(chunkText('   \n  ')).toEqual([]);
  });

  it('keeps a short article as one chunk', () => {
    expect(chunkText('How to reset your password.\n\nOpen Settings.')).toHaveLength(1);
  });

  it('splits long text into several chunks that respect the size limit', () => {
    const text = Array.from({ length: 6 }, (_, i) => para(i + 1)).join('\n\n');
    const chunks = chunkText(text, { maxChars: 700, overlapChars: 100 });

    expect(chunks).toHaveLength(3);
    for (const c of chunks) {
      expect(c.length).toBeGreaterThan(0);
      expect(c.length).toBeLessThanOrEqual(700 + 100 + 1); // max + overlap + joiner
    }
  });

  it('starts every chunk after the first with the tail of the previous one', () => {
    const text = Array.from({ length: 6 }, (_, i) => para(i + 1)).join('\n\n');
    const chunks = chunkText(text, { maxChars: 700, overlapChars: 100 });

    expect(chunks[0]!.startsWith('Paragraph 1.')).toBe(true);
    expect(chunks[1]!.startsWith('word')).toBe(true); // overlap, Paragraph 3 se pehle
    expect(chunks[1]!).toContain('Paragraph 3.');
  });

  it('splits one huge paragraph that has no blank lines', () => {
    const chunks = chunkText('a'.repeat(5000), { maxChars: 1000, overlapChars: 100 });
    expect(chunks.length).toBeGreaterThanOrEqual(5);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(1101);
  });

  it('works with the default ~500 token size', () => {
    const text = Array.from({ length: 20 }, (_, i) => para(i + 1)).join('\n\n');
    const chunks = chunkText(text);
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(2000 + 200 + 1);
  });
});