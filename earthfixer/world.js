var $=function(i){return document.getElementById(i)};
var TOPICS=[
 {code:"IT.NET.USER.ZS",ask:"Who do you know who still struggles to get online, and what do they miss?",about:"the internet",q:"(internet OR broadband)",label:"the share of people using the internet"},
 {code:"SL.UEM.TOTL.ZS",ask:"Who do you know who is looking for work right now? What would help them?",about:"jobs",q:"(unemployment OR jobs OR hiring)",label:"the unemployment rate (an international estimate)"},
 {code:"AG.LND.FRST.ZS",ask:"Is there a tree or green place you remember from childhood? Is it still there?",about:"forests",q:"(forest OR forests OR deforestation)",label:"the share of land covered by forest"},
 {code:"EG.ELC.ACCS.ZS",ask:"When did the power last go off for you or your family, and what stopped?",about:"electricity",q:"(electricity OR blackout)",label:"the share of people with electricity"},
 {code:"SL.AGR.EMPL.ZS",ask:"Who grows some of the food you eat? What do you know about their year?",about:"farming",q:"(farming OR farmers OR agriculture)",label:"the share of workers in farming (an international estimate)"},
 {code:"SP.URB.TOTL.IN.ZS",ask:"Who in your family moved to a town or city, or stayed behind, and why?",about:"towns and housing",q:"(urban OR housing)",label:"the share of people living in towns and cities"}];
var OPTIONS=["Fell by 1 point or more","Changed by less than 1 point","Rose by 1 to 10 points","Rose by more than 10 points"];
var now=new Date().toISOString().slice(0,10),turn=0;
// A shared link carries its date, so a friend gets the same question.
var sentDay=(/[?&]d=(\d{4}-\d{2}-\d{2})\b/.exec(location.search)||[])[1];
var age=sentDay?(Date.parse(now)-Date.parse(sentDay))/86400000:-1;
var today=age>=0&&age<=31?sentDay:now;
var DARES=["Ring or visit someone you haven't spoken to in a month.","Take a ten minute walk and tell me one thing you noticed.","Share one dish you love and who taught you."];
var SAID={r:"got it first time",t:"got it on the second go",w:"missed it"};
var inc=(/^#([sb])-([rtw])-([0-2])$/.exec(location.hash)||null),mine="w",dare=-1;
var names=new Intl.DisplayNames(["en"],{type:"region"});

function bucket(d){return d<=-1?0:d<1?1:d<=10?2:3}
function puzzle(rows){
 var have={};rows.forEach(function(r){if(typeof r.value==="number")have[r.date]=r.value});
 var y1=Object.keys(have).map(Number).sort(function(a,b){return b-a}).filter(function(y){return have[y-10]!==undefined})[0];
 if(!y1)return null;
 var d=Math.round((have[y1]-have[y1-10])*10)/10;
 return {y0:y1-10,y1:y1,answer:bucket(d),proof:(y1-10)+": "+have[y1-10].toFixed(1)+"%. "+y1+": "+have[y1].toFixed(1)+"%. Change: "+d+" points."}}
function getJson(url,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||6000);
 return fetch(url,{signal:c.signal,referrerPolicy:"no-referrer",credentials:"omit"}).then(function(r){
  if(!r.ok)throw "answered with error "+r.status;
  return r.json().catch(function(){throw "sent something that isn't data"})},function(){throw c.signal.aborted?"took too long":"couldn't be reached from here"}).finally(function(){clearTimeout(t)})}
var PROBLEMS=[];
var STORED=getJson("figures.json").catch(function(){return null});
// Checked 11 December 2026. Used when no local figures can be loaded, so there is always a game.
var BUILTIN=[
 {q:"Of all the food wasted worldwide in 2022, what share was wasted in households?",options:["About 20%","About 40%","About 60%","About 80%"],answer:2,proof:"The UN Environment Programme found 60% happened in households.",url:"https://www.unep.org/index.php/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report",src:"Check it at the UN Environment Programme",about:"food waste",ask:"What did you last throw away, and why?"},
 {q:"In 2019, what share of the world's people lived where WHO air quality guideline levels were not met?",options:["About 39%","About 59%","About 79%","About 99%"],answer:3,proof:"The World Health Organization puts it at 99%.",url:"https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health",src:"Check it at the World Health Organization",about:"air pollution",ask:"When did you last notice the air where you live?"},
 {q:"What share of adults don't meet the recommended levels of physical activity?",options:["About 11%","About 31%","About 51%","About 71%"],answer:1,proof:"The World Health Organization puts it at 31%.",url:"https://www.who.int/news-room/fact-sheets/detail/physical-activity",src:"Check it at the World Health Organization",about:"parks and sport",ask:"Where did you last walk or play just for the joy of it?"}];
function dayNumber(){return Math.floor(Date.parse(today+"T00:00:00Z")/86400000)}
function newsLink(cc,about){
 var here=names.of(cc);$("newsHead").textContent="News from "+here+" about "+about;
 $("newsGo").href="https://news.google.com/search?hl=en-GB&q="+encodeURIComponent(here+" "+about);
 $("newsGo").textContent="Open Google News for "+here}
function show(cc,x){
 $("q").textContent=x.q;$("data").href=x.url;$("data").textContent=x.src;newsLink(cc,x.about);
 $("own").textContent="Want to look after the "+names.of(cc)+" page? Translate it or suggest better questions.";
 var tries=0;
 x.options.forEach(function(o,i){var b=document.createElement("button");b.type="button";b.textContent=o;b.onclick=function(){
  if(!$("result").hidden||b.disabled)return;var right=i===x.answer;tries++;
  if(!right&&tries<2){b.disabled=true;$("again").textContent="Not that one. You have one more guess.";party(false,$("opts"));return}
  $("again").textContent="";window.MINE=right?(tries===1?"r":"t"):"w";b.setAttribute("aria-pressed","true");
  $("verdict").textContent=right?(tries===1?"Right first time!":"Got it on your second go!"):"Not this time. It was: "+x.options[x.answer]+".";$("proof").textContent=x.proof;$("ask").textContent=x.ask;$("result").hidden=false;party(right,$("result"));
  if(inc){$("theirs").textContent=(inc[1]==="b"?"They played yours and sent one back. ":"")+"Them: "+SAID[inc[2]]+". You: "+SAID[window.MINE]+". Their challenge to you: "+DARES[+inc[3]];$("theirs").hidden=false}};$("opts").appendChild(b)})}
function local(cc,area,t,p){
 var here=names.of(cc),where=area.code===cc?here:area.name;
 if(area.code!==cc){$("note").textContent="No suitable figures for "+here+", so this question is about "+area.name+".";$("note").hidden=false}
 show(cc,{q:"In "+where+", how did "+t.label+" change between "+p.y0+" and "+p.y1+"?",options:OPTIONS,answer:p.answer,proof:p.proof,
  url:"https://api.worldbank.org/v2/country/"+area.code+"/indicator/"+t.code+"?format=json&per_page=60&date="+(+today.slice(0,4)-20)+":"+today.slice(0,4),src:"See the figures we used (World Bank, plain data)",about:t.about,ask:t.ask})}
function loadPuzzle(cc,mine){
 var n=dayNumber(),here=names.of(cc);
 clearInterval(window.WAIT);var done=false,secs=0;
 $("q").textContent="Getting figures for "+here+". This can take up to a minute.";$("opts").textContent="";$("again").textContent="";
 var count=document.createElement("p");count.className="mute";$("opts").appendChild(count);
 var skip=document.createElement("button");skip.type="button";skip.textContent="Don't wait, give me a world question";$("opts").appendChild(skip);
 window.WAIT=setInterval(function(){secs++;count.textContent=secs+(secs===1?" second":" seconds")},1000);
 function finish(){if(done||mine!==turn)return false;done=true;clearInterval(window.WAIT);$("opts").textContent="";return true}
 skip.onclick=function(){builtin("was skipped by the visitor")};$("result").hidden=true;$("note").hidden=true;$("theirs").hidden=true;
 dare=-1;$("story").value="";$("share").disabled=true;$("shared").textContent="";dareButtons();
 function builtin(why){if(!finish())return;PROBLEMS.push("No local figures for "+here+(why?": the World Bank "+why:""));
  $("note").textContent="Local figures for "+here+" aren't available right now, so here is a question about the whole world.";$("note").hidden=false;
  show(cc,BUILTIN[n%BUILTIN.length])}
 function pick(rowsFor,area){for(var i=0;i<TOPICS.length;i++){var t=TOPICS[(n+i)%TOPICS.length],p=puzzle(rowsFor(t.code));if(p){if(finish())local(cc,area,t,p);return true}}return false}
 function fromFile(file){
  var areas=[{code:cc,name:here}],r=file&&file.regions&&file.regions[cc];
  if(r)areas.push({code:r.id,name:"the "+r.name+" region",link:r.link});areas.push({code:"WLD",name:"the world as a whole",link:"1W"});
  return areas.some(function(area){var d=file&&file.data&&file.data[area.code];if(!d)return false;
   return pick(function(code){return Object.keys(d[code]||{}).map(function(y){return {date:y,value:d[code][y]}})},area)})}

 function live(tries){
  var t=TOPICS[(n+tries)%TOPICS.length];
  getJson("https://api.worldbank.org/v2/country/"+cc+"/indicator/"+t.code+"?format=json&per_page=60&date="+(+today.slice(0,4)-20)+":"+today.slice(0,4),20000).then(function(j){
   if(done||mine!==turn)return;var p=puzzle(j[1]||[]);
   if(p){if(finish())local(cc,{code:cc,name:here},t,p)}else if(tries<2)live(tries+1);else builtin("")}).catch(function(why){builtin(typeof why==="string"?why:"sent something unexpected")})}
 STORED.then(function(file){if(mine!==turn)return;if(!fromFile(file))live(0)})}
function dareButtons(){var box=$("dares");box.textContent="";DARES.forEach(function(d,i){var b=document.createElement("button");b.type="button";b.textContent=d;b.setAttribute("aria-pressed","false");
 b.onclick=function(){dare=i;Array.prototype.forEach.call(box.children,function(x){x.setAttribute("aria-pressed",String(x===b))});$("share").disabled=false};box.appendChild(b)})}
function go(cc){turn++;loadPuzzle(cc,turn)}
if(inc)$("incoming").hidden=false;

var codes={};Object.keys(ZONES).forEach(function(z){codes[ZONES[z]]=1});delete codes.AQ;
Object.keys(codes).sort(function(a,b){return names.of(a).localeCompare(names.of(b))}).forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=names.of(c);$("country").appendChild(o)});
var asked=(/[?&]c=([A-Z]{2})\b/.exec(location.search)||[])[1];
var zone=ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone];
var lang=((navigator.language||"").split("-")[1]||"").toUpperCase();
var start=[asked,zone,lang,"GB"].filter(function(c){return c&&codes[c]})[0];
$("country").value=start;$("country").onchange=function(){inc=null;$("incoming").hidden=true;today=now;history.replaceState(null,"",location.pathname+"?c="+this.value);go(this.value)};
$("share").onclick=function(){
 var cc=$("country").value,link=location.origin+location.pathname+"?c="+cc+"&d="+today+"#"+(inc&&inc[1]==="s"?"b":"s")+"-"+window.MINE+"-"+dare;
 var words=$("story").value.trim();
 var t="I've done the question about "+names.of(cc)+". "+(words?"What it looks like for me: "+words+" ":"")+"Your turn. My challenge: "+DARES[dare]+"\n"+link;
 var copy=function(){try{navigator.clipboard.writeText(t).then(function(){$("shared").textContent="Copied. Paste it into any chat. They see how you did after their own go."},function(){$("shared").textContent=t})}catch(e){$("shared").textContent=t}};
 if(navigator.share)navigator.share({text:t}).catch(copy);else copy()};
// Reload only for a friend's code. The quiz button also changes the address, and must not reset the country.
window.addEventListener("hashchange",function(){if(/^#[sb]-[rtw]-[0-2]$/.test(location.hash))location.reload()});
go(start);
