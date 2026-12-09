import {normalizeForSearch, searchRanges} from "./index.ts";
export const students = [
 {id:"00107",name:"علی اکبری",program:"مهندسی کامپیوتر",service:"دانش‌آموز مهمان"},
 {id:"00218",name:"مریم کاظمی",program:"مهندسی عمران",service:"خوابگاه مرکزی"},
 {id:"00329",name:"کیان ملک‌پور",program:"طراحی صنعتی",service:"کارت دانشجویی"},
 {id:"00431",name:"رضا علیزاده",program:"علوم داده",service:"ثبت‌نام نیم‌سال"},
 {id:"00542",name:"زهرا حسینی",program:"معماری",service:"دانشگاه آزاد"},
 {id:"00653",name:"سارا بهرامی",program:"مهندسی نرم‌افزار",service:"پرداخت شهریه"},
 {id:"00764",name:"آرمان کُردی",program:"مهندسی برق",service:"پیگیری درخواست"},
 {id:"00875",name:"نرگس یوسفی",program:"زبان انگلیسی",service:"رزرو غذا"},
 {id:"00986",name:"امین کریمی",program:"مدیریت مالی",service:"وام دانشجویی"},
] as const;

export function findStudents(query: string) {
 const normalized = normalizeForSearch(query);
 return students.flatMap(row => {
   const cells = {
     id:searchRanges(row.id,query,{mode:"exact"}), name:searchRanges(row.name,query),
     program:searchRanges(row.program,query), service:searchRanges(row.service,query)
   };
   return !normalized || Object.values(cells).some(ranges => ranges.length) ? [{row,cells}] : [];
 });
}
