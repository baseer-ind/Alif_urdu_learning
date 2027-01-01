import {describe, expect, it, vi} from 'vitest';
vi.mock('@/lib/pronunciation-overrides.json', () => ({default: {
  'اس': {say: 'اِس'}, 'کوا': {say: 'کوّا', take: 2}, 'ڑ': {voice: 'ur-IN-Chirp3-HD-Charon'}, 'ٹ': {recording: 'native/tay.mp3'}, 'اس@اس نے ایک گھڑا دیکھا۔': {say: 'اُس'},
}}));
import {inContext, libraryFile, narrationOf, textOf} from '@/lib/pronunciation';
import {audioHash} from '@/lib/urdu-tts-content';

describe('pronunciation overrides', () => {
  it('keeps the original file for items without a correction', async () => {
    expect(await libraryFile('پانی')).toBe(`${await audioHash('پانی', 'ur-IN-Chirp3-HD-Algieba@1')}.mp3`);
    expect(await libraryFile('پانی', true)).toBe(`${await audioHash('پانی', 'ur-IN-Chirp3-HD-Algieba@0.8')}.mp3`);
  });
  it('speaks the corrected text under a new file name, leaving the displayed text alone', async () => {
    expect(narrationOf('اس').say).toBe('اِس');
    expect(await libraryFile('اس')).toBe(`${await audioHash('اِس', 'ur-IN-Chirp3-HD-Algieba@1')}.mp3`);
    expect(await libraryFile('کوا')).toBe(`${await audioHash('کوّا', 'ur-IN-Chirp3-HD-Algieba@1#2')}.mp3`);
  });
  it('supports an approved alternative voice or a native-speaker recording for one item', async () => {
    expect(await libraryFile('ڑ')).toBe(`${await audioHash('ڑ', 'ur-IN-Chirp3-HD-Charon@1')}.mp3`);
    expect(await libraryFile('ٹ')).toBe('native/tay.mp3');
  });
  it('reads the same spelling differently in a line that has its own entry', async () => {
    const line = 'اس نے ایک گھڑا دیکھا۔', key = inContext('اس', line);
    expect(key).toBe(`اس@${line}`);
    expect(textOf(key)).toBe('اس');
    expect(narrationOf(key).say).toBe('اُس');
    expect(inContext('اس', 'اس میں کوئی مزا نہیں ہے۔')).toBe('اس'); // other lines use the word entry
    expect(inContext('پانی', line)).toBe('پانی');
  });
});

describe('withheld recordings', () => {
  it('holds back words marked wrong, but not approved corrections or unreviewed words', async () => {
    const {withheld} = await import('@/lib/pronunciation');
    expect(withheld('ہے')).toBe(true);
    expect(withheld('کیا@یہ کیا ہے؟')).toBe(true);
    expect(withheld('اس')).toBe(false); // approved correction
    expect(withheld('ب')).toBe(false); // marked correct
  });
});
