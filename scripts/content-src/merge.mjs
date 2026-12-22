import { writeFileSync } from 'node:fs';
import schuss from './schuss.mjs'; import annahme from './annahme.mjs'; import ueberblick from './ueberblick.mjs'; import dribbling from './dribbling.mjs';
const SECOND = { 't-rette-tinkerbell': ['ueberblick'], 't-weltraum-invasoren': ['ueberblick'], 't-tor-pass-jagd': ['ueberblick'], 't-pirateninseln': ['schuss'], 't-super-mario': ['ueberblick'], 't-einbrecher': ['ueberblick'], 't-el-caos': ['schuss'], 't-letztes-tor-zu': ['schuss'], 't-loeschwasser': [], 't-piratenschiff': ['schuss'] };
const out = [];
for (const [tech, list] of [['schuss', schuss], ['annahme', annahme], ['ueberblick', ueberblick], ['dribbling', dribbling]])
  for (const e of list) out.push({ id: e.id, name: e.name, short: e.short, tech: [tech, ...(SECOND[e.id] || [])], ...e });
writeFileSync('new URL('../../data-src/neu-technik.json', import.meta.url)', JSON.stringify(out, null, 1) + '\n');
console.log(out.length);
