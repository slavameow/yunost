// Спрайты: строки символов, у каждого символа цвет из палитры. Точка — прозрачно.
import { shade } from './draw.js';

const HIM_BODY = ['.hssssh.', '.sesses.', '.ssssss.', '..ssss..', '.oOooOo.', 'oooooooo', 'soooooos', '.oooooo.', '.pppppp.', '.pp..pp.', '.pp..pp.', '.kk..kk.'];
const HER_BODY = ['HHssssHH', 'HsessesH', 'HbssssbH', 'HHssssHH', 'HrrrrrrH', 'HccccccH', 'sccccccs', '.cccccc.', '.cCccCc.', '..l..l..', '..l..l..', '.kk..kk.'];

export const SPRITES = {
  HIM: ['..hhhh..', '.hhhhhh.', ...HIM_BODY],
  HIM_W: ['..aaaa..', '.aaaaaa.', ...HIM_BODY],
  SUIT: ['..hhhh..', '.hhhhhh.', '.hssssh.', '.sesses.', '.ssssss.', '..ssss..', '.nnwwnn.', 'nnnwrnnn', 'snnwrnns', '.nnnrnn.', '.nnnnnn.', '.nn..nn.', '.nn..nn.', '.kk..kk.'],
  HER: ['..HHHH..', '.HHHHHH.', ...HER_BODY],
  HER_W: ['..aaaa..', '.aaaaaa.', ...HER_BODY],
  TREE: ['..gGgg...', '.gggggGg.', 'ggGgggggg', 'gggggGggg', 'gGggggggG', '.ggggGgg.', '..gggggg.', '....t....', '....t....', '...ttt...'],
  PINE: ['....g....', '...gGg...', '..ggggg..', '...ggg...', '..gGggg..', '.ggggggg.', '..ggggg..', '.gGgggGg.', 'ggggggggg', '....t....', '....t....'],
  BARE: ['t...t...t', '.t..t..t.', '..t.t.t..', 't..ttt..t', '.t..t..t.', '..t.t.t..', '...ttt...', '....t....', '....t....', '...ttt...'],
  HOUSE: ['.....RR.....', '...RRRRRR...', '.RRRRRRRRRR.', 'RRRRRRRRRRRR', '.wwwwwwwwww.', '.wyywddwyyw.', '.wyywddwyyw.', '.wwwwddwwww.', 'PPPPPPPPPPPP'],
  SNOWHOUSE: ['.....WW.....', '...WWWWWW...', '.WWRRRRRRWW.', 'WRRRRRRRRRRW', '.wwwwwwwwww.', '.wyywddwyyw.', '.wyywddwyyw.', '.wwwwddwwww.', 'PPPPPPPPPPPP'],
  TRAIN: ['..TTTTTTTTTTTT.', '.TwwTwwTwwTwwTT', '.TwwTwwTwwTwwTT', '.TTTTTTTTTTTTTT', '.rrrrrrrrrrrrrr', '..k..k....k..k.'],
  LAMP: ['.yyy.', 'yYYYy', '.yyy.', '..k..', '..k..', '..k..', '..k..', '..k..', '..k..', '.kkk.'],
  HEART: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  CLOUD: ['....cccc........', '..ccCCCCcc.ccc..', '.cCCCCCCCCcCCCc.', 'cCCCCCCCCCCCCCCc', '.cccccccccccccc.'],
  SIGN: ['bbbbbbb', 'bBBBBBb', 'bbbbbbb', '...t...', '...t...', '...t...'],
  ARROW: ['w...', 'ww..', 'www.', 'wwww', 'www.', 'ww..', 'w...'],
  ARROW_D: ['wwwwwww', '.wwwww.', '..www..', '...w...'],
  PLAY: ['w....', 'www..', 'wwww.', 'wwwww', 'wwww.', 'www..', 'w....'],
  PAUSE: ['ww.ww', 'ww.ww', 'ww.ww', 'ww.ww', 'ww.ww', 'ww.ww', 'ww.ww'],
  PUNCH: ['..kkkkk..', '.kkkkkkk.', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', '.kkkkkkk.', '..kkkkk..'],
  ENV: ['wwwwwwwwwwwwwwww', 'wWwwwwwwwwwwwwWw', 'wwWwwwwwwwwwwWww', 'wwwWwwwwwwwwWwww', 'wwwwWwwwwwwWwwww', 'wwwwwWwrrwWwwwww', 'wwwwwwWrrWwwwwww', 'wwwwwwwWWwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww'],
  LOCK: ['.kkk.', 'k...k', 'k...k', 'kkkkk', 'kk.kk', 'kkkkk'],
  SPEAKER: ['...w.....', '..ww..w..', 'wwww...w.', 'wwww.w.w.', 'wwww...w.', '..ww..w..', '...w.....'],
  MUTED: ['...w.....', '..ww.....', 'wwww.w.w.', 'wwww..w..', 'wwww.w.w.', '..ww.....', '...w.....'],
};

export const PALETTES = {
  HIM: { h: '#2b2233', s: '#f2c9a5', e: '#241d3a', o: '#3f6f5a', O: '#2f5646', p: '#2f3550', k: '#15151f' },
  SUIT: { h: '#2b2233', s: '#f2c9a5', e: '#241d3a', n: '#27304d', w: '#f4f4f4', r: '#c8463d', k: '#15151f' },
  HER: { H: '#7a4a2c', s: '#f2c9a5', e: '#241d3a', b: '#f29c9c', r: '#d9473f', c: '#efe2c4', C: '#cdb88f', l: '#3a3156', k: '#15151f' },
  SUMMER: { g: '#3f8a48', G: '#6fbf5e', t: '#6b4a2f' },
  YELLOW: { g: '#9aa63c', G: '#e0c64a', t: '#6b4a2f' },
  ORANGE: { g: '#c8642d', G: '#f2a541', t: '#5e3f2a' },
  RED: { g: '#9e3a2c', G: '#e0693f', t: '#5e3f2a' },
  PINE: { g: '#2f5d50', G: '#3f7a66', t: '#5a3d2b' },
  SNOWPINE: { g: '#2f5d50', G: '#f2f6ff', t: '#5a3d2b' },
  BARE: { t: '#5a463a' },
  HOUSE: { R: '#c8463d', w: '#f4ead5', y: '#ffd36e', d: '#6b4a2f', P: '#8a8fa8', W: '#f2f6ff' },
  TRAIN: { T: '#1f6f78', w: '#ffe9a8', r: '#c8463d', k: '#15151f' },
  LAMP: { y: '#ffd36e', Y: '#fff6d8', k: '#2a2340' },
  HEART: { r: '#ff6b5a', R: '#ffd0c8' },
  HEART_W: { r: '#ffffff', R: '#ffe0da' },
  CLOUD: { c: '#3e4470', C: '#56608f' },
  SIGN: { b: '#8a5a3a', B: '#c9925a', t: '#6b4a2f' },
  ARROW: { w: '#ffffff' },
  ARROW_D: { w: '#241d3a' },
  INK: { w: '#241d3a' },
  PLAY: { w: '#ffffff' },
  PUNCH: { k: '#141633' },
  ENV: { w: '#fbf3e2', W: '#c9b99a', r: '#ff6b5a' },
  LOCK: { k: '#8c86b4' },
  ICON: { w: '#fff6e0' },
};

export function characterPalettes(looks) {
  const HIM = { ...PALETTES.HIM };
  const SUIT = { ...PALETTES.SUIT };
  const HER = { ...PALETTES.HER };
  const him = looks?.him ?? {};
  const her = looks?.her ?? {};
  if (him.hair) { HIM.h = him.hair; SUIT.h = him.hair; }
  if (him.skin) { HIM.s = him.skin; SUIT.s = him.skin; }
  if (him.top) { HIM.o = him.top; HIM.O = shade(him.top, 0.78); }
  if (him.pants) HIM.p = him.pants;
  if (her.hair) HER.H = her.hair;
  if (her.skin) HER.s = her.skin;
  if (her.scarf) HER.r = her.scarf;
  if (her.coat) { HER.c = her.coat; HER.C = shade(her.coat, 0.85); }
  return { HIM, SUIT, HER };
}

// Одежда по сезону: лето — футболка и платье, осень — худи и пальто, зима — шапки.
export function characters(season, looks) {
  const p = characterPalettes(looks);
  switch (season) {
    case 'summer':
      return {
        him: SPRITES.HIM, her: SPRITES.HER,
        himPal: { ...p.HIM, o: '#f4ead5', O: '#d6c7a6' },
        herPal: { ...p.HER, c: '#ff9a8c', C: '#e8786c', r: '#ff9a8c', l: p.HER.s },
      };
    case 'suit':
      return { him: SPRITES.SUIT, her: SPRITES.HER, himPal: p.SUIT, herPal: p.HER };
    case 'winter':
      return {
        him: SPRITES.HIM_W, her: SPRITES.HER_W,
        himPal: { ...p.HIM, a: '#c8463d', o: '#3a3156', O: '#2a2342' },
        herPal: { ...p.HER, a: p.HER.r },
      };
    default:
      return { him: SPRITES.HIM, her: SPRITES.HER, himPal: p.HIM, herPal: p.HER };
  }
}
