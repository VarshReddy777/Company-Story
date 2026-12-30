// Pure data logic: raw JSON in, clean story out. No DOM here.
(function(root){
const UNIT={rupees:1,lakhs:1e5,crores:1e7};
const money=n=>{const a=Math.abs(n),s=n<0?'−':'',f=(v,d)=>v.toLocaleString('en-IN',{maximumFractionDigits:d});
  return s+'₹'+(a>=1e7?f(a/1e7,2)+' crore':a>=1e5?f(a/1e5,2)+' lakh':f(a,0))};
function date(s){let m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s),y,mo,d;
  if(m)[,y,mo,d]=m;else if(m=/^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s))[,d,mo,y]=m;else return null;
  const iso=`${y}-${mo}-${d}`,t=new Date(iso);return !isNaN(t)&&t.toISOString().slice(0,10)===iso?iso:null}
const fyOf=iso=>{const y=+iso.slice(0,4)-(+iso.slice(5,7)<4);return y+'-'+String(y+1).slice(2)};

function build(raw){
  if(!raw||!Array.isArray(raw.filings))throw Error('The file needs a "filings" list.');
  if(!raw.filings.length)throw Error('The filings list is empty, so there is no story to tell yet.');
  if(raw.filings.length>5000)throw Error('This file has more than 5,000 filings. Split it and try again.');
  const issues=[],seen=new Map(),list=[];
  const issue=(title,found,did,fy)=>issues.push({title,found,did,fy});
  for(const r of raw.filings){
    if(!r||typeof r.form!=='string'){issue('Unreadable entry','An entry has no form type.','Left it out.');continue}
    const filed=date(r.filed);
    if(!filed){issue('Unreadable date',`${r.id}: “${r.filed}” is not a valid date.`,'Left this filing out.');continue}
    if(filed!==r.filed)issue('Date written differently',`${r.id} uses ${r.filed}.`,'Read it as day/month/year.',r.financial_year||fyOf(filed));
    const f={...r,filed};
    if(!/^\d{4}-\d\d$/.test(f.financial_year)&&f.form!=='Accounts')f.financial_year=null;
    const key=JSON.stringify(f,Object.keys(f).sort());
    if(seen.has(key)){issue('Same filing listed twice',`${r.id} appears more than once with identical details.`,'Counted it once.',r.financial_year||fyOf(filed));continue}
    seen.set(key,1);list.push(f);
  }
  list.sort((a,b)=>a.filed.localeCompare(b.filed));

  const acc={};
  for(const f of list.filter(f=>f.form==='Accounts')){
    const u=UNIT[f.unit];
    if(!u||!Number.isFinite(f.revenue)||!Number.isFinite(f.profit)||!/^\d{4}-\d\d$/.test(f.financial_year)){
      issue('Accounts could not be read',`${f.id} has a missing or unknown year, unit or figure.`,'Left it out of the charts.');continue}
    const old=acc[f.financial_year];
    const row={fy:f.financial_year,id:f.id,revenue:f.revenue*u,profit:f.profit*u,src:f};
    if(old){row.revised=old;
      issue('Accounts filed twice for one year',`FY ${row.fy}: revenue changed from ${money(old.revenue)} to ${money(row.revenue)}, profit from ${money(old.profit)} to ${money(row.profit)}.`,'Used the later filing and kept the earlier figures visible.',row.fy)}
    acc[row.fy]=row;
  }
  const rows=Object.values(acc).sort((a,b)=>a.fy.localeCompare(b.fy));

  // A year ~100x smaller than both neighbours is almost certainly the wrong unit.
  rows.forEach((r,i)=>{const p=rows[i-1],n=rows[i+1];if(!p||!n)return;
    const mid=Math.sqrt(p.revenue*n.revenue),fixed=r.revenue*100;
    if(mid>0&&r.revenue<mid/20&&fixed>mid/3&&fixed<mid*3){
      issue('Unit looks wrong',`FY ${r.fy} says revenue was ${money(r.revenue)}, about 1% of the years around it.`,`Assumed crore was meant, not lakh: ${money(fixed)}. Please confirm against the original document.`,r.fy);
      r.revenue=fixed;r.profit*=100;r.assumed=true}});

  const figures=(rev,pro)=>`Revenue ${money(rev)}, ${pro<0?'loss':'profit'} ${money(Math.abs(pro))}`;
  for(const r of rows){
    r.src.summary=figures(r.revenue,r.profit)+(r.assumed?' (unit assumed)':'');
    for(let o=r.revised;o;o=o.revised)o.src.summary='Later replaced. '+figures(o.revenue,o.profit);
  }

  const years=[];
  if(rows.length){const a=+rows[0].fy.slice(0,4),b=+rows.at(-1).fy.slice(0,4);
    for(let y=a;y<=b&&y-a<200;y++){const fy=y+'-'+String(y+1).slice(2);years.push(acc[fy]||{fy,missing:true});
      if(!acc[fy])issue('A year of accounts is missing',`No accounts for FY ${fy} in this file.`,'Left a visible gap. Nothing was estimated.',fy)}}

  const nice=iso=>new Date(iso).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const num=id=>+String(id).replace(/\D/g,'');
  const byId=[...list].sort((a,b)=>num(a.id)-num(b.id)),loans=list.filter(x=>x.form==='Loan registered');
  for(const f of list.filter(f=>f.form==='Loan repaid')){
    const same=loans.filter(x=>x.lender===f.lender&&x.amount_inr===f.amount_inr);
    if(same.some(x=>x.filed<=f.filed))continue;
    const i=byId.indexOf(f),p=byId[i-1],n=byId[i+1];
    f.doubt=true;
    let hint='';
    if(p&&n&&(f.filed<p.filed||f.filed>n.filed)){f.place=fyOf(n.filed);hint=` Its filing number sits between filings dated ${nice(p.filed)} and ${nice(n.filed)}, so the date may be a typing error.`}
    issue('Loan repaid before it was registered',`${f.id} is dated ${nice(f.filed)}, with no earlier loan from ${f.lender} to repay.${hint}`,'Kept the recorded date and marked it doubtful. Check the lender’s closure letter.',f.place||fyOf(f.filed));
  }

  const timeline={};
  for(const f of list){const fy=f.financial_year||f.place||fyOf(f.filed);(timeline[fy]=timeline[fy]||[]).push(f)}
  for(const y of years)timeline[y.fy]=timeline[y.fy]||[];

  const noReturn=years.filter(y=>!(timeline[y.fy]||[]).some(f=>f.form==='Annual return')).map(y=>y.fy);
  if(noReturn.length)issue('Annual returns not in this file',`None for FY ${noReturn.join(', ')}.`,'Reported as absent from this data, not as a company default. Check the MCA record.');

  return{company:String(raw.company||'Unnamed company'),note:raw.note,years,timeline,issues};
}
const api={build,money,date,fyOf};
typeof module!=='undefined'?module.exports=api:root.Story=api;
})(this);
