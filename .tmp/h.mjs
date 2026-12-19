function fnv(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h}
function canon(x){let s=String(x).trim().toUpperCase().replace(/\s/g,'');if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');s=s.replace(',','.');if(/^-?\d*\.?\d+$/.test(s))s=String(parseFloat(s));return s}
console.log('2812', fnv(`PK01|1|1|${canon('2812')}`));
console.log('A', fnv(`PK01|1|2|${canon('A')}`));
