(function(){
var form=document.getElementById("elForm");
if(!form)return;
var Q=["need","amount","tib","rev","credit","fin"];
var a={};
var groups={};
Q.forEach(function(q){groups[q]=form.querySelector('.opts[data-q="'+q+'"]')});
function labels(q){return [].slice.call(groups[q].querySelectorAll("button")).map(function(b){return b.textContent})}
function track(n,p){try{if(window.gtag)window.gtag("event",n,p||{})}catch(e){}}
var CFG=[];try{fetch("/assets/products.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(d){CFG=(d.products||[]).filter(function(p){return p.active});render()}).catch(function(){})}catch(e){}
var started=false;
Q.forEach(function(q){
var bs=[].slice.call(groups[q].querySelectorAll("button"));
bs.forEach(function(b,i){b.onclick=function(){
a[q]=i;
bs.forEach(function(x,j){x.setAttribute("aria-pressed",j===i?"true":"false")});
if(!started){started=true;track("eligibility_start")}
render();
}});
});
document.getElementById("elReset").onclick=function(){
a={};
form.querySelectorAll(".opts button").forEach(function(b){b.setAttribute("aria-pressed","false")});
render();
};
function fmt(n){if(n>=1000000)return "$"+(Math.round(n/100000)/10)+"M";return "$"+Math.max(10,Math.round(n/5000)*5)+"K"}
function el(tag,cls,text){var d=document.createElement(tag);if(cls)d.className=cls;if(text!==undefined)d.textContent=text;return d}
function render(){
var n=Q.filter(function(q){return a[q]!==undefined}).length;
var t=n+" of 6 answered";
document.getElementById("elCount").textContent=t;
document.getElementById("elWaitCount").textContent=t;
var done=n===6;
document.getElementById("elWait").hidden=done;
document.getElementById("elDone").hidden=!done;
if(!done)return;
var credit=[525,585,650,700,750,640][a.credit];
var revMid=[7000,17500,37500,75000,150000][a.rev];
var tib=a.tib,rev=a.rev,fin=a.fin,need=a.need;
var score=Math.round(tib*10+rev*6+[0,8,16,24,30,15][a.credit]+[16,12,8,0][fin]);
function rate(s,e){return s?0:e?1:2}
var lab=["Strong match","Worth exploring","Less likely right now"],kind=["strong","explore","less"];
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
CFG.forEach(function(p){var m=p.match||{};var ok=function(arr){return (arr||[]).some(function(c){return (c.minCredit==null||credit>=c.minCredit)&&(c.minTib==null||tib>=c.minTib)&&(c.maxTib==null||tib<=c.maxTib)&&(c.minRev==null||rev>=c.minRev)&&(c.maxRev==null||rev<=c.maxRev)&&(c.maxFin==null||fin<=c.maxFin)})};var r=ok(m.strong)?0:ok(m.explore)?1:2;if(p.replaces){list=list.filter(function(x){return x.name!==p.replaces})}list.push({name:p.name,r:r,note:r===0&&m.noteStrong?m.noteStrong:m.note,href:"/business-financing/"+p.id+"/",tab:p.tab})});
list.forEach(function(p,i){p.i=i});
list.sort(function(x,y){return x.r-y.r||x.i-y.i});
var low=revMid*0.5,high=revMid*1.5;
if(tib===3&&credit>=680&&rev>=2)high=revMid*3;
if(credit<550){low*=0.7;high*=0.7}
if(fin===3){low*=0.6;high*=0.6}
if(tib===0){low*=0.5;high*=0.5}
document.getElementById("elScore").textContent=score;
document.getElementById("elBar").style.width=Math.min(100,score)+"%";
document.getElementById("elHead").textContent=score>=70?"You are in a strong position.":score>=45?"You have good options to explore.":"You have a few options, and room to improve.";
document.getElementById("elRange").textContent=fmt(low)+" to "+fmt(high);
var box=document.getElementById("elList");box.textContent="";
list.forEach(function(p){
var c=el("div","el-card"),top=el("div");
var nb=el("b");if(p.href){var na=el("a","",p.name);na.href=p.href;nb.appendChild(na)}else{nb.textContent=p.name}top.appendChild(nb);top.appendChild(el("span","el-badge "+kind[p.r],lab[p.r]));
c.appendChild(top);c.appendChild(el("p","",p.note));box.appendChild(c);
});
var credTip=credit>=700&&(rev<=1||tib<=1)&&list.some(function(x){return x.href&&x.r===0&&(x.tab==="cards"||/startup/.test(x.href))})?"With strong personal credit, startup funding and business credit cards can be options even before revenue builds.":"";
var tip=credTip?credTip:fin===3?"Several open cash advances can limit new offers. Combining them into one payment is often the first step.":credit<620&&a.credit!==5?"Revenue based options look at your sales more than your credit, so they can still be a fit.":tib<2?"Many lenders open up more options once a business passes two years.":"";
var tp=document.getElementById("elTip");tp.hidden=!tip;tp.textContent="";
if(tip){tp.appendChild(el("b","","Tip: "));tp.appendChild(document.createTextNode(tip))}
var ap=new URLSearchParams({from:"eligibility"});var top=list.filter(function(x){return x.r===0&&x.href&&x.tab&&x.tab!=="cards"})[0];if(top)ap.set("product",top.href.split("/").filter(String).pop());document.getElementById("elCta").href="/apply/?"+ap.toString();
track("eligibility_complete",{score:score});
}
render();
})();
