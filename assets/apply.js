(function(){
var SB_URL="https://vgmxzkedexjxdtjtbbok.supabase.co",SB_KEY="sb_publishable_BVwvS_80LfiincJzjCn8sQ_1p0xQGR1",NOTIFY="https://formspree.io/f/xeakaozr",BUCKET="applications",MAXMB=15;
var $=function(id){return document.getElementById(id)};
var PRODUCT=(function(){try{var q=new URLSearchParams(location.search).get("product")||"";return /^[a-z0-9-]{2,60}$/.test(q)?q:""}catch(e){return ""}})();
var form=$("apForm");if(!form)return;
var panes=[].slice.call(form.querySelectorAll(".pane")),prog=[].slice.call($("apProg").children),step=0;
var err=$("apErr"),stat=$("apStatus"),next=$("apNext"),back=$("apBack");
var files={stm:[],oth:[]},mode="draw",inked=false,pdfUrl=null;
var AUTH=[
"By signing below, the undersigned certifies that they are an owner or officer of the business named in this application, that they are authorized to sign for it, and that all information in this application and in any documents provided is true, complete and correct.",
"The undersigned authorizes Solivé Funding and the financing providers it works with to review this application and its documents, verify the information provided, contact the business and its bank, and obtain business and personal credit reports and other background information on the business and each owner, now and while any financing is outstanding. The undersigned understands this application may be shared with more than one financing provider to find an offer, and that each provider makes its own decision.",
"The undersigned agrees to receive communications about this application by email, phone and text, and agrees that this electronic signature has the same legal effect as a handwritten signature. Submitting this application does not guarantee approval or obligate the business to accept any offer."
];
$("apAuth").innerHTML=AUTH.map(function(p){return"<p>"+p+"</p>"}).join("");

var v=function(id){var e=$(id);return e?String(e.value||"").trim():""};
var digits=function(s){return String(s).replace(/\D/g,"")};
var money=function(s){var n=parseInt(digits(s),10);return isNaN(n)?"":"$"+n.toLocaleString("en-US")};
var fmt=function(id,f){var e=$(id);e.addEventListener("input",function(){var p=e.value.length;e.value=f(e.value)})};
fmt("ein",function(s){var d=digits(s).slice(0,9);return d.length>2?d.slice(0,2)+"-"+d.slice(2):d});
fmt("ssn",function(s){var d=digits(s).slice(0,9);return d.length>5?d.slice(0,3)+"-"+d.slice(3,5)+"-"+d.slice(5):d.length>3?d.slice(0,3)+"-"+d.slice(3):d});
fmt("start",function(s){var d=digits(s).slice(0,6);return d.length>2?d.slice(0,2)+"/"+d.slice(2):d});
fmt("dob",function(s){var d=digits(s).slice(0,8);return d.length>4?d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4):d.length>2?d.slice(0,2)+"/"+d.slice(2):d});
["bphone","ophone"].forEach(function(id){fmt(id,function(s){var d=digits(s);if(d.length===11&&d[0]==="1")d=d.slice(1);d=d.slice(0,10);return d.length>6?"("+d.slice(0,3)+") "+d.slice(3,6)+"-"+d.slice(6):d.length>3?"("+d.slice(0,3)+") "+d.slice(3):d})});
["zip","hzip","pct"].forEach(function(id){fmt(id,function(s){return digits(s)})});
["st","hst"].forEach(function(id){fmt(id,function(s){return s.replace(/[^a-z]/gi,"").toUpperCase().slice(0,2)})});
["rev","amt","bal"].forEach(function(id){$(id).addEventListener("blur",function(){this.value=money(this.value)})});
$("adv").addEventListener("change",function(){$("balWrap").hidden=!this.value||this.value==="None"});$("how").addEventListener("change",function(){$("whoWrap").hidden=this.value!=="Referred by someone"});

var STATES={alabama:"AL",alaska:"AK",arizona:"AZ",arkansas:"AR",california:"CA",colorado:"CO",connecticut:"CT",delaware:"DE",florida:"FL",georgia:"GA",hawaii:"HI",idaho:"ID",illinois:"IL",indiana:"IN",iowa:"IA",kansas:"KS",kentucky:"KY",louisiana:"LA",maine:"ME",maryland:"MD",massachusetts:"MA",michigan:"MI",minnesota:"MN",mississippi:"MS",missouri:"MO",montana:"MT",nebraska:"NE",nevada:"NV","new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY","north carolina":"NC","north dakota":"ND",ohio:"OH",oklahoma:"OK",oregon:"OR",pennsylvania:"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",tennessee:"TN",texas:"TX",utah:"UT",vermont:"VT",virginia:"VA",washington:"WA","west virginia":"WV",wisconsin:"WI",wyoming:"WY","district of columbia":"DC"};
try{var q=new URLSearchParams(location.search);[["biz","biz"],["name","own"],["email","oemail"],["phone","ophone"],["state","st"]].forEach(function(p){var x=q.get(p[0]);if(x&&$(p[1]))$(p[1]).value=x.slice(0,120)});["amt","rev"].forEach(function(k){var x=(q.get(k)||"").trim();if(/^\$?[\d,]+(\.\d\d)?$/.test(x))$(k).value=money(x)});var sq=(q.get("state")||"").trim();$("st").value=STATES[sq.toLowerCase()]||(/^[a-z]{2}$/i.test(sq)?sq.toUpperCase():"")}catch(e){}
var DKEY="solive_apdraft",DFIELDS=["biz","dba","entity","industry","start","addr","city","st","zip","bphone","web","rev","amt","use","adv","bal","how","refby","own","ttl","pct","oemail","ophone","credit"];
var QS=(function(){try{return new URLSearchParams(location.search)}catch(e){return null}})();
var FROM=QS?(QS.get("from")||""):"";
var QA=(function(){var x=QS?(QS.get("q")||""):"";return /^[0-5](,[0-5]){5}$/.test(x)?x.split(",").map(Number):null})();
function setSel(id,val){var e=$(id);if(!e||!val)return false;for(var i=0;i<e.options.length;i++){if(e.options[i].text===val){e.value=e.options[i].value||e.options[i].text;e.dispatchEvent(new Event("change"));return true}}return false}
var NEED_USE={"Working capital":"Working capital","Equipment":"Equipment","Inventory":"Inventory","Expansion":"Expansion","Cash flow gap":"Working capital","Waiting on unpaid invoices":"Waiting on unpaid invoices"};
var FIN_ADV={"None":"None","A loan or line of credit":"1","1 cash advance":"1"};
var E_NEED=["Working capital","Equipment","Inventory","Expansion","Cash flow gap","Waiting on unpaid invoices"],E_AMT=["$10K to $25K","$25K to $100K","$100K to $250K","$250K+"],E_TIB=["Under 6 months","6 to 12 months","1 to 2 years","2 years or more"],E_REV=["Under $10K","$10K to $25K","$25K to $50K","$50K to $100K","$100K or more"],E_CRED=["Below 600","","","680 to 719","720 or higher","Not sure"],E_FIN=["None","A loan or line of credit","1 cash advance","2 or more cash advances"];
var hints=[];
function hint(id,text){var e=$(id);if(!e||!text)return;var p=document.createElement("p");p.className="ap-fhint";p.textContent=text;var w=e.parentNode.tagName==="DIV"&&e.parentNode.parentNode.className.indexOf("ap-")===0?e.parentNode:null;if(w)w.appendChild(p);else e.insertAdjacentElement("afterend",p)}
function fromAnswers(){
  if(FROM!=="eligibility"&&FROM!=="summary")return;
  var useV=QS.get("use")||"",advV=QS.get("adv")||"",got=[];
  if(QA){useV=useV||E_NEED[QA[0]];advV=advV||E_FIN[QA[5]]}
  if(!v("use")&&(setSel("use",NEED_USE[useV]||useV)))got.push("use of funds");
  if(!v("adv")&&(setSel("adv",FIN_ADV[advV]||advV)))got.push("current advances");
  if(QA){
    if(!v("credit")&&E_CRED[QA[4]]&&setSel("credit",E_CRED[QA[4]]))got.push("credit range");
    if(!v("amt")){hint("amt","You said "+E_AMT[QA[1]]+". Enter the exact amount you want.")}
    if(!v("rev")){hint("rev","You said "+E_REV[QA[3]]+". Enter your average from recent bank statements.")}
    if(!v("start"))hint("start","You said "+E_TIB[QA[2]].toLowerCase()+" in business.");
  }
  if(v("st"))got.unshift("state");
  if(v("rev"))got.push("monthly revenue");if(v("amt"))got.push("amount");
  var box=$("apPre");if(box){box.hidden=false;if(!QA)$("apPreT").textContent="Your saved answers are filled in";$("apPreList").textContent=got.length?"Filled in from your answers: "+got.join(", ")+".":"Your eligibility answers are noted below as hints."}
}
function readDraft(){try{var d=JSON.parse(localStorage.getItem(DKEY)||"null");if(!d||!d.t||Date.now()-d.t>30*864e5){localStorage.removeItem(DKEY);return null}return d}catch(e){return null}}
function saveDraft(){try{var f={},n=0;DFIELDS.forEach(function(id){var x=v(id);if(x){f[id]=x;n++}});if(!n)return;localStorage.setItem(DKEY,JSON.stringify({t:Date.now(),f:f}))}catch(e){}}
function clearDraft(){try{localStorage.removeItem(DKEY)}catch(e){}}
window.soliveClearDraft=clearDraft;
var dr=readDraft();
if(dr&&dr.f){
  var urlSet={};["biz","own","oemail","ophone","st","amt","rev"].forEach(function(id){if(v(id))urlSet[id]=1});
  var n=0;DFIELDS.forEach(function(id){var x=dr.f[id];if(x&&!urlSet[id]&&$(id)){var e=$(id);if(e.tagName==="SELECT"){if(setSel(id,x))n++}else{e.value=String(x).slice(0,200);n++}}});
  if(n){var rb=$("apRestore");if(rb){rb.hidden=false;$("apRestoreClear").onclick=function(){clearDraft();location.href=location.pathname+location.search}}}
}
fromAnswers();
(function(){var m=$("apMore");if(m&&(v("dba")||v("web")||v("how")||v("refby")))m.open=true;if(v("how")==="Referred by someone")$("whoWrap").hidden=false;if(v("adv")&&v("adv")!=="None")$("balWrap").hidden=false})();
var dt=null;form.addEventListener("input",function(){clearTimeout(dt);dt=setTimeout(saveDraft,400)});form.addEventListener("change",function(){clearTimeout(dt);dt=setTimeout(saveDraft,200)});
(function(){
  var lb=$("apLater"),lf=$("apLaterForm");if(!lb||!lf)return;
  lb.onclick=function(){lf.hidden=!lf.hidden;if(!lf.hidden){if(!v("apLaterEmail")&&v("oemail"))$("apLaterEmail").value=v("oemail");try{$("apLaterEmail").focus()}catch(e){}}};
  lf.querySelector("button").onclick=function(){
    var em=v("apLaterEmail"),le=$("apLaterErr");le.textContent="";
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){le.textContent="Please enter a valid email.";return}
    if(/^\s*(tx|texas)\.?\s*$/i.test(v("st"))){le.textContent="We aren't able to work with Texas businesses at this time.";return}
    saveDraft();
    var btn=this;btn.disabled=true;
    var p={source:"resume",email:em,contact_name:v("own"),business_name:v("biz"),phone:v("ophone"),state:v("st"),amount:money(v("amt")),monthly_revenue:money(v("rev")),need:v("use"),existing_financing:v("adv"),product_interest:PRODUCT};
    if(QA)p.message="q:"+QA.join(",");
    var done=function(ok){btn.disabled=false;if(ok){lf.hidden=true;lb.hidden=true;$("apLaterDone").hidden=false;try{if(window.gtag)gtag("event","resume_request",{form_id:"full_application",step:step+1})}catch(e){}}else le.textContent="We could not send the link right now. Please try again in a minute."};
    var r=window.soliveAddLead?window.soliveAddLead(p):null;
    if(r&&r.then)r.then(function(x){done(!!(x&&x.ok))});else done(false);
  };
})();


var REQ=[["biz","ein","entity","industry","start","addr","city","st","zip","bphone","rev","amt","use","adv"],["own","ttl","pct","oemail","ophone","haddr","hcity","hst","hzip","dob","ssn","credit"]];
function check(s){
  var bad=[];
  if(s<2)REQ[s].forEach(function(id){var e=$(id);e.classList.remove("bad");if(!v(id)){bad.push(id);e.classList.add("bad")}});
  if(s===0){if(v("ein")&&digits(v("ein")).length!==9)bad.push("ein");if(v("start")&&!/^(0[1-9]|1[0-2])\/(19|20)\d\d$/.test(v("start")))bad.push("start");if(v("zip")&&v("zip").length!==5)bad.push("zip")}
  if(s===1){if(v("ssn")&&digits(v("ssn")).length!==9)bad.push("ssn");if(v("dob")&&!/^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/(19|20)\d\d$/.test(v("dob")))bad.push("dob");if(v("oemail")&&!/^\S+@\S+\.\S+$/.test(v("oemail")))bad.push("oemail");var p=parseInt(v("pct"),10);if(v("pct")&&(!(p>0)||p>100))bad.push("pct")}
  if(s===0&&/^\s*(tx|texas)\.?\s*$/i.test(v("st"))){$("st").classList.add("bad");err.textContent="We aren't able to work with Texas businesses at this time.";try{$("st").focus()}catch(e){}return false}
  bad.forEach(function(id){$(id).classList.add("bad")});
  if(bad.length){err.textContent="Please check the highlighted fields.";var f=$(bad[0]);try{f.focus({preventScroll:false})}catch(e){}return false}
  if(s===2&&!files.stm.length&&!$("later").checked){err.textContent="Please add your bank statements, or check the box to email them later.";return false}
  if(s===3){if(mode==="draw"&&!inked){err.textContent="Please sign in the box.";return false}if(!$("agree").checked){err.textContent="Please check the box to agree and sign.";return false}}
  return true;
}
function show(){
  panes.forEach(function(p,i){p.classList.toggle("on",i===step)});if(step)["apPre","apRestore"].forEach(function(id){var e=$(id);if(e)e.hidden=true});prog.forEach(function(p,i){p.classList.toggle("on",i<=step)});
  back.style.display=step?"":"none";next.textContent=step===3?"Sign and submit":"Continue";err.textContent="";
  if(step===3){review();setTimeout(size,0)}
  var t=form.getBoundingClientRect().top+window.scrollY-90;if(window.scrollY>t)window.scrollTo({top:t,behavior:"smooth"});
}
back.onclick=function(){step=Math.max(0,step-1);show()};
next.onclick=function(){err.textContent="";if(!check(step))return;if(step===1)saveStarted();if(step<3){step++;show();try{if(window.gtag)gtag("event","apply_step",{form_id:"full_application",step:step+1})}catch(e){}return}submit()};

var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function review(){
  var r=[["Business",v("biz")],["Amount requested",money(v("amt"))],["Monthly revenue",money(v("rev"))],["Owner",v("own")+", "+v("ttl")],["Email",v("oemail")],["Documents",files.stm.length+files.oth.length?(files.stm.length+files.oth.length)+" attached":"Emailing later"]];
  $("apRev").innerHTML=r.map(function(x){return"<dt>"+esc(x[0])+"</dt><dd>"+esc(x[1])+"</dd>"}).join("");
  $("sigName").textContent=v("own");if(mode==="type")typed();
}

function addFiles(key,list){
  var e=$(key);e.addEventListener("change",function(){
    [].forEach.call(e.files,function(f){
      if(f.size>MAXMB*1048576){err.textContent=f.name+" is over "+MAXMB+" MB.";return}
      if(files.stm.length+files.oth.length>=12){err.textContent="You can add up to 12 files.";return}
      files[key].push(f)});
    e.value="";draw(key,list)});
}
function draw(key,list){
  $(list).innerHTML=files[key].map(function(f,i){return'<li><span>'+esc(f.name)+'</span><button type="button" data-k="'+key+'" data-i="'+i+'">Remove</button></li>'}).join("");
  [].forEach.call($(list).querySelectorAll("button"),function(b){b.onclick=function(){files[b.dataset.k].splice(+b.dataset.i,1);draw(key,list)}});
}
addFiles("stm","stmList");addFiles("oth","othList");

var cv=$("cv"),pad=$("pad"),ctx=cv.getContext("2d"),drawing=false,last=null;
function size(){
  var r=pad.getBoundingClientRect();if(!r.width)return;var d=window.devicePixelRatio||1;
  var keep=inked?cv.toDataURL():null;
  cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);
  ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#14213d";ctx.fillStyle="#14213d";ctx.lineWidth=2.6;
  if(keep){var im=new Image();im.onload=function(){ctx.drawImage(im,0,0,r.width,r.height)};im.src=keep}
}
if(window.ResizeObserver){var ro=new ResizeObserver(size);ro.observe(pad)}
var pt=function(e){var r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
cv.addEventListener("pointerdown",function(e){if(mode!=="draw")return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}drawing=true;last=pt(e);ctx.beginPath();ctx.arc(last.x,last.y,1.2,0,7);ctx.fill();inked=true;$("hint").hidden=true});
cv.addEventListener("pointermove",function(e){if(!drawing)return;e.preventDefault();var p=pt(e),m={x:(last.x+p.x)/2,y:(last.y+p.y)/2};ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.quadraticCurveTo(last.x,last.y,m.x,m.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p});
["pointerup","pointercancel","pointerleave"].forEach(function(t){cv.addEventListener(t,function(){drawing=false})});
function clearSig(){var r=pad.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);inked=false;$("hint").hidden=mode==="type"&&!!v("own")}
$("clr").onclick=clearSig;
function typed(){var n=v("own");$("typed").textContent=n||"Your name";$("typed").style.opacity=n?1:.35;$("hint").hidden=!!n}
function setMode(m){mode=m;$("tDraw").setAttribute("aria-pressed",m==="draw");$("tType").setAttribute("aria-pressed",m==="type");$("typed").hidden=m!=="type";cv.style.visibility=m==="draw"?"visible":"hidden";if(m==="type")typed();else $("hint").hidden=inked}
$("tDraw").onclick=function(){setMode("draw")};$("tType").onclick=function(){setMode("type")};

function sigImage(){
  if(mode==="draw"){var w=cv.width,h=cv.height,px=ctx.getImageData(0,0,w,h).data,x0=w,y0=h,x1=0,y1=0;for(var yy=0;yy<h;yy+=2)for(var xx=0;xx<w;xx+=2)if(px[(yy*w+xx)*4+3]>20){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}if(x1<=x0||y1<=y0){x0=0;y0=0;x1=w-1;y1=h-1}var m=12;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(w,x1+m);y1=Math.min(h,y1+m);var c=document.createElement("canvas");c.width=x1-x0;c.height=y1-y0;c.getContext("2d").drawImage(cv,x0,y0,c.width,c.height,0,0,c.width,c.height);return Promise.resolve({url:c.toDataURL("image/png"),ratio:c.width/c.height})}
  var go=function(){var n=v("own"),c=document.createElement("canvas"),x=c.getContext("2d");x.font='80px "Great Vibes", cursive';c.width=Math.max(Math.ceil(x.measureText(n).width)+40,300);c.height=130;x.font='80px "Great Vibes", cursive';x.fillStyle="#14213d";x.fillText(n,20,95);return{url:c.toDataURL("image/png"),ratio:c.width/c.height}};
  return(document.fonts&&document.fonts.load?document.fonts.load('80px "Great Vibes"').catch(function(){}):Promise.resolve()).then(go);
}

function SRCV(k){try{var s=window.soliveSource?window.soliveSource():{};return s[k]||""}catch(e){return ""}}
var leadSaved=false;function saveStarted(){if(leadSaved||!window.soliveAddLead)return;leadSaved=true;window.soliveAddLead({source:"application_started",business_name:v("biz"),contact_name:v("own"),email:v("oemail"),phone:v("ophone"),state:v("st"),amount:money(v("amt")),monthly_revenue:money(v("rev")),product_interest:PRODUCT})}
function data(){
  return{business_name:v("biz"),dba:v("dba"),ein:v("ein"),entity_type:v("entity"),industry:v("industry"),start_date:v("start"),address:v("addr"),city:v("city"),state:v("st"),zip:v("zip"),phone:v("bphone"),website:v("web"),monthly_revenue:money(v("rev")),amount_requested:money(v("amt")),use_of_funds:v("use"),existing_advances:v("adv"),advance_balance:$("balWrap").hidden?"":money(v("bal")),owner_name:v("own"),owner_title:v("ttl"),ownership_pct:v("pct"),owner_email:v("oemail"),owner_phone:v("ophone"),home_address:v("haddr"),home_city:v("hcity"),home_state:v("hst"),home_zip:v("hzip"),dob:v("dob"),ssn_last4:digits(v("ssn")).slice(-4),credit_range:v("credit"),referral_source:v("how"),product_interest:PRODUCT,referred_by:$("whoWrap").hidden?"":v("refby"),utm_source:SRCV("utm_source"),utm_medium:SRCV("utm_medium"),utm_campaign:SRCV("utm_campaign"),ref_code:SRCV("ref_code"),referrer:SRCV("referrer"),landing_page:SRCV("landing_page"),signature_method:mode,statements_later:$("later").checked,file_count:files.stm.length+files.oth.length,user_agent:navigator.userAgent.slice(0,300),consent_text:AUTH.join("\n\n")};
}

function stamp(iso){var d=new Date(iso);return d.toLocaleString("en-US",{timeZone:"America/Phoenix",year:"numeric",month:"long",day:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit",timeZoneName:"short"})}
function device(){var u=navigator.userAgent;var os=/iPhone|iPad/.test(u)?"iOS":/Android/.test(u)?"Android":/Mac/.test(u)?"macOS":/Windows/.test(u)?"Windows":"Other";var b=/Edg\//.test(u)?"Edge":/CriOS|Chrome/.test(u)?"Chrome":/Safari/.test(u)?"Safari":/Firefox/.test(u)?"Firefox":"Browser";return b+" on "+os}

function makePdf(d,meta,sig,docs){
  var J=window.jspdf.jsPDF,doc=new J({unit:"pt",format:"letter"}),W=612,H=792,M=50,y=0,page=1;
  var G=[31,74,65],GOLD=[184,148,75],INK=[23,48,43],MUTE=[93,111,106],MIST=[243,246,242];
  var c=function(a,f){doc[f](a[0],a[1],a[2])};
  function head(){
    doc.setFont("helvetica","bold");doc.setFontSize(20);c(G,"setTextColor");doc.setCharSpace(4);doc.text("SOLIVÉ",M,58);doc.setCharSpace(0);
    doc.setFont("helvetica","normal");doc.setFontSize(8.5);c(MUTE,"setTextColor");doc.setCharSpace(1.5);doc.text("BUSINESS FUNDING",M,72);doc.setCharSpace(0);
    doc.setFont("helvetica","bold");doc.setFontSize(12);c(INK,"setTextColor");doc.text("Business Funding Application",W-M,56,{align:"right"});
    doc.setFont("helvetica","normal");doc.setFontSize(9.5);c(MUTE,"setTextColor");doc.text("Application "+meta.app_no,W-M,71,{align:"right"});
    c(GOLD,"setDrawColor");doc.setLineWidth(1.5);doc.line(M,86,W-M,86);y=114;
  }
  function foot(){c(MUTE,"setTextColor");doc.setFontSize(8);doc.setFont("helvetica","normal");doc.text("solivefunding.com",M,H-30);doc.text(meta.app_no+"  |  Page "+page,W-M,H-30,{align:"right"})}
  function room(h){if(y+h>H-60){foot();doc.addPage();page++;head()}}
  function sec(t){room(60);doc.setFont("helvetica","bold");doc.setFontSize(10.5);c(G,"setTextColor");doc.text(t,M,y);c([221,227,220],"setDrawColor");doc.setLineWidth(.7);doc.line(M,y+6,W-M,y+6);y+=22}
  function grid(rows){
    var cw=(W-2*M-12)/2;
    for(var i=0;i<rows.length;i+=2){
      var pair=[rows[i],rows[i+1]],hs=pair.map(function(r){return r?doc.splitTextToSize(r[1]||"None",cw-16).length:0}),h=26+12*Math.max.apply(null,hs);
      room(h+6);
      pair.forEach(function(r,k){if(!r)return;var x=M+k*(cw+12);c(MIST,"setFillColor");doc.roundedRect(x,y,cw,h,3,3,"F");doc.setFont("helvetica","normal");doc.setFontSize(8);c(MUTE,"setTextColor");doc.text(r[0],x+8,y+12);doc.setFont("helvetica","bold");doc.setFontSize(10.5);c(INK,"setTextColor");doc.text(doc.splitTextToSize(r[1]||"None",cw-16),x+8,y+26)});
      y+=h+6;
    }
    y+=10;
  }
  head();
  sec("Business information");
  grid([["Business legal name",d.business_name],["DBA",d.dba],["EIN",d.ein],["Business type",d.entity_type],["Industry",d.industry],["Business start date",d.start_date],["Business address",d.address+", "+d.city+", "+d.state+" "+d.zip],["Business phone",d.phone],["Website",d.website],["Average monthly revenue",d.monthly_revenue],["Amount requested",d.amount_requested],["Use of funds",d.use_of_funds],["Current advances or loans",d.existing_advances],["Balance owed",d.advance_balance],["How they heard about us",d.referral_source?d.referral_source+(d.referred_by?": "+d.referred_by:""):"Not given"]].concat(d.product_interest?[["Product interest",d.product_interest.replace(/-/g," ")]]:[]));
  sec("Owner information");
  grid([["Owner full legal name",d.owner_name],["Title",d.owner_title],["Ownership",d.ownership_pct+"%"],["Date of birth",d.dob],["Social Security number",meta.ssn],["Estimated credit score",d.credit_range],["Email",d.owner_email],["Mobile phone",d.owner_phone],["Home address",d.home_address+", "+d.home_city+", "+d.home_state+" "+d.home_zip]]);
  sec("Documents");
  doc.setFont("helvetica","normal");doc.setFontSize(9.5);c(INK,"setTextColor");
  var dl=docs.length?docs.map(function(n){return"- "+n}):["No documents uploaded. Bank statements to follow by email."];
  doc.setFont("helvetica","normal");dl.forEach(function(t){var ls=doc.splitTextToSize(t,W-2*M);room(ls.length*13);doc.text(ls,M,y);y+=ls.length*13});y+=16;
  sec("Authorization");
  doc.setFont("helvetica","normal");doc.setFontSize(8.8);c([51,80,74],"setTextColor");
  AUTH.forEach(function(p){var ls=doc.splitTextToSize(p,W-2*M);room(ls.length*11.5+6);doc.text(ls,M,y);y+=ls.length*11.5+6});y+=10;room(20);doc.setFont("helvetica","italic");doc.text("Solivé Funding is a trade name of Sun Queen Acres LLC.",M,y);doc.setFont("helvetica","normal");y+=20;
  room(190);sec("Signature");
  var sh=62,sw=sh*sig.ratio;if(sw>250){sw=250;sh=sw/sig.ratio}var top=y+62-sh;doc.addImage(sig.url,"PNG",M,top,sw,sh,undefined,"FAST");y+=66;
  c(INK,"setDrawColor");doc.setLineWidth(.8);doc.line(M,y,M+250,y);doc.line(M+290,y,W-M,y);
  doc.setFont("helvetica","bold");doc.setFontSize(10);c(INK,"setTextColor");doc.text(doc.splitTextToSize(stamp(meta.signed_at),W-2*M-290)[0],M+290,y-8);
  y+=13;doc.setFont("helvetica","normal");doc.setFontSize(8.5);c(MUTE,"setTextColor");doc.text(d.owner_name+", "+d.owner_title,M,y);doc.text("Date signed",M+290,y);
  y+=24;c(MIST,"setFillColor");doc.roundedRect(M,y,W-2*M,64,3,3,"F");doc.setFontSize(8);c(MUTE,"setTextColor");
  doc.text("Electronic signature record",M+10,y+15);
  doc.text("Signed by "+d.owner_name+" ("+d.owner_email+") on "+stamp(meta.signed_at)+".",M+10,y+29);
  doc.text("IP address: "+(meta.ip||"not available")+"   |   Device: "+device()+"   |   Method: "+(d.signature_method==="draw"?"drawn":"typed"),M+10,y+42);
  doc.text("Application "+meta.app_no+"   |   Record ID "+meta.id,M+10,y+55);
  foot();
  return doc.output("blob");
}

function safe(n){return String(n).replace(/[^A-Za-z0-9._-]+/g,"_").slice(-80)}
function notify(d,meta,docs){
  try{return fetch(NOTIFY,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({_subject:"Signed application "+meta.app_no+": "+d.business_name,application:meta.app_no,business:d.business_name,amount:d.amount_requested,monthlyRevenue:d.monthly_revenue,useOfFunds:d.use_of_funds,owner:d.owner_name,email:d.owner_email,phone:d.owner_phone,state:d.state,documents:docs.length+" uploaded"+(d.statements_later?", statements to follow by email":"")+(d.product_interest?", product: "+d.product_interest:""),signedPdf:"Supabase Storage, applications/"+meta.id+"/"})}).catch(function(){})}catch(e){return Promise.resolve()}
}

var MAILER="https://script.google.com/macros/s/AKfycby8u52ORyqaUhh5fi0kYSFHKHd38sYpSkRBwB60kg_Jiag5SveHWh6i9ce3dr0yY9bq/exec";function b64(blob){return new Promise(function(r,j){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.onerror=j;fr.readAsDataURL(blob)})}async function sendMail(d,meta,docs,blob){try{var u=await b64(blob);await fetch(MAILER,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({id:meta.id,pdf:u})})}catch(e){return notify(d,meta,docs)}}
async function submit(){
  if(!/^https:\/\//.test(SB_URL)||!window.supabase||!window.jspdf){err.textContent="Online signing is not available right now. Please email us at info@solivefunding.com.";return}
  if(v("sxq7")){form.hidden=true;$("apDone").hidden=false;return}
  next.disabled=true;back.disabled=true;
  var sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  var d=data(),docs=[];
  try{
    stat.textContent="Saving your application...";
    var r=await sb.rpc("solive_start_application",{p:d});if(r.error)throw r.error;var meta=r.data;meta.ssn=v("ssn");
    var all=files.stm.map(function(f){return["Bank statement",f]}).concat(files.oth.map(function(f){return["Document",f]})),up=[],failed=[];
    for(var i=0;i<all.length;i++){
      stat.textContent="Uploading documents ("+(i+1)+" of "+all.length+")...";
      var f=all[i][1],path=meta.id+"/docs/"+(i+1)+"-"+safe(f.name);
      var u=await sb.storage.from(BUCKET).upload(path,f,{contentType:f.type||"application/octet-stream",upsert:false});
      if(u.error)failed.push(f.name);else{up.push(path);docs.push(all[i][0]+": "+f.name)}
    }
    stat.textContent="Creating your signed application...";
    var sig=await sigImage(),blob=makePdf(d,meta,sig,docs),pdfPath=meta.id+"/"+meta.app_no+"-signed-application.pdf";
    var p=await sb.storage.from(BUCKET).upload(pdfPath,blob,{contentType:"application/pdf",upsert:false});if(p.error)throw p.error;
    var fin=await sb.rpc("solive_finish_application",{p_id:meta.id,p_pdf:pdfPath,p_files:up});if(fin.error)throw fin.error;
    await sendMail(d,meta,docs,blob);
    try{if(window.gtag)gtag("event","generate_lead",{form_id:"full_application"})}catch(e){}
    pdfUrl=URL.createObjectURL(blob);
    $("doneNo").textContent=meta.app_no;var a=$("doneDl");a.href=pdfUrl;a.setAttribute("download","Solive Funding Application "+meta.app_no+".pdf");
    if(failed.length){var w=document.createElement("p");w.textContent="These files did not upload: "+failed.join(", ")+". Please email them to info@solivefunding.com.";a.parentNode.insertBefore(w,a)}
    clearDraft();form.hidden=true;$("apDone").hidden=false;$("apDone").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(e){
    stat.textContent="";err.textContent="Something went wrong submitting your application. Please try again, or email us at info@solivefunding.com.";
    next.disabled=false;back.disabled=false;
  }
}
show();
})();
