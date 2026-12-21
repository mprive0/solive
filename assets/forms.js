(function(){
var SB="https://vgmxzkedexjxdtjtbbok.supabase.co",K="sb_publishable_BVwvS_80LfiincJzjCn8sQ_1p0xQGR1";
var TX=/^\s*(tx|texas)\.?\s*$/i,TXM="We aren't able to work with Texas businesses at this time.";
var EM=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function $(i){return document.getElementById(i)}
function rpc(n,p){return fetch(SB+"/rest/v1/rpc/"+n,{method:"POST",headers:{"Content-Type":"application/json",apikey:K},body:JSON.stringify(p)}).then(function(r){return r.json().catch(function(){return null}).then(function(j){if(!r.ok)throw new Error((j&&j.message)||"error");return j})})}
function track(n){try{if(window.gtag)window.gtag("event",n)}catch(e){}}
function addSrc(p){try{var s=window.soliveSource?window.soliveSource():{};["utm_source","utm_medium","utm_campaign","ref_code","referrer","landing_page"].forEach(function(k){if(s[k])p[k]=s[k]})}catch(e){}return p}
var cf=$("clForm");
if(cf){cf.addEventListener("submit",function(ev){ev.preventDefault();var err=$("clErr");err.textContent="";
if($("sxq7").value){cf.hidden=true;$("clDone").hidden=false;return}
var nm=$("clName").value.trim(),em=$("clEmail").value.trim(),st=$("clState").value.trim();
if(!nm||!EM.test(em)){err.textContent="Please enter your first name and a valid email.";return}
if(TX.test(st)){err.textContent=TXM;return}
var b=$("clBtn");b.disabled=true;
rpc("solive_add_lead",{p:addSrc({source:"checklist",contact_name:nm,email:em,business_name:$("clBiz").value.trim(),state:st,marketing_consent:$("clTips").checked?"true":"false"})}).then(function(){cf.hidden=true;$("clDone").hidden=false;track("generate_lead")}).catch(function(x){b.disabled=false;err.textContent=/not served/.test(x.message)?TXM:"Something went wrong. Please try again or email info@solivefunding.com."})})}
var pf=$("pfForm");
if(pf){pf.addEventListener("submit",function(ev){ev.preventDefault();var err=$("pfErr");err.textContent="";
if($("sxq7").value){pf.hidden=true;$("pfDone").hidden=false;return}
var nm=$("pfName").value.trim(),em=$("pfEmail").value.trim();
if(!nm||!EM.test(em)){err.textContent="Please enter your name and a valid email.";return}
if(!$("pfAgree").checked){err.textContent="Please check the box to agree to the Referral Partner Terms.";return}
var b=$("pfBtn");b.disabled=true;
rpc("solive_partner_signup",{p:{name:nm,firm:$("pfFirm").value.trim(),email:em,phone:$("pfPhone").value.trim(),state:$("pfState").value.trim(),partner_type:$("pfType").value,agreed:"true",terms_version:"2"}}).then(function(r){pf.hidden=true;$("pfDone").hidden=false;
if(r&&r.code){var link="https://solivefunding.com/?ref="+r.code;$("pfMsg").textContent="Your referral code is "+r.code+". Share this link with clients who need funding:";var a=$("pfLink");a.href=link;a.textContent=link;a.hidden=false}
else{$("pfMsg").textContent="You are already signed up. We will email your referral link again to "+em+"."}
track("partner_signup")}).catch(function(){b.disabled=false;err.textContent="Something went wrong. Please try again or email info@solivefunding.com."})})}
var ub=$("unsubMsg");
if(ub){var t=new URLSearchParams(location.search).get("t")||"";
if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)){ub.textContent="This unsubscribe link is not valid. Email info@solivefunding.com and we will remove you."}
else{rpc("solive_unsubscribe",{t:t}).then(function(ok){ub.textContent=ok?"You are unsubscribed. You will not get any more funding tips from us.":"We could not find that subscription. Email info@solivefunding.com and we will remove you."}).catch(function(){ub.textContent="Something went wrong. Email info@solivefunding.com and we will remove you."})}}
})();
