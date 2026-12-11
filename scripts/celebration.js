// Top-left corners of the 45px diamond bounds in the two Figma frames.
const desktop = [[1082,77],[1200,149],[1155,332],[423,244],[1330,508],[1127,508],[1266,611],[1155,702],[1378,799],[1378,332],[1378,149],[158,122],[237,239],[300,122],[50,355],[246,455],[180,616],[113,754],[95,486],[309,777]];
const mobile = [[158,33],[318,121],[128,357],[278,194],[315,495],[52,821],[90,505],[309,821],[37,136]];
const sky = $("#sky");
let ended = false;
function layoutSky() {
  if (ended) return;
  const small = matchMedia("(max-width:850px)").matches;
  const points = small ? mobile : desktop;
  const width = small ? 390 : 1470;
  const obstacles = [...document.querySelectorAll(".intro")].map(el=>{
    const x=el.offsetLeft, y=el.offsetTop;
    return [x,y,x+el.offsetWidth,y+el.offsetHeight];
  });
  const gems = points.map(([left,top],i)=>{
    const x=(left+22.5)/width, y=(top+22.5)/900;
    const px=x*sky.clientWidth, py=y*sky.clientHeight;
    const radius = Math.min(22.5,sky.clientWidth*(small ? .058 : .01531));
    if (obstacles.some(([l,t,r,b])=> px>l-radius-9 && px<r+radius+9 &&
        py>t-radius-4 && py<b+radius+(small && i===2 ? 9 : 15))) return null;
    const gem=document.createElement("div");
    gem.className="gem";
    gem.style.cssText="left:"+x*100+"%;top:"+y*100+"%";
    const vars={delay:(100+i*73%401)+"ms",duration:(6+i*1.73%6)+"s",phase:-(i*.71)+"s",
      x:(i%2?-1:1)*(3+i%6)+"px",y:-(small && i===2 ? 6 : 6+i*5%9)+"px",angle:(i%2?-5:5)+"deg"};
    for (const [k,v] of Object.entries(vars)) gem.style.setProperty("--"+k,v);
    gem.append(document.createElement("i"));
    return gem;
  });
  sky.replaceChildren(...gems.filter(Boolean));
}
function confetti() {
  const sources=[...sky.children].map(g=>[g.offsetLeft,g.offsetTop]);
  if (!sources.length) sources.push([sky.clientWidth/2,sky.clientHeight/2]);
  const height=sky.clientHeight;
  for (let i=0;i<config.pieces;i++){
    const [x,y]=sources[i%sources.length];
    const p=document.createElement("i");
    p.className="piece";
    const size=5+Math.random()*7;
    p.style.cssText="left:"+x+"px;top:"+y+"px;width:"+size+"px;height:"+size*.66+
      "px;background:"+(i%3===0?"#ec3518":i%3===1?"#ffafa5":"#ffe1e1");
    sky.append(p);
    const dx=(Math.random()-.5)*Math.min(800,innerWidth);
    p.animate([
      {transform:"translate(0,0) rotate(0)",opacity:1},
      {transform:"translate("+dx*.6+"px,-"+(50+Math.random()*120)+"px) rotate(180deg)",offset:.22,opacity:1},
      {transform:"translate("+dx+"px,"+(height-y+60)+"px) rotate(760deg)",opacity:0}
    ],{duration:config.timing.rain*(.65+.35*Math.random()),easing:"cubic-bezier(.2,.6,.6,1)",fill:"forwards"});
  }
}
let revealId,finishId;
function greet(){
  $("#timer").hidden=true;
  $("h1").textContent=config.done;
  $("h1").hidden=true;
  $("#final").hidden=false;
  $("h2").textContent=config.allowed;
  document.title=config.done;
}
function finish(){
  clearTimeout(revealId);
  clearTimeout(finishId);
  ended=true;
  document.body.className="done";
  greet();
  sky.replaceChildren();
}
function celebrate(){
  ended=true;
  document.body.classList.remove("wave");
  document.body.classList.add("party");
  confetti();
  const t=config.timing;
  revealId=setTimeout(greet,t.exit);
  finishId=setTimeout(finish,Math.max(t.rain,t.exit+2*t.reveal));
}
