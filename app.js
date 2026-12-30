const $=id=>document.getElementById(id),{money}=Story;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const day=s=>new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

function sentence(f){const e=esc;switch(f.form){
  case'Incorporation':return `Company formed by ${e([].concat(f.directors||[]).join(' and '))} with ${money(f.capital_inr||0)} capital`;
  case'Accounts':return `Accounts filed${f.note?' ('+e(f.note.toLowerCase())+')':''}`;
  case'Annual return':return `Annual return: ${e(f.shareholders)} shareholders`;
  case'Share allotment':return `Raised ${money(f.raised_inr||0)} by issuing ${Number(f.shares||0).toLocaleString('en-IN')} shares`;
  case'Loan registered':return `Borrowed ${money(f.amount_inr||0)} from ${e(f.lender)}`;
  case'Loan repaid':return `Repaid ${money(f.amount_inr||0)} to ${e(f.lender)}`;
  case'Director joined':return `${e(f.name)} joined as director`;
  case'Director left':return `${e(f.name)} stopped being a director`;
  default:return e(f.form)}}

function chart(years,key){const max=Math.max(1,...years.map(y=>Math.abs(y[key]||0))),neg=years.some(y=>y[key]<0);
  return years.map(y=>{if(y.missing)return `<li><b>${y.fy}</b><span class="track none">No accounts in file</span><span></span></li>`;
    const v=y[key],w=Math.abs(v)/max*(neg?75:100),zero=neg?25:0;
    return `<li><b>${y.fy}</b><span class="track"><i class="${v<0?'loss':''} ${y.assumed?'guess':''}" style="left:${v<0?Math.max(0,zero-w):zero}%;width:${v<0?Math.min(w,zero):w}%"></i></span><span>${v<0?'Loss ':''}${money(Math.abs(v))}${y.assumed?' *':''}</span></li>`}).join('')}

function render(raw){
  const s=Story.build(raw),have=s.years.filter(y=>!y.missing),last=have.at(-1);
  // Compare from the second year when possible: year one is often only part of a year.
  const base=have.length>2?have[1]:have[0];
  let head='No accounts yet',sub='The filings below show what has happened so far.';
  if(last){const x=base.revenue>0?last.revenue/base.revenue:0;
    head=base!==last&&x>=1.5?`Revenue grew ${x.toFixed(1)} times, to ${money(last.revenue)}`:`Latest revenue: ${money(last.revenue)}`;
    const losses=have.filter(y=>y.profit<0).map(y=>y.fy);
    sub=`In FY ${last.fy} it ${last.profit<0?'lost':'made a profit of'} ${money(Math.abs(last.profit))}.${base!==last?` Growth is measured from FY ${base.fy}.`:''} ${losses.length?'Loss-making years: '+losses.join(', ')+'.':'No loss-making years on file.'}`}
  $('company').textContent=s.company;$('head').textContent=head;$('sub').textContent=sub;$('note').textContent=s.note||'';
  $('flag').textContent=s.issues.length?`${s.issues.length} things to check before relying on this`:'No data problems found';
  $('charts').hidden=!last;
  $('stats').hidden=!last;
  if(last){const card=(k,v,n)=>`<div><dt>${k}</dt><dd>${v}<small>${n}</small></dd></div>`,note=`FY ${last.fy}${last.assumed?', unit assumed':''}`;
    $('stats').innerHTML=card('Latest revenue',money(last.revenue),note)+card(last.profit<0?'Latest loss':'Latest profit',money(Math.abs(last.profit)),note)
    +(last.revenue>0?card(last.profit<0?'Lost on every ₹100 of sales':'Kept from every ₹100 of sales','₹'+(Math.abs(last.profit)/last.revenue*100).toFixed(1),'Profit margin, '+note):'')}
  $('rev').innerHTML=chart(s.years,'revenue');$('pro').innerHTML=chart(s.years,'profit');
  $('star').hidden=!have.some(y=>y.assumed);
  const fys=Object.keys(s.timeline).sort().reverse();
  $('years').innerHTML=fys.map((fy,i)=>`<details ${i<3||fys.length<6?'open':''}><summary>FY ${esc(fy)}</summary><ul>${
    s.timeline[fy].map(f=>`<li class="t-${String(f.form).replace(/\W.*/,'')} ${f.doubt?'doubt':''}">${sentence(f)}${f.summary?`<div>${esc(f.summary)}</div>`:''}<small>${f.doubt?'Date doubtful. Recorded as ':f.form==='Accounts'||f.form==='Annual return'?'Filed ':''}${day(f.filed)}, ${esc(f.id)}</small></li>`).join('')||'<li>Nothing on file for this year</li>'
  }</ul></details>`).join('');
  $('issues').innerHTML=s.issues.slice(0,50).map(i=>`<li><h3>${esc(i.title)}</h3><p>${esc(i.found)}</p><p class="did">${esc(i.did)}</p></li>`).join('')||'<li>Every filing was read as it stands.</li>';
  if(s.issues.length>50)$('issues').innerHTML+=`<li>${s.issues.length-50} more problems are not shown. Check the source file.</li>`;
}
function load(text){const err=$('error');
  try{if(!text.trim())throw Error('The file is empty. Choose a filings JSON file.');
    if(text.length>5e6)throw Error('The file is over 5 MB. Use a smaller one.');
    let raw;try{raw=JSON.parse(text)}catch{throw Error('This is not valid JSON. Check for a missing comma or bracket.')}
    render(raw);err.hidden=true;$('story').hidden=false}
  catch(e){err.textContent=e.message;err.hidden=false;$('story').hidden=true}}
$('file').onchange=async e=>{const f=e.target.files[0];if(f){load(await f.text());$('reset').hidden=false}e.target.value=''};
const sample=()=>fetch('filings.json').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{load(t);$('reset').hidden=true})
  .catch(()=>{$('error').textContent='The sample could not be loaded. Refresh, or open a file.';$('error').hidden=false});
$('reset').onclick=sample;sample();
