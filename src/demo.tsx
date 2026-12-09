import {Fragment,useMemo,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {normalizeForSearch,type MatchRange} from "./index.ts";
import {findStudents,students} from "./students.ts";

const examples=[
 {query:"علي",label:"حرف عربی"},
 {query:"دانش آموز",label:"بدون نیم‌فاصله"},
 {query:"۰۰۲۱۸",label:"شماره با ارقام فارسی"},
 {query:"دانشآموز",label:"بدون مرز واژه"},
];
function Highlight({value,ranges}:{value:string;ranges:MatchRange[]}) {
 let index=0;
 return <>{ranges.map(({start,end})=>{
   const prefix=value.slice(index,start); index=end;
   return <Fragment key={start}>{prefix}<mark>{value.slice(start,end)}</mark></Fragment>;
 })}{value.slice(index)}</>;
}
function App(){
 const [query,setQuery]=useState("");
 const input=useRef<HTMLInputElement>(null);
 const matches=useMemo(()=>findStudents(query),[query]);
 const displayNumber=(n:number)=>n.toLocaleString("fa-IR");
 const normalized=normalizeForSearch(query);
 function setAndFocus(value:string){setQuery(value);input.current?.focus()}
 return <main>
   <header className="top"><div className="brand"><span aria-hidden="true">↔</span><b dir="ltr" lang="en">Persian Search Match</b></div><div className="pill"><i/> آفلاین · دادهٔ ساختگی</div></header>
   <section className="intro">
     <p className="eyebrow">آزمایشگاه کیفیت رابط کاربری <span> / </span> نسخهٔ ۰٫۱</p>
     <h1>جست‌وجوی فارسی،<br/><em>بدون تغییر متن اصلی</em></h1>
     <p>شکل عربی و فارسی بعضی حروف، ارقام و نیم‌فاصله را مقایسه کنید. نتیجه با حروف اصلی خودِ داده هایلایت می‌شود.</p>
   </section>
   <section className="panel" aria-labelledby="demo-title">
     <div className="panel-head"><div><p className="eyebrow">محیط آزمایشی</p><h2 id="demo-title">فهرست دانشجویان</h2></div><div aria-live="polite" className="count">{displayNumber(matches.length)} از {displayNumber(students.length)} رکورد</div></div>
     <label htmlFor="query">جست‌وجو در جدول</label>
     <div className="field"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="text" id="query" ref={input} value={query} onChange={e=>setQuery(e.currentTarget.value)} placeholder="نام، رشته، خدمت یا شمارهٔ دانشجویی" autoComplete="off" dir="auto"/>{query&&<button className="clear" type="button" onClick={()=>setAndFocus("")}>پاک کردن</button>}</div>
     <div className="examples"><span>نمونه‌ها:</span>{examples.map(e=><button type="button" key={e.query} aria-pressed={query===e.query} onClick={()=>setAndFocus(e.query)}>{e.label}</button>)}</div>
     <p className="normal">کلید جست‌وجو: {normalized?<code dir="auto">{normalized}</code>:<span>هنوز عبارتی وارد نشده</span>}</p>
     <div className="table-wrap" tabIndex={0} role="region" aria-label="جدول نتایج، قابل پیمایش افقی">
      <table><caption className="sr-only">نتایج جست‌وجوی دانشجویان ساختگی</caption><thead><tr><th scope="col">نام دانشجو</th><th scope="col">شماره</th><th scope="col">رشته</th><th scope="col">خدمت</th></tr></thead>
      <tbody>{matches.length?matches.map(({row,cells})=><tr key={row.id}><th scope="row"><Highlight value={row.name} ranges={cells.name}/></th><td><bdi className="number"><Highlight value={row.id} ranges={cells.id}/></bdi></td><td><Highlight value={row.program} ranges={cells.program}/></td><td><Highlight value={row.service} ranges={cells.service}/></td></tr>):<tr><td colSpan={4}><p className="empty">نتیجه‌ای نیست. فاصله یا شکل دیگری از عبارت را امتحان کنید.</p></td></tr>}</tbody></table>
     </div>
   </section>
   <footer><span>متن اصلی دست‌نخورده می‌ماند</span><span>شناسه‌ها دقیق مقایسه می‌شوند</span><span>شباهت املایی حدس زده نمی‌شود</span></footer>
 </main>;
}
createRoot(document.getElementById("root")!).render(<App/>);
