var URL_BASE=location.origin+location.pathname;
var DARES=["Ring or visit someone you haven't spoken to in a month.","Take a ten minute walk and tell me one thing you noticed.","Share one dish you love and who taught you."];
var WORDS=["a bit sure","fairly sure","very sure"];
var $=function(i){return document.getElementById(i)},pick=null,sure=null,dare=null,inc=null,mine=null;
function kids(id){return [].slice.call($(id).children)}
function press(list,x){list.forEach(function(y){y.setAttribute("aria-pressed",y===x?"true":"false")})}
kids("opts").forEach(function(x,i){x.onclick=function(){if($("lock").dataset.locked)return;press(kids("opts"),x);pick=i;$("lock").disabled=sure===null}});
kids("sure").forEach(function(x,i){x.onclick=function(){if($("lock").dataset.locked)return;press(kids("sure"),x);sure=i;$("lock").disabled=pick===null}});
kids("dares").forEach(function(x,i){x.onclick=function(){press(kids("dares"),x);dare=i;$("copy").disabled=false;$("msg").textContent=""}});
function show(id){var s=$(id);s.hidden=false;var h=s.querySelector("h2");if(h.tabIndex<0)h.focus();s.scrollIntoView({behavior:"smooth",block:"nearest"})}
function theirs(){return (inc.r?"right":"wrong")+" and "+WORDS[inc.s]}
function readCode(c){var m=/#([sb])-([rw])([0-2])-([0-2])(?![0-9])/.exec(c);if(!m)return false;
 inc={back:m[1]==="b",r:m[2]==="r",s:+m[3],d:+m[4]};$("loop").hidden=false;
 if(inc.back){$("loopH").textContent="Loop closed. You both win.";$("loopP").textContent="Plus 3 points each. They were "+theirs()+". Their challenge back to you: "+DARES[inc.d]}
 else{$("loopH").textContent="Someone sent you their half";$("loopP").textContent="Have your own go first. Then you'll see how they did and what they've challenged you to.";if(mine!==null)reveal()}return true}
function reveal(){$("loopH").textContent="Their half";$("loopP").textContent="They were "+theirs()+". Their challenge to you: "+DARES[inc.d]+" Send one back below and you both score 3.";
 $("h4").textContent="4. Close the loop: send one back";$("pickText").textContent="Pick a challenge to send back to them.";$("copy").textContent="Copy my reply";$("msg").textContent=""}
readCode(location.hash);window.addEventListener("hashchange",function(){readCode(location.hash)});
$("use").onclick=function(){if(readCode($("in").value)){$("bad").textContent="";$("got").open=false;$("loop").scrollIntoView({block:"nearest"})}else $("bad").textContent="I can't find a code in that. It looks like #s-r1-0 at the end of their message."};
$("lock").onclick=function(){this.dataset.locked=1;this.disabled=true;show("s2")};
kids("lines").forEach(function(x,i){x.onclick=function(){
 if($("lines").dataset.done)return;$("lines").dataset.done=1;x.setAttribute("aria-pressed","true");
 var right=pick===1,found=i===1,pts=right?[1,2,3][sure]:[0,-1,-3][sure];mine=(right?"r":"w")+sure;
 $("verdict").textContent="Your gut was "+(right?"right":"wrong")+" and you were "+WORDS[sure]+": "+(pts>0?"plus ":pts<0?"minus ":"")+Math.abs(pts)+" points. You "+(found?"found the proof.":"picked a different line. Check who it's about and at what age.");
 if(inc&&!inc.back)reveal();
 show("s3");party(right,$("s3"));$("s6").hidden=false;$("s4").hidden=false;$("s5").hidden=false}});
kids("myth").forEach(function(x,i){x.onclick=function(){if($("myth").dataset.done)return;$("myth").dataset.done=1;x.setAttribute("aria-pressed","true");$("mythV").textContent=(i===0?"Yes, it's a myth.":"Not quite: it's a myth.");$("mythA").hidden=false;party(i===0,$("myth").parentNode)}});
$("copy").onclick=function(){
 var reply=inc&&!inc.back,link=URL_BASE+"#"+(reply?"b":"s")+"-"+mine+"-"+dare;
 var t=(reply?"Back at you. I've done this week's half. My challenge: ":"I've done this week's half. Your turn. My challenge: ")+DARES[dare]+"\n"+link;
 $("msg").textContent=t;
 var no=function(){$("copied").textContent="Select the message above and copy it."};
 var ok=function(){$("copied").textContent=reply?"Copied. Send it back: that closes the loop, plus 3 points each.":"Copied. Paste it into any chat."};
 try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}};
