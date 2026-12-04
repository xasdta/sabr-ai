const D = [
 { q:"Why did our Q3 net margin drop in the Midwest region? Flag any product lines below our 30% target.",
   bs:"MySQL orders_db.tbl_ord_hdr + SQL Server finance_db.gl_post_v2",
   bo:"“Orders are in MySQL and ledger costs are in SQL Server, so I can’t query both at once. Columns AMT_1 and NET_VAL_B aren’t defined, and scanning 18M rows timed out on your production database.”",
   bw:"✗ Disjointed databases · undefined columns · row-by-row scan on production",
   gs:"Mapped catalog + analytical store (MySQL & SQL Server unified)",
   go:"“Midwest Q3 net margin fell 2.42 points (36.80% → 34.38%). The two drivers were cold-chain freight surcharges (ADJ_CD=7) on product line BIO-400 and tier-3 discounts.”",
   ga:"✓ 18.4M rows scanned in 42 ms · Agent opened a pricing review for 3 contracts below 30%" },
 { q:"Which accounts renewing next quarter had a 25%+ usage drop in the last 30 days? Start the account-save workflow.",
   bs:"PostgreSQL billing_db.sub_hist + MySQL app_prod.user_events",
   bo:"“I can’t join the subscription table with 90M event rows without timing out. CUST_NO (integer) doesn’t match WORKSPACE_UID (string), and STAT_FLG = 2 isn’t documented.”",
   bw:"✗ Mismatched IDs · undocumented status codes · 90M-row scan on production",
   gs:"Bridged CUST_NO ↔ WORKSPACE_UID · usage events streamed into the analytical store",
   go:"“3 accounts ($1.84M combined ARR) renewing in the next 60 days are down 29–34% on seats, logins or API calls.”",
   ga:"✓ 90M events scanned in 65 ms · Agent sent retention briefs to all 3 account owners" },
 { q:"Compare open orders with warehouse stock and draft purchase orders for items at risk of running out.",
   bs:"MySQL ecom_db.open_orders + SQL Server wms_db.wh_stk_bal",
   bo:"“Warehouse columns QTY_A, QTY_B and QTY_R aren’t defined, and open orders in MySQL can’t be compared with supplier lead times.”",
   bw:"✗ Undefined quantity columns · isolated databases · no action layer",
   gs:"Defined QTY_A − QTY_R = sellable stock · orders + warehouse joined",
   go:"“14 fast-moving SKUs across 2 warehouses have less stock than their supplier lead time ($940K order exposure).”",
   ga:"✓ Agent drafted 14 purchase orders for one-click manager approval" },
 { q:"Give every department head self-serve access to their KPIs and compile the monthly executive variance report.",
   bs:"SQL Server FIN_GL + PostgreSQL SLS_PIPE + MySQL APP_METRICS",
   bo:"“Each department uses different calendars, account IDs and revenue formulas. Direct AI access could expose restricted payroll and finance columns and overload production.”",
   bw:"✗ Conflicting formulas · no column-level security · production overload risk",
   gs:"Official KPI formulas locked · role-based column security · analytical store",
   go:"“October recognized revenue was $4.86M (+18.4% YoY, $112K above budget), and operating profit was $1.28M (26.4% margin).”",
   ga:"✓ Report compiled automatically · each department head sees only their permitted data" },
 { q:"Summarize this vendor contract and flag unusual indemnity terms. It contains customer names and pricing.",
   bl:"Using a public AI API directly", bp:"No control or visibility", gp:"Private & measured",
   bs:"Public AI API · shared, third-party infrastructure",
   bo:"“A summary came back, but the full contract left your network. You can’t confirm what was retained or which model version answered, and this month’s AI invoice came in 2.3× forecast with no breakdown by team.”",
   bw:"✗ Data left your boundary · no audit trail · no budget by team",
   gs:"Sabr private endpoint · policy route: Legal → private model",
   go:"“3 unusual indemnity clauses flagged (sections 9.2, 11.4 and 14.1). The contract never left your boundary, and the request, model version and user are in the audit log.”",
   ga:"✓ Answered in 1.8 s on a private endpoint · Legal’s budget 41% used, alert at 80%" }
];
const $=id=>document.getElementById(id);
function show(i){const d=D[i];document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.i==i?'true':'false'));
 $('d-q').textContent=d.q;$('d-bs').textContent=d.bs;$('d-bo').textContent=d.bo;$('d-bw').textContent=d.bw;
 $('d-gs').textContent=d.gs;$('d-go').textContent=d.go;$('d-ga').textContent=d.ga;
 $('d-bl').textContent=d.bl||'Without Sabr AI';$('d-bp').textContent=d.bp||'Fails or times out';$('d-gp').textContent=d.gp||'Accurate & automated';}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>show(+t.dataset.i)));show(0);
// Audit form: saves the request via /api/lead; falls back to a pre-filled email if that fails
const form=document.querySelector('.form');
form.addEventListener('submit',async e=>{
 e.preventDefault();
 const f=form.elements,v=n=>f[n].value.trim(),btn=form.querySelector('button'),note=form.querySelector('.form-note');
 const data={name:v('name'),email:v('email'),company:v('company'),role:v('role'),data:v('data'),start:f.start.selectedOptions[0].text,goal:v('goal'),website:v('website')};
 btn.disabled=true;btn.textContent='Sending…';
 try{
  const res=await fetch('/api/lead',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
  const out=await res.json().catch(()=>({}));
  if(res.status===400){note.textContent=out.error||'Please check the form and try again.';btn.disabled=false;btn.textContent='Request a consultation';return;}
  if(!res.ok)throw new Error(out.error);
  form.innerHTML='<h3>Thank you, '+data.name.split(' ')[0].replace(/[<>&"]/g,'')+'. Your request is in.</h3><p class="form-done">A Senior Partner at Sabr Systems will email <b></b> to schedule your call. Questions in the meantime: intake@sabrsystems.com</p>';
  form.querySelector('.form-done b').textContent=data.email;
 }catch{
  const body=['Name: '+data.name,'Work email: '+data.email,'Company: '+data.company,'Role: '+data.role,'Starting point: '+data.start,'Where we are today: '+data.data,'','What we want AI to do:',data.goal].join('\n');
  window.location.href='mailto:intake@sabrsystems.com?subject='+encodeURIComponent('Sabr AI consultation request: '+data.company)+'&body='+encodeURIComponent(body);
  note.textContent='We couldn’t send that automatically, so your email app should open with your details filled in. You can also email intake@sabrsystems.com directly.';
  btn.disabled=false;btn.textContent='Request a consultation';
 }
});

// Engagement and path buttons pre-select the matching starting point in the form
document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>{const s=form.elements.start;if(s)s.value=a.dataset.pick;}));
{const p=new URLSearchParams(location.search).get('start'),s=form.elements.start;if(p&&[...s.options].some(o=>o.value===p))s.value=p;}

// Five stages: one panel at a time (all panels stay visible without JavaScript)
{
  const steps=[...document.querySelectorAll('.step')],panels=steps.map(b=>document.getElementById(b.getAttribute('aria-controls')));
  const pick=i=>{steps.forEach((b,j)=>{b.setAttribute('aria-selected',i===j?'true':'false');b.tabIndex=i===j?0:-1;panels[j].hidden=i!==j;});};
  steps.forEach((b,i)=>{b.addEventListener('click',()=>pick(i));b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const n=(i+d+steps.length)%steps.length;pick(n);steps[n].focus();e.preventDefault();}});});
  if(steps.length)pick(0);
}

// Hero workflow card: light each service in turn, show its result, then loop
{
  const card=document.querySelector('[data-cycle]');
  if(card&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const steps=[...card.querySelectorAll('.fc-s')];let i=0,timer=0,visible=true;
    card.classList.add('anim');
    const run=()=>{
      clearTimeout(timer);if(!visible)return;
      if(i===steps.length){timer=setTimeout(()=>{steps.forEach(s=>s.classList.remove('on','done'));i=0;run();},2600);return;}
      steps.forEach((s,j)=>s.classList.toggle('on',j===i));
      timer=setTimeout(()=>{steps[i].classList.add('done');i++;timer=setTimeout(run,900);},1300);
    };
    new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)run();else clearTimeout(timer);}).observe(card);
  }
}
// Workflow pictures play when they scroll into view, and replay every few seconds while visible
{
  const blocks=[...document.querySelectorAll('[data-play]')];
  if(blocks.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const replay=el=>{el.classList.remove('play');void el.offsetWidth;el.classList.add('play');};
    const seen=new IntersectionObserver(es=>es.forEach(e=>{
      const el=e.target;clearInterval(el._loop);
      if(e.isIntersecting){replay(el);el._loop=setInterval(()=>replay(el),9000);}
    }),{threshold:.35});
    blocks.forEach(b=>seen.observe(b));
  }
}
