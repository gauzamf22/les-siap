import { parse } from 'node-html-parser';
import fs from 'node:fs';
const s=fs.readFileSync('Modul UTBK 2027- Les SIAP UTBK (1).html','utf8');
const root=parse(s);
const sec=root.querySelectorAll('section.bab').filter(x=>x.getAttribute('data-bab')==='PK01').sort((a,b)=>b.querySelectorAll('.soal').length-a.querySelectorAll('.soal').length)[0];
console.log('soal', sec.querySelectorAll('.soal').length);
const paket=sec.querySelectorAll('.paket')[0];
const el=paket.querySelectorAll('.soal')[0];
console.log('attrs', el.attributes, 'kh=', JSON.stringify(el.getAttribute('data-kh')));
