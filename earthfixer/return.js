(function(){
var $=function(i){return document.getElementById(i)};
function pad(n){return (n<10?"0":"")+n}
$("ics").onclick=function(){
 var t=$("when").value.split(":"),d=new Date();d.setDate(d.getDate()+1);
 var day=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
 var url=location.origin+location.pathname;
 var txt=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//EarthFixer//EN","BEGIN:VEVENT",
 "UID:earthfixer-"+day+"@reminder","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+day+"T"+t[0]+t[1]+"00",
 "DURATION:PT10M","SUMMARY:EarthFixer: one question, one check","DESCRIPTION:Play one question and check one source. "+url,
 "RRULE:FREQ=DAILY;COUNT=7","END:VEVENT","END:VCALENDAR"].join("\r\n");
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/calendar"}));a.download="earthfixer-reminder.ics";
 document.body.appendChild(a);a.click();a.remove();
 $("icsnote").textContent="Done. Open the file and your calendar adds seven daily reminders. Delete them whenever you like.";
};
function setLat(){$("lat").href="https://www.google.com/search?q="+encodeURIComponent($("q").textContent+" source")}
$("lat").addEventListener("click",setLat);$("lat").addEventListener("focus",setLat);$("lat").addEventListener("mouseover",setLat);setLat();
})();
