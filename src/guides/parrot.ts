import { clean, S, type Say } from './follow';

/** PARROT: three checks before a video goes up. The line finder only looks for worn-out phrases, and for lines with no number and no name. */
export const WORN = ['changed forever', 'changed everything', 'would change everything', 'change the world', 'changed the world', 'ever be the same', 'people never notice', 'nobody talks about', "in today's world", 'fast-paced world', 'since the dawn of', 'throughout history', 'for centuries', 'little did', 'the rest is history', 'game changer', 'game-changer', 'revolutionized', 'revolutionised', 'stood the test of time', 'a testament to', 'rich history', 'have you ever wondered', "let's dive in", 'dive deep', 'deep dive', 'delve', 'buckle up', 'imagine a world', 'what if i told you', 'the answer may surprise you', 'might surprise you', 'will shock you', 'the untold story', 'shaped the world', 'shaped history', 'more than just a', "isn't just a", 'not just a', 'in this video', 'welcome back', 'without further ado', 'fascinating', 'incredible journey', 'left an indelible', 'a symbol of', 'played a crucial role', 'played a vital role'];
const FOREVER = /\bchanged?\b.{1,40}\bforever\b/;
export type Line = { t: string; why: 'worn' | 'plain' | ''; hit?: string };
export function readLines(text: string): Line[] {
  const parts = text.replace(/\u2019/g, "'").replace(/\s+/g, ' ').match(/[^.!?]+(?:[.!?]+["')]*|$)/g) || [];
  return parts.map((x) => x.trim()).filter((x) => /[a-z]/i.test(x)).map((t) => {
    const low = t.toLowerCase();
    const hit = WORN.find((w) => low.includes(w)) || low.match(FOREVER)?.[0];
    if (hit) return { t, why: 'worn', hit };
    const words = t.split(' ');
    const named = words.slice(1).some((w) => /^["'(]*[A-Z][a-z]/.test(w)) || /\d/.test(t);
    return { t, why: !named && words.length >= 9 ? 'plain' : '' };
  });
}
export type Post = { script: string; ear: '' | 'robot' | 'person'; thing: string; same: '' | 'yes' | 'no'; only: string };
export const NO_POST: Post = { script: '', ear: '', thing: '', same: '', only: '' };
export const worn = (p: Post) => readLines(p.script).filter((l) => l.why === 'worn');
export function readPost(p: Post): Say {
  if (!p.ear) return S('wait', 'Start with the voice', 'Play 30 seconds to somebody with their eyes shut.');
  if (p.ear === 'robot') return S('bad', "Don't post it yet", '**Change the voice first.** Read it yourself on your phone, or try another voice, then ask them again.');
  if (clean(p.thing).split(' ').length < 4) return S('wait', 'Now one real thing', "Something you found, not something Claude told you. A whole sentence.");
  if (!clean(p.script)) return S('wait', 'Paste your script in', 'It looks for the lines that could be in anybody\'s video.');
  const n = worn(p).length;
  if (n) return S('bad', n === 1 ? 'One line to change' : `${n} lines to change`, 'They\'re marked above. **Swap each one for something only your video says.**');
  if (!p.same) return S('wait', 'Now your last three videos', "Are they the same video with a new title?");
  if (p.same === 'yes') return S('bad', "That's the one to fix", "**Change the story, not just the title.** Same music and same pictures every time is YouTube's own example.");
  if (clean(p.only).split(' ').length < 4) return S('wait', 'Prove it', "What will they only find out in this one? A whole sentence.");
  return S('ok', "You've done all four", "**It's yours now, so post it.** Nobody can promise you a channel's safe, but this isn't the same video as everybody else's.");
}
export const postNotes = (p: Post) => [`EYES SHUT: ${p.ear === 'person' ? 'sounded like a person' : p.ear === 'robot' ? 'sounded like a robot' : '?'}`, `ONE REAL THING: ${clean(p.thing) || '?'}`, `LINES TO CHANGE: ${worn(p).length || 'none found'}`, ...worn(p).map((l) => `- ${l.t}`), `ONLY IN THIS VIDEO: ${clean(p.only) || '?'}`].join('\n');
export const postAsk = (p: Post) => `Here's my script:\n\n${p.script.trim() || '[paste your script]'}\n\nHere's one real thing I found: ${clean(p.thing) || '[your real thing]'}\n\nWhich lines could be in anybody's video? Rewrite them with what I gave you.\n\nShow me the old line, then the new one. If you'd need a fact I haven't given you, don't make it up. Ask me for it.`;
