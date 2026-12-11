// Confetti for a right answer, a small shake for a wrong one. Nothing moves if the visitor asks for less motion.
function party(right,el){
 el.classList.remove("pop","shake");void el.offsetWidth;el.classList.add(right?"pop":"shake");
 if(!right||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;
 var c=document.createElement("canvas"),x=c.getContext("2d"),W=c.width=innerWidth,H=c.height=innerHeight,t0=null;
 c.className="confetti";c.setAttribute("aria-hidden","true");document.body.appendChild(c);
 var cols=["#e4572e","#f3a712","#1d9a6c","#2e86de","#a23b72"],bits=[];
 for(var i=0;i<140;i++)bits.push({x:W/2,y:H*0.45,vx:(Math.random()-0.5)*14,vy:-Math.random()*15-3,a:Math.random()*6.3,s:6+Math.random()*7,c:cols[i%5]});
 function step(t){if(t0===null)t0=t;x.clearRect(0,0,W,H);
  bits.forEach(function(b){b.vy+=0.35;b.vx*=0.99;b.x+=b.vx;b.y+=b.vy;b.a+=0.2;x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.c;x.fillRect(-b.s/2,-b.s/4,b.s,b.s/2);x.restore()});
  if(t-t0<2600)requestAnimationFrame(step);else c.remove()}
 requestAnimationFrame(step)}
