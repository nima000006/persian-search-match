import test from "node:test";
import assert from "node:assert/strict";
import {normalizeForSearch, searchRanges, type MatchOptions} from "../src/index.ts";
import {findStudents} from "../src/students.ts";

const queries:[string,string[]][]=[
 ["علي",["00107","00431"]],[" علی   اکبری ",["00107"]],["اكبري",["00107"]],
 ["مريم كاظمي",["00218"]],["كيان",["00329"]],["ملک پور",["00329"]],
 ["ملک\u200cپور",["00329"]],["ملکپور",[]],["دانش آموز",["00107"]],
 ["دانش\u200cآموز",["00107"]],["دانش\u00a0آموز",["00107"]],["دانشآموز",[]],
 ["دانش-آموز",[]],["ثبت   نام",["00431"]],["نیم سال",["00431"]],
 ["نرم افزار",["00653"]],["دانشگاه",["00542"]],["خوابگاه مرکزی",["00218"]],
 ["۰۰۲۱۸",["00218"]],["٠٠٢١٨",["00218"]],["00218",["00218"]],
 ["0218",[]],["218",[]],["۰۰۲۱۹",[]],["معماری برق",[]],
 ["کُردی",["00764"]],["کردی",[]],["علوم داده",["00431"]],
 ["عمران",["00218"]],["غذا",["00875"]],["",["00107","00218","00329","00431","00542","00653","00764","00875","00986"]]
];
for(const [query, ids] of queries) test(`synthetic table: ${JSON.stringify(query)}`,()=>assert.deepEqual(findStudents(query).map(x=>x.row.id),ids));

const highlights:[string,string,string[],MatchOptions?][]=[
 ["👩🏼‍💻 علي اکبری","علی",["علي"]],["دانش\u200cآموز مهمان","دانش آموز",["دانش\u200cآموز"]],
 ["آموزش علوم\u200c\u200cداده","علوم داده",["علوم\u200c\u200cداده"]],["کارت  ۰۰۲۱۸","00218",["۰۰۲۱۸"]],
 ["  ۰۰۲۱۸  ","00218",["۰۰۲۱۸"],{mode:"exact"}],["👩🏼‍💻","👩",[]],
 ["e\u0301 e","é",["e\u0301"]],["علي و علی","علی",["علي","علی"]],
 ["CAT-۱۲۳","cat-123",["CAT-۱۲۳"]],["کُرد","ک",[]],["حرف","\u200c",[]]
];
for(const [original, query, expected, options] of highlights) test(`original slices: ${JSON.stringify([original,query])}`,()=>{
 const ranges=searchRanges(original,query,options);
 for (let i=0;i<ranges.length;i++){
  const {start,end}=ranges[i];
  assert(start>=0 && end>start && end<=original.length);
  if(i) assert(ranges[i-1].end<=start);
 }
 assert.deepEqual(ranges.map(({start,end})=>original.slice(start,end)),expected);
});
test("folds only explicit equivalents; no numeric coercion or punctuation removal",()=>{
 assert.equal(normalizeForSearch("   كيان ١۰۲   "), "کیان 102");
 assert.equal(normalizeForSearch("  ۰۰۱-۲  "), "001-2");
});
