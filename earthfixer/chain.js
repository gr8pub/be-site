// "Follow the chain": one checked fact for each part of daily life, then questions to trace it. Facts opened 11 December 2026.
var CHAIN=[
 {k:"Breathe",fact:"WHO says that in 2019, 99% of the world's people lived where its air quality guideline levels were not met.",src:"WHO: outdoor air",url:"https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health",
  steps:["What is burnt near you, and for what: cooking, power, transport, rubbish?","Who makes or sells that fuel or machine?","How does the smoke travel to your door?","Where do the leftovers and ash go?","Who gains from how it is done now, and who breathes the cost?"],
  tryit:"Find the nearest air quality reading to you. Note who runs the monitor and how far away it is."},
 {k:"Eat",fact:"The UN Environment Programme counted 1.05 billion tonnes of food waste in 2022, including inedible parts. 60% of it happened in households.",src:"UNEP: Food Waste Index 2024",url:"https://www.unep.org/index.php/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report",
  steps:["Pick one thing on your plate. Where was it grown or raised?","What went into it: water, soil, feed, fuel, work?","How many hands and journeys before it reached you?","What part gets thrown away, and where does it go?","Who earns most along the way, and who earns least?"],
  tryit:"For three days, write down the food you throw away and why."},
 {k:"Sleep",fact:"A WHO Europe page from 2011 cites guidance of less than 30 decibels in bedrooms at night for good quality sleep.",src:"WHO Europe: noise",url:"https://www.who.int/Europe/news-room/fact-sheets/item/noise",
  steps:["What do you hear or see at night: traffic, aircraft, machines, lights?","What business or habit produces it?","How does it get into your bedroom, and why at that hour?","What do your mattress and bedding contain, and where will they end up?","Who could change it: you, a neighbour, a company, a council?"],
  tryit:"Tonight, note what wakes you or keeps you up, and the time."},
 {k:"Play",fact:"WHO says 31% of adults and 86% of adolescents do not meet its recommended levels of physical activity.",src:"WHO: physical activity",url:"https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  steps:["Where can you move or play near home without paying?","Who looks after that place, and with what money?","How do you get there, and could a child get there alone?","What is your kit made of, and where does it go when it wears out?","Who is missing from that place, and why?"],
  tryit:"Walk to your nearest open space with someone. Time it and notice what gets in the way."}];
var STAGES=["Where it starts","Who makes it","How it reaches you","Where it ends up","Who gains, who pays"];
(function(){
 var box=document.getElementById("chain"),tabs=document.getElementById("tabs");
 function el(tag,text,to){var e=document.createElement(tag);e.textContent=text;to.appendChild(e);return e}
 function show(i){
  var c=CHAIN[i];box.textContent="";
  Array.prototype.forEach.call(tabs.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  el("p",c.fact,box);var p=el("p","",box),a=el("a",c.src,p);a.href=c.url;a.rel="noopener";
  var ol=el("ol","",box);c.steps.forEach(function(s,j){var li=el("li","",ol);el("strong",STAGES[j]+". ",li);li.appendChild(document.createTextNode(s))});
  var t=el("p","",box);el("strong","Try this week: ",t);t.appendChild(document.createTextNode(c.tryit));
 }
 CHAIN.forEach(function(c,i){var b=el("button",c.k,tabs);b.type="button";b.onclick=function(){show(i)}});
 show(Math.floor(Date.now()/86400000)%CHAIN.length);
})();
