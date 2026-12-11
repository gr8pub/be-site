var $=function(i){return document.getElementById(i)};
var TOPICS=[
 {code:"IT.NET.USER.ZS",label:"the share of people using the internet"},
 {code:"SL.UEM.TOTL.ZS",label:"the unemployment rate (an international estimate)"},
 {code:"AG.LND.FRST.ZS",label:"the share of land covered by forest"},
 {code:"EG.ELC.ACCS.ZS",label:"the share of people with electricity"},
 {code:"SL.AGR.EMPL.ZS",label:"the share of workers in farming (an international estimate)"},
 {code:"SP.URB.TOTL.IN.ZS",label:"the share of people living in towns and cities"}];
var OPTIONS=["Fell by 1 point or more","Changed by less than 1 point","Rose by 1 to 10 points","Rose by more than 10 points"];
var NEWSNAME={HK:"hongkong",MM:"burma",CI:"ivorycoast"};
var BLOCK=/\b(elect\w*|vot(e|es|ing)|part(y|ies)|president\w*|minister\w*|war|attack\w*|kill\w*|dead|death\w*|dies|died|murder\w*|crime|police|court|arrest\w*|migrant\w*|immigra\w*|asylum|protest\w*|religio\w*|sex\w*|rape\w*|abuse\w*|suicide\w*|shoot\w*|shot|stab\w*|bomb\w*|terror\w*|casino|betting)\b/i;
var STOP={the:1,and:1,for:1,with:1,from:1,that:1,this:1,after:1,over:1,says:1,said:1,new:1,will:1,has:1,have:1,are:1,its:1,his:1,her:1,more:1,how:1,why:1,what:1};
var today=new Date().toISOString().slice(0,10),turn=0;
var names=new Intl.DisplayNames(["en"],{type:"region"});

function bucket(d){return d<=-1?0:d<1?1:d<=10?2:3}
function puzzle(rows){
 var have={};rows.forEach(function(r){if(typeof r.value==="number")have[r.date]=r.value});
 var y1=Object.keys(have).map(Number).sort(function(a,b){return b-a}).filter(function(y){return have[y-10]!==undefined})[0];
 if(!y1)return null;
 var d=Math.round((have[y1]-have[y1-10])*10)/10;
 return {y0:y1-10,y1:y1,answer:bucket(d),proof:(y1-10)+": "+have[y1-10].toFixed(1)+"%. "+y1+": "+have[y1].toFixed(1)+"%. Change: "+d+" points."}}
function words(t){return t.toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2&&!STOP[w]})}
// "Trending" by script: a story counts for more the more different outlets carry something like it.
function blocked(d){return BLOCKED.some(function(b){return d===b||String(d).endsWith("."+b)})}
function rank(arts){
 var list=arts.filter(function(a){return a.url&&a.url.indexOf("https://")===0&&a.title&&!BLOCK.test(a.title)&&!blocked(a.domain)})
  .map(function(a){return {title:a.title,url:a.url,domain:a.domain,w:words(a.title)}});
 function like(a,b){return a.w.filter(function(w){return b.w.indexOf(w)>=0}).length>=3}
 list.forEach(function(a){var d={};list.forEach(function(b){if(b!==a&&b.domain!==a.domain&&like(a,b))d[b.domain]=1});a.n=1+Object.keys(d).length});
 var out=[];list.slice().sort(function(a,b){return b.n-a.n}).forEach(function(a){if(out.length<4&&!out.some(function(o){return o.domain===a.domain||like(o,a)}))out.push(a)});
 return out}
function getJson(url){var c=new AbortController(),t=setTimeout(function(){c.abort()},15000);
 return fetch(url,{signal:c.signal,referrerPolicy:"no-referrer",credentials:"omit"}).then(function(r){
  if(!r.ok)throw "answered with error "+r.status;
  return r.json().catch(function(){throw "sent something that isn't data"})},function(){throw c.signal.aborted?"took too long":"couldn't be reached from here"}).finally(function(){clearTimeout(t)})}
var PROBLEMS=[];
function retry(box,cc){var b=document.createElement("button");b.type="button";b.textContent="Try again";b.onclick=function(){go(cc)};box.appendChild(b)}

// Country first; if the World Bank has nothing suitable, its region; then the whole world.
function loadPuzzle(cc,mine){
 var n=Math.floor(Date.parse(today+"T00:00:00Z")/86400000),here=names.of(cc);
 $("q").textContent="Loading the figures.";$("opts").textContent="";$("result").hidden=true;$("note").hidden=true;
 function fail(why){if(mine!==turn)return;PROBLEMS.push("Figures for "+here+": the World Bank "+why);
  $("q").textContent="The figures didn't load: the World Bank "+why+".";retry($("opts"),cc)}
 function tryArea(area,tries,rest){
  if(tries>=TOPICS.length){if(rest.length)rest[0]();else{PROBLEMS.push("No figures at all for "+here);$("q").textContent="No suitable figures for "+here+" right now. Try another country.";retry($("opts"),cc)}return}
  var t=TOPICS[(n+tries)%TOPICS.length];
  getJson("https://api.worldbank.org/v2/country/"+area.code+"/indicator/"+t.code+"?format=json&per_page=60&date="+(+today.slice(0,4)-20)+":"+today.slice(0,4)).then(function(j){
   if(mine!==turn)return;var p=puzzle(j[1]||[]);
   if(!p){tryArea(area,tries+1,rest);return}
   if(area.code!==cc){$("note").textContent="No suitable World Bank figures for "+here+", so this question is about "+area.name+".";$("note").hidden=false;PROBLEMS.push("Used "+area.name+" instead of "+here)}
   show(area,t,p)}).catch(function(why){fail(typeof why==="string"?why:"sent something unexpected")})}
 function world(){tryArea({code:"WLD",name:"the world as a whole",link:"1W"},0,[])}
 function region(){getJson("https://api.worldbank.org/v2/country/"+cc+"?format=json").then(function(j){
   if(mine!==turn)return;var r=j[1]&&j[1][0]&&j[1][0].region;
   if(r&&/^[A-Z]{3}$/.test(r.id))tryArea({code:r.id,name:"the "+r.value.trim()+" region",link:r.iso2code},0,[world]);else world()}).catch(function(why){fail(typeof why==="string"?why:"sent something unexpected")})}
 function show(area,t,p){
  $("q").textContent=(area.code===cc?"In "+here:"In "+area.name)+", how did "+t.label+" change between "+p.y0+" and "+p.y1+"?";
  $("data").href="https://data.worldbank.org/indicator/"+t.code+"?locations="+encodeURIComponent(area.link||cc);
  OPTIONS.forEach(function(o,i){var b=document.createElement("button");b.textContent=o;b.onclick=function(){
   if(!$("result").hidden)return;var right=i===p.answer;b.setAttribute("aria-pressed","true");
   $("verdict").textContent=right?"Right!":"Not this time. It was: "+OPTIONS[p.answer]+".";$("proof").textContent=p.proof;
   $("ask").textContent="Where have you seen this change, or not seen it, in your own life?";$("result").hidden=false;party(right,$("result"))};$("opts").appendChild(b)})}
 tryArea({code:cc,name:here},0,[region])}
function loadNews(cc,mine){
 var name=NEWSNAME[cc]||names.of(cc).toLowerCase().replace(/[^a-z]/g,"");
 $("news").textContent="";$("newsState").textContent="Looking.";$("newsState").hidden=false;
 getJson("https://api.gdeltproject.org/api/v2/doc/doc?mode=ArtList&format=json&maxrecords=75&timespan=3d&query="+encodeURIComponent("sourcecountry:"+name+" sourcelang:english")).then(function(j){
  if(mine!==turn)return;var top=rank(j.articles||[]);
  if(!top.length){PROBLEMS.push("No headlines for "+names.of(cc));$("newsState").textContent="No English-language headlines found for "+names.of(cc)+" just now. Some countries have few, and our filter removes others.";return}
  $("newsState").hidden=true;
  top.forEach(function(a){var li=document.createElement("li"),l=document.createElement("a");l.rel="noopener";l.href=a.url;l.textContent=a.title;li.appendChild(l);
   li.appendChild(document.createTextNode(" ("+a.domain+(a.n>1?", similar in "+a.n+" outlets":"")+") "));
   var r=document.createElement("button");r.type="button";r.className="report";r.textContent="Report";
   r.onclick=function(){FLAGGED.push({title:a.title,url:a.url,domain:a.domain});li.textContent="Reported and hidden for this visit. Send your feedback below so we hear about it."};
   li.appendChild(r);$("news").appendChild(li)});
 }).catch(function(why){if(mine!==turn)return;why=typeof why==="string"?why:"sent something unexpected";PROBLEMS.push("Headlines for "+names.of(cc)+": the news service "+why);
  $("newsState").textContent="Headlines didn't load: the news service "+why+". ";retry($("newsState"),cc)})}
function go(cc){turn++;loadPuzzle(cc,turn);loadNews(cc,turn)}

var codes={};Object.keys(ZONES).forEach(function(z){codes[ZONES[z]]=1});delete codes.AQ;
Object.keys(codes).sort(function(a,b){return names.of(a).localeCompare(names.of(b))}).forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=names.of(c);$("country").appendChild(o)});
var asked=(/[?&]c=([A-Z]{2})\b/.exec(location.search)||[])[1];
var zone=ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone];
var lang=((navigator.language||"").split("-")[1]||"").toUpperCase();
var start=[asked,zone,lang,"GB"].filter(function(c){return c&&codes[c]})[0];
$("country").value=start;$("country").onchange=function(){go(this.value)};
$("share").onclick=function(){
 var link=location.origin+location.pathname+"?c="+$("country").value,t="I tried today's puzzle about "+names.of($("country").value)+". Your turn: "+link;
 var no=function(){$("shared").textContent=t};
 if(navigator.share){navigator.share({text:t}).catch(no);return}
 try{navigator.clipboard.writeText(t).then(function(){$("shared").textContent="Copied. Paste it into any chat."},no)}catch(e){no()}};
go(start);
