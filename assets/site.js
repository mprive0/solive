(function(){
var CONFIG={"EMAIL": "info@solivefunding.com", "FORM_ENDPOINT": "https://formspree.io/f/xeakaozr", "GA_ID": "G-S71Y0K0LJX"};
var $=function(s){return document.querySelector(s)};
var SB_URL="https://vgmxzkedexjxdtjtbbok.supabase.co",SB_KEY="sb_publishable_BVwvS_80LfiincJzjCn8sQ_1p0xQGR1";
function src(){var a={};try{a=JSON.parse(sessionStorage.getItem("solive_src")||"{}")||{}}catch(e){}return a}
try{var sq=new URLSearchParams(location.search),sv=src(),o={},hit=false;["utm_source","utm_medium","utm_campaign"].forEach(function(k){var x=sq.get(k);if(x){o[k]=x.slice(0,100);hit=true}});var rf=sq.get("ref");if(rf&&/^[A-Za-z0-9_-]{2,40}$/.test(rf)){o.ref_code=rf;hit=true}if(!sv.landing_page){o.landing_page=location.pathname.slice(0,200);var rr=document.referrer;if(rr&&rr.indexOf(location.host)===-1)o.referrer=rr.slice(0,300);hit=true}if(hit){for(var ok in o)sv[ok]=o[ok];sessionStorage.setItem("solive_src",JSON.stringify(sv))}}catch(e){}
function addLead(p){try{var s=src();["utm_source","utm_medium","utm_campaign","ref_code","referrer","landing_page"].forEach(function(k){if(s[k]&&!p[k])p[k]=s[k]});return fetch(SB_URL+"/rest/v1/rpc/solive_add_lead",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY},body:JSON.stringify({p:p}),keepalive:true}).catch(function(){})}catch(e){return Promise.resolve()}}
window.soliveSource=src;window.soliveAddLead=addLead;
var gaOn=false;
function track(n,p){try{if(gaOn&&window.gtag)window.gtag("event",n,p||{})}catch(e){}}
function gpc(){return navigator.globalPrivacyControl===true||navigator.doNotTrack==="1"||window.doNotTrack==="1"}
function loadGA(){
if(gaOn||!CONFIG.GA_ID)return;
window.dataLayer=window.dataLayer||[];
window.gtag=function(){window.dataLayer.push(arguments)};
window.gtag("js",new Date());
window.gtag("config",CONFIG.GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(CONFIG.GA_ID);document.head.appendChild(s);
gaOn=true;
}
function getChoice(){try{return localStorage.getItem("solive_consent")}catch(e){return null}}
function setChoice(v){try{localStorage.setItem("solive_consent",v)}catch(e){}}
function banner(){
if(document.getElementById("cc"))return;
var d=document.createElement("div");d.className="cc";d.id="cc";d.setAttribute("role","region");d.setAttribute("aria-label","Cookie notice");
d.innerHTML='<p>We use analytics cookies to understand how the site is used. They are optional and load only if you accept. See our <a href="/cookie-policy/">Cookie Policy</a>.</p><button type="button" class="btn s" id="ccn">Decline</button><button type="button" class="btn p" id="cca">Accept</button>';
document.body.appendChild(d);
document.getElementById("cca").onclick=function(){setChoice("granted");d.remove();loadGA()};
document.getElementById("ccn").onclick=function(){setChoice("denied");d.remove()};
}
if(CONFIG.GA_ID&&!gpc()){
var c=getChoice();
if(c==="granted")loadGA();else if(c!=="denied")banner();
var lg=document.querySelector("footer .legal");
if(lg){var b=document.createElement("button");b.type="button";b.className="linkbtn";b.textContent="Cookie settings";b.onclick=function(){banner()};lg.appendChild(b)}
}
document.addEventListener("click",function(e){
var a=e.target.closest&&e.target.closest("a");
if(a&&/#apply$/.test(a.getAttribute("href")||""))track("cta_click",{cta_text:(a.textContent||"").trim().slice(0,40)});
if(a&&/^\/eligibility\//.test(a.getAttribute("href")||"")&&location.pathname.indexOf("/eligibility/")!==0)track("eligibility_cta_click",{cta_id:a.getAttribute("data-cta")||(a.closest("nav")?"nav":a.closest(".ctaband")?"band":a.closest(".mbar")?"mobile_bar":"link"),page:location.pathname});
});
(function(){
var p=location.pathname;
if(/^\/(apply|eligibility|partners)\//.test(p)||!document.querySelector("footer"))return;
var m=document.createElement("div");m.className="mbar";m.id="mbar";m.setAttribute("role","region");m.setAttribute("aria-label","Check eligibility");
m.innerHTML='<small>No credit check. About 60 seconds.</small><a class="btn p" href="/eligibility/" data-cta="mobile_bar">Check my eligibility</a>';
document.body.appendChild(m);document.body.classList.add("hasmbar");
function sync(){m.hidden=!!document.getElementById("cc")}
sync();
try{new MutationObserver(sync).observe(document.body,{childList:true})}catch(e){}
})();
var hamb=$("#hamb"),links=$("#links"),dd=$("#dd"),mega=$("#mega");
if(hamb&&links){
hamb.onclick=function(){var o=links.classList.toggle("open");hamb.setAttribute("aria-expanded",o)};
links.addEventListener("click",function(e){if(e.target.tagName==="A")links.classList.remove("open")});
}
if(dd&&mega){
dd.onclick=function(){var o=mega.classList.toggle("open");dd.setAttribute("aria-expanded",o)};
mega.addEventListener("click",function(e){if(e.target.tagName==="A")mega.classList.remove("open")});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&mega.classList.contains("open")){mega.classList.remove("open");dd.setAttribute("aria-expanded","false");dd.focus()}});
}
var tabs=$("#tabs");
if(tabs){
var tbs=[].slice.call(tabs.querySelectorAll(".tabbtn")),panels=[].slice.call(document.querySelectorAll(".tabpanel"));
tbs.forEach(function(b,i){b.onclick=function(){tbs.forEach(function(x,j){x.setAttribute("aria-pressed",j===i)});panels.forEach(function(p,j){p.hidden=j!==i})}});
}
var chips=$("#chips");
if(chips){
var cs=[].slice.call(chips.querySelectorAll(".chip")),note=$("#indNote");
cs.forEach(function(c){c.addEventListener("click",function(e){
e.preventDefault();
cs.forEach(function(x){x.removeAttribute("aria-current")});
c.setAttribute("aria-current","true");
note.innerHTML="";
var b=document.createElement("b");b.textContent=c.textContent+": ";
note.appendChild(b);note.append(c.getAttribute("data-note")+" ");
var l=document.createElement("a");l.href=c.getAttribute("href");l.textContent=c.textContent+" funding guide";note.appendChild(l);
})});
}
var form=$("#form");
if(form){
var data={};
document.querySelectorAll(".opts").forEach(function(o){var n=o.getAttribute("data-name");o.querySelectorAll("button").forEach(function(b){b.onclick=function(){data[n]=b.textContent;o.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})}})});
try{var qs=new URLSearchParams(location.search);["need","amount"].forEach(function(n){var v=qs.get(n),o=document.querySelector('.opts[data-name="'+n+'"]');if(v&&o)o.querySelectorAll("button").forEach(function(b){if(b.textContent===v)b.click()})});[["tib","tib"],["credit","credit"],["fin","financing"]].forEach(function(p){var v=qs.get(p[0]),s=document.querySelector('[name="'+p[1]+'"]');if(v&&s&&[].some.call(s.options,function(x){return x.text===v}))s.value=v});var rv=qs.get("rev"),ri=document.querySelector('[name="revenue"]');if(rv&&ri&&!ri.value)ri.value=rv}catch(e){}
var step=0,panes=[].slice.call(document.querySelectorAll(".pane")),prog=[].slice.call(document.querySelectorAll("#prog div")),next=$("#next"),back=$("#back"),err=$("#err");
var show=function(){panes.forEach(function(p,i){p.classList.toggle("on",i===step)});prog.forEach(function(p,i){p.classList.toggle("on",i<=step)});back.style.display=step?"":"none";next.textContent=step===2?"Submit inquiry":"Continue";err.textContent=""};
back.onclick=function(){step=Math.max(0,step-1);show()};
var val=function(n){return(document.querySelector('[name="'+n+'"]')||{}).value||""};
next.onclick=async function(){
if(step===0&&(!data.need||!data.amount)){err.textContent="Please choose what the funding is for and an amount.";return}
if(step===1&&(!val("business").trim()||!val("state").trim())){err.textContent="Please enter your business name and state.";return}
if(step===1&&/^\s*(tx|texas)\.?\s*$/i.test(val("state"))){err.textContent="We aren't able to work with Texas businesses at this time.";return}
if(step<2){step++;show();track("form_step",{form_id:"funding_inquiry",step:step+1});return}
if(!val("name").trim()||!/^\S+@\S+\.\S+$/.test(val("email"))){err.textContent="Please enter your name and a valid email.";return}
if(!$("#consent").checked){err.textContent="Please agree to the Privacy Policy and partner sharing to continue.";return}
if(val("sxq7")){$("#form").style.display="none";$("#done").style.display="block";$("#doneMsg").textContent="We received your inquiry and will be in touch soon.";return}
var body={need:data.need,amount:data.amount,timing:val("timing"),business:val("business"),state:val("state"),timeInBusiness:val("tib"),monthlyRevenue:val("revenue"),creditScore:val("credit"),existingFinancing:val("financing"),name:val("name"),email:val("email"),phone:val("phone"),marketingConsent:document.querySelector('[name="marketing"]').checked,consent:true};
next.disabled=true;
addLead({source:"inquiry",business_name:body.business,contact_name:body.name,email:body.email,phone:body.phone,state:body.state,need:body.need,amount:body.amount,timing:body.timing,time_in_business:body.timeInBusiness,monthly_revenue:body.monthlyRevenue,credit_range:body.creditScore,existing_financing:body.existingFinancing,marketing_consent:body.marketingConsent?"true":"false"});
var msg="";
if(CONFIG.FORM_ENDPOINT){try{var r=await fetch(CONFIG.FORM_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)});if(!r.ok)throw 0;msg="We received your inquiry and will be in touch soon.";track("inquiry_submit",{form_id:"funding_inquiry"})}catch(e){err.textContent="Something went wrong sending your inquiry. Please try again or contact us directly.";next.disabled=false;return}}
else if(CONFIG.EMAIL){location.href="mailto:"+CONFIG.EMAIL+"?subject="+encodeURIComponent("Funding inquiry")+"&body="+encodeURIComponent(Object.entries(body).map(function(kv){return kv[0]+": "+kv[1]}).join("\n"));msg="Your email app should open with your inquiry ready to send."}
else{msg="The inquiry form is not connected yet, so nothing was sent."}
$("#form").style.display="none";$("#done").style.display="block";$("#doneMsg").textContent=msg;try{if(CONFIG.FORM_ENDPOINT&&!$("#fullApp")){var fq=new URLSearchParams({biz:body.business,name:body.name,email:body.email,phone:body.phone,state:body.state,amt:body.amount,rev:body.monthlyRevenue}),fa=document.createElement("a");fa.id="fullApp";fa.className="btn p";fa.style.marginTop="18px";fa.href="/apply/?"+fq.toString();fa.textContent="Complete your full application";var fp=document.createElement("p");fp.style.cssText="margin:14px 0 0;font-size:14px";fp.textContent="Want a faster answer? Finish and sign your application online in about 5 minutes.";$("#done").appendChild(fp);$("#done").appendChild(fa)}}catch(e){}
};
}
})();
