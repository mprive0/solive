(function(){
var form=document.getElementById("elForm");
if(!form)return;
var STATES=[["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"]];
var BLOCKED={TX:"We aren't able to work with Texas businesses at this time."};
var LIMITED={CA:{only:["Merchant cash advance","Invoice factoring"],note:"In California we can arrange merchant cash advances and invoice factoring only."}};
var Q=["need","amount","tib","rev","credit","fin"];
var NAMES={need:"Funding for",amount:"Amount",tib:"Time in business",rev:"Monthly revenue",credit:"Credit",fin:"Current financing"};
var a={},state="",cur=0,started=false,last=null;
var $=function(id){return document.getElementById(id)};
var steps=[].slice.call(form.querySelectorAll("fieldset[data-step]"));
var groups={};
Q.forEach(function(q){groups[q]=form.querySelector('.opts[data-q="'+q+'"]')});
function track(n,p){try{if(window.gtag)window.gtag("event",n,p||{})}catch(e){}}
function label(q,i){var b=groups[q].querySelectorAll("button")[i];return b?b.textContent:""}
function stateName(c){for(var i=0;i<STATES.length;i++)if(STATES[i][0]===c)return STATES[i][1];return c}
function el(tag,cls,text){var d=document.createElement(tag);if(cls)d.className=cls;if(text!==undefined)d.textContent=text;return d}
var CFG=[];try{fetch("/assets/products.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(d){CFG=(d.products||[]).filter(function(p){return p.active})}).catch(function(){})}catch(e){}

var sel=$("elState");
STATES.forEach(function(s){var o=document.createElement("option");o.value=s[0];o.textContent=s[1];sel.appendChild(o)});
sel.onchange=function(){state=sel.value;if(!started&&state){started=true;track("eligibility_start")}$("elErr").textContent=BLOCKED[state]||"";answers()};

Q.forEach(function(q){
var bs=[].slice.call(groups[q].querySelectorAll("button"));
bs.forEach(function(b,i){b.onclick=function(){
a[q]=i;
bs.forEach(function(x,j){x.setAttribute("aria-pressed",j===i?"true":"false")});
if(!started){started=true;track("eligibility_start")}
$("elErr").textContent="";answers();
clearTimeout(last);last=setTimeout(function(){if(Q[cur-1]===q)go()},260);
}});
});

function problem(i){
if(i===0){if(!state)return "Please choose your state.";if(BLOCKED[state])return BLOCKED[state];return ""}
return a[Q[i-1]]===undefined?"Please choose one.":"";
}
function show(i){
cur=i;
steps.forEach(function(s,k){s.hidden=k!==i});
$("elStepTxt").textContent="Question "+(i+1)+" of "+steps.length;
$("elLeft").textContent="About "+Math.max(10,(steps.length-i)*9)+" seconds left";
$("elPbar").style.width=Math.round(i/steps.length*100)+"%";
$("elBack").style.visibility=i?"visible":"hidden";
$("elNext").textContent=i===steps.length-1?"See my results":"Continue";
$("elErr").textContent="";
}
function go(){
var p=problem(cur);if(p){$("elErr").textContent=p;return}
if(cur<steps.length-1){show(cur+1);track("eligibility_step",{step:cur+1})}else finish();
}
$("elNext").onclick=go;
$("elBack").onclick=function(){if(cur>0)show(cur-1)};

function answers(){
var dl=$("elAns");dl.textContent="";
var rows=[["Business location",state?stateName(state):""]].concat(Q.map(function(q){return[NAMES[q],a[q]===undefined?"":label(q,a[q])]}));
var shownNext=false;
rows.forEach(function(r){
if(!r[1]&&shownNext)return;
var w=el("div",r[1]?"":"el-pending");w.appendChild(el("dt","",r[0]));w.appendChild(el("dd","",r[1]||"Next"));dl.appendChild(w);
if(!r[1])shownNext=true;
});
}

function fmt(n){if(n>=1000000)return "$"+(Math.round(n/100000)/10)+"M";return "$"+Math.max(10,Math.round(n/5000)*5)+"K"}

function compute(){
var credit=[525,585,650,700,750,640][a.credit];
var revMid=[7000,17500,37500,75000,150000][a.rev];
var tib=a.tib,rev=a.rev,fin=a.fin,need=a.need;
var score=Math.round(tib*10+rev*6+[0,8,16,24,30,15][a.credit]+[16,12,8,0][fin]);
function rate(s,e){return s?0:e?1:2}
var list=[
{name:"SBA loan",r:rate(tib===3&&credit>=680&&rev>=2&&fin<2,tib===3&&credit>=640),note:"Often the lowest cost option, with longer terms. Usually takes a few weeks and more paperwork."},
{name:"Term loan",href:"/business-financing/small-business-loans/",r:rate(tib===3&&credit>=680&&rev>=2,tib>=2&&credit>=620&&rev>=1),note:"A lump sum repaid over a set term. A good fit for expansion or a large purchase."},
{name:"Business line of credit",href:"/business-financing/business-lines-of-credit/",r:rate(tib>=2&&credit>=650&&rev>=1,tib>=1&&credit>=600&&rev>=1),note:"Draw what you need when you need it, and pay interest only on what you use."},
{name:"Equipment financing",href:"/business-financing/equipment-financing/",r:need===1?rate(credit>=620&&tib>=1,credit>=550):2,note:need===1?"The equipment itself secures the financing, which can make approval easier.":"Best when you are buying equipment, vehicles or machinery."},
{name:"Revenue based funding",href:"/business-financing/revenue-based-financing/",r:rate(tib>=1&&rev>=1&&fin<=1,tib>=1&&rev>=1),note:"Based mostly on your sales, so credit matters less. Fast, but usually costs more."},
{name:"Invoice factoring",href:"/business-financing/invoice-factoring/",r:need===5?rate(rev>=1,true):2,note:need===5?"Get paid now on invoices your customers owe you. Approval leans on your customers' payment history more than your credit.":"Best when customers owe you money on unpaid invoices."},
{name:"Merchant cash advance",href:"/business-financing/merchant-cash-advances/",r:rate(tib>=1&&rev>=1&&fin<=1,tib>=1&&rev>=1),note:"An advance on your future sales, repaid daily or weekly. Fast and flexible on credit, but usually one of the higher cost options."},
{name:"Working capital financing",href:"/business-financing/working-capital-financing/",r:need===0||need===4?rate(tib>=1&&rev>=1&&credit>=550,tib>=1&&rev>=1):rate(false,tib>=1&&rev>=1),note:"Short term funding to cover payroll, rent, supplies and other day to day costs."},
{name:"Unsecured business loan",href:"/business-financing/unsecured-business-loans/",r:rate(tib>=2&&credit>=650&&rev>=1,tib>=1&&credit>=600&&rev>=1),note:"No collateral required. Approval leans on your credit, revenue and time in business."},
{name:"Equipment leasing",href:"/business-financing/equipment-leasing/",r:need===1?rate(credit>=600&&tib>=1,credit>=550):2,note:need===1?"Use the equipment for a set term with lower upfront cost, often with an option to buy at the end.":"Best when you need equipment but want lower upfront cost."},
{name:"Inventory financing",href:"/business-financing/inventory-financing/",r:need===2?rate(tib>=1&&rev>=1&&credit>=600,tib>=1&&rev>=1):2,note:need===2?"Funding to buy inventory, with the inventory often helping secure it.":"Best when you need to stock up on inventory."},
{name:"Purchase order financing",href:"/business-financing/purchase-order-financing/",r:need===2||need===3?rate(false,rev>=1&&tib>=1):2,note:"Pays your supplier so you can fill a large confirmed customer order."},
{name:"Business acquisition financing",href:"/business-financing/business-acquisition-financing/",r:need===3?rate(tib===3&&credit>=680&&rev>=2,tib>=2&&credit>=650):2,note:"Funding to buy an existing business or a partner's share. Usually needs strong credit and financial records."}
];
CFG.forEach(function(p){if(p.states&&p.states.length&&p.states.indexOf(state)===-1)return;var m=p.match||{};var ok=function(arr){return (arr||[]).some(function(c){return (c.minCredit==null||credit>=c.minCredit)&&(c.minTib==null||tib>=c.minTib)&&(c.maxTib==null||tib<=c.maxTib)&&(c.minRev==null||rev>=c.minRev)&&(c.maxRev==null||rev<=c.maxRev)&&(c.maxFin==null||fin<=c.maxFin)})};var r=ok(m.strong)?0:ok(m.explore)?1:2;if(p.replaces){list=list.filter(function(x){return x.name!==p.replaces})}list.push({name:p.name,r:r,note:r===0&&m.noteStrong?m.noteStrong:m.note,href:"/business-financing/"+p.id+"/",tab:p.tab})});
if(LIMITED[state])list=list.filter(function(x){return LIMITED[state].only.indexOf(x.name)!==-1});
list.forEach(function(p,i){p.i=i});
list.sort(function(x,y){return x.r-y.r||x.i-y.i});
var low=revMid*0.5,high=revMid*1.5;
if(tib===3&&credit>=680&&rev>=2)high=revMid*3;
if(credit<550){low*=0.7;high*=0.7}
if(fin===3){low*=0.6;high*=0.6}
if(tib===0){low*=0.5;high*=0.5}
var credTip=credit>=700&&(rev<=1||tib<=1)&&list.some(function(x){return x.href&&x.r===0&&(x.tab==="cards"||/startup/.test(x.href))})?"With strong personal credit, startup funding and business credit cards can be options even before revenue builds.":"";
var tip=credTip?credTip:fin===3?"Several open cash advances can limit new offers. Combining them into one payment is often the first step.":credit<620&&a.credit!==5?"Revenue based options look at your sales more than your credit, so they can still be a fit.":tib<2?"Many funders open up more options once a business passes two years.":"Have your last 4 months of business bank statements ready. Steady deposits and a positive balance lead to better offers.";
return {score:score,list:list,range:fmt(low)+" to "+fmt(high),tip:tip};
}

var R=null;
function finish(){
R=compute();
var list=R.list,best=list[0],also=list.slice(1).filter(function(x){return x.r<=1}).slice(0,2);
var lab=["Strong match","Worth exploring","Less likely right now"],kind=["strong","explore","less"];
$("elHead").textContent=R.score>=70?"Good news: you are in a strong position.":R.score>=45?"You have good options to explore.":"You have a few options, and room to improve.";
var basis=[stateName(state)].concat(Q.map(function(q){return label(q,a[q]).toLowerCase()})).join(", ");
$("elBasis").textContent="Based on your answers: "+basis+".";
var b=$("elBest");b.textContent="";
if(best){
var top=el("div","el-btop");top.appendChild(el("span","el-pill "+kind[best.r],best.r===0?"Best match":lab[best.r]));top.appendChild(el("span","el-avail","Available in "+stateName(state)));b.appendChild(top);
var h=el("h3");if(best.href){var ha=el("a","",best.name);ha.href=best.href;h.appendChild(ha)}else h.textContent=best.name;b.appendChild(h);
var st=el("div","el-stats");[["Estimated range",R.range],["Cost to apply","$0"],["Main documents","4 bank statements"]].forEach(function(s){var d=el("div");d.appendChild(el("span","",s[0]));d.appendChild(el("b","",s[1]));st.appendChild(d)});b.appendChild(st);
var why=el("p","el-why");why.appendChild(el("b","",best.r===0?"Why it fits: ":"Worth a look: "));why.appendChild(document.createTextNode((best.r===0?"your revenue, time in business and credit line up with what funders usually look for here. ":best.r===1?"this can work for businesses like yours, though funders may ask for more detail. ":"this is the closest fit today, but approval may be harder. ")+best.note));b.appendChild(why);
b.appendChild(el("p","el-small","The range is an estimate from your answers, not an offer. Funders set the final amount, cost and term after reviewing your bank statements."));
}
var al=$("elAlso");al.textContent="";
also.forEach(function(p){var c=el("div","el-acard");c.appendChild(el("span","el-k2","Also worth comparing"));var n=el("b");if(p.href){var na=el("a","",p.name);na.href=p.href;n.appendChild(na)}else n.textContent=p.name;c.appendChild(n);c.appendChild(el("p","",p.note));al.appendChild(c)});
al.hidden=!also.length;
var box=$("elList");box.textContent="";
list.forEach(function(p){var c=el("div","el-card"),t=el("div");var nb=el("b");if(p.href){var na=el("a","",p.name);na.href=p.href;nb.appendChild(na)}else nb.textContent=p.name;t.appendChild(nb);t.appendChild(el("span","el-badge "+kind[p.r],lab[p.r]));c.appendChild(t);c.appendChild(el("p","",p.note));box.appendChild(c)});
$("elNote").textContent=LIMITED[state]?LIMITED[state].note:"We only show options that fit your answers. Each funder makes its own final decision.";
$("elScore").textContent=R.score;$("elBar").style.width=Math.min(100,R.score)+"%";
$("elTip").textContent=R.tip;
var ap=new URLSearchParams({from:"eligibility",state:state,q:Q.map(function(q){return a[q]}).join(",")});
var cfgTop=list.filter(function(x){return x.r===0&&x.href&&x.tab&&x.tab!=="cards"})[0];if(cfgTop)ap.set("product",cfgTop.href.split("/").filter(String).pop());
$("elCta").href="/apply/?"+ap.toString();
$("elQuiz").hidden=true;$("elResults").hidden=false;$("elMailForm").hidden=true;$("elMailBtn").hidden=false;$("elMailDone").hidden=true;
var t=$("elResults").getBoundingClientRect().top+window.scrollY-90;window.scrollTo({top:t,behavior:"smooth"});
track("eligibility_complete",{score:R.score});
}
$("elEdit").onclick=function(){$("elResults").hidden=true;$("elQuiz").hidden=false;show(0)};
$("elCta").addEventListener("click",function(){track("eligibility_apply_click")});
$("elMailBtn").onclick=function(){$("elMailForm").hidden=false;$("elMailBtn").hidden=true;try{$("elMailEmail").focus()}catch(e){}};
$("elMailForm").onsubmit=function(e){
e.preventDefault();
var em=$("elMailEmail").value.trim(),nm=$("elMailName").value.trim(),er=$("elMailErr");
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){er.textContent="Please enter a valid email.";return}
if($("elHp").value){$("elMailForm").hidden=true;$("elMailDone").hidden=false;return}
er.textContent="";
var also=R.list.slice(1).filter(function(x){return x.r<=1}).slice(0,2).map(function(x){return x.name});
var p={source:"summary",email:em,contact_name:nm,state:state,need:label("need",a.need),amount:label("amount",a.amount),time_in_business:label("tib",a.tib),monthly_revenue:label("rev",a.rev),credit_range:label("credit",a.credit),existing_financing:label("fin",a.fin),product_interest:(R.list[0]?R.list[0].name:"").slice(0,60),message:"range:"+R.range+";also:"+also.join(",")+";q:"+Q.map(function(q){return a[q]}).join(",")};
if($("elMailTips").checked)p.marketing_consent="true";
if(window.soliveAddLead)window.soliveAddLead(p);
track("summary_signup");
$("elMailForm").hidden=true;$("elMailDone").hidden=false;
};
answers();show(0);
})();
