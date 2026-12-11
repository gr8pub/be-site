// Points the news link at the visitor's own country, worked out on their device from the time zone.
(function(){
 var cc=ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone];if(!cc)return;
 var here=new Intl.DisplayNames(["en"],{type:"region"}).of(cc),a=document.getElementById("localNews");
 document.getElementById("localHead").textContent="Today's news from "+here;
 a.textContent="Open Google News for "+here;a.href="https://news.google.com/search?hl=en-GB&q="+encodeURIComponent(here+" news today");
 document.getElementById("localQuiz").href="world.html?c="+cc;
})();
