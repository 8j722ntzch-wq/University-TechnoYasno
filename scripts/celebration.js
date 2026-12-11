// Top-left corners of the 45px diamond bounds in the two Figma frames.
const desktop = [[1082,77],[1200,149],[1155,332],[423,244],[1330,508],[1127,508],[1266,611],[1155,702],[1378,799],[1378,332],[1378,149],[158,122],[237,239],[300,122],[50,355],[246,455],[180,616],[113,754],[95,486],[309,777]];
const mobile = [[158,33],[318,121],[128,357],[278,194],[315,495],[52,821],[90,505],[309,821],[37,136]];
// Figma 14101 and 14103: center x, center y, angle, opacity.
const desktopEnd = [
  [1278.73,413.73,-101.34],[1421.08,175.08,24.51,.5],[1168.3,279.3,-9.42],
  [1357.5,409.5,-45],[1116.82,570.82,-78.23,.5],[1354.98,635.98,-17.63,.5],
  [1177.5,724.5,-45],[1400.5,821.5,-45,.5],[1172.5,485.5,-45],[1042.14,354.14,-85.36,.5],
  [71.5,153.5,-7.41],[300.5,298.5,-45,.4],[107.62,323.62,-53.61],[175.5,454.5,-45],
  [383.15,556.15,-23.62,.5],[202.5,638.5,-45,.5],[117.41,820.41,-116.77,.5],
  [53.8,638.8,-2.19],[383.53,798.53,-59.91]
];
const mobileEnd = [
  [180.5,55.5,-45],[340.5,143.5,-18.6,.4],[225.5,379.5,-45,.4],
  [300.5,216.5,-45],[337.5,517.5,-45],[103.07,843.07,-66,.4],
  [112.5,527.5,-45],[331.5,843.5,-45],[59.5,158.5,-100.18,.4]
];
const sky = $("#sky");
let ended = false;
function layoutSky(settling=false) {
  if (ended && settling!==true && !document.body.classList.contains("done")) return;
  const small = matchMedia("(max-width:850px)").matches;
  const points = ended ? (small ? mobileEnd : desktopEnd) : (small ? mobile : desktop);
  const width = small ? 390 : 1470;
  const obstacles = [...document.querySelectorAll(".intro")].map(el=>{
    const x=el.offsetLeft, y=el.offsetTop;
    return [x,y,x+el.offsetWidth,y+el.offsetHeight];
  });
  const gems = points.map(([left,top,angle,alpha=1],i)=>{
    const offset=ended ? 0 : 22.5;
    const x=(left+offset)/width, y=(top+offset)/900;
    const px=x*sky.clientWidth, py=y*sky.clientHeight;
    const radius = Math.min(22.5,sky.clientWidth*(small ? .058 : .01531));
    if (ended) {
      const bound=radius*(Math.abs(Math.cos(angle*Math.PI/180))+Math.abs(Math.sin(angle*Math.PI/180)))/Math.SQRT2;
      if (!(width===1470 && sky.clientWidth>=1440 && sky.clientHeight>=900) && obstacles.some(([l,t,r,b])=>px>l-bound && px<r+bound && py>t-bound && py<b+bound)) return null;
      const shape=document.createElement("div");
      shape.className="gem settled";
      Object.assign(shape.style,{left:x*100+"%",top:y*100+"%",rotate:angle+"deg",opacity:alpha});
      return shape;
    }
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
  const shapes=gems.filter(Boolean);
  if (settling===true) {
    sky.querySelectorAll(".gem").forEach(g=>g.remove());
    sky.append(...shapes);
  } else sky.replaceChildren(...shapes);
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
let revealId,finishId,settleId;
function greet(animate=false){
  const letters=config.done.padStart(8).padEnd(9);
  digits.forEach((digit,i)=>digit.update(letters[i],animate));
  $("#timer").setAttribute("role","img");
  $("#timer").setAttribute("aria-label",config.done);
  $("h2").textContent=config.allowed;
  document.title=config.done;
}
function finish(){
  clearTimeout(settleId);
  clearTimeout(revealId);
  clearTimeout(finishId);
  ended=true;
  document.body.className="done";
  greet();
  layoutSky();
}
function celebrate(){
  ended=true;
  document.body.classList.remove("wave");
  document.body.classList.add("party");
  confetti();
  const t=config.timing;
  revealId=setTimeout(()=>greet(true),t.exit);
  settleId=setTimeout(()=>{
    layoutSky(true);
    // Settle into the exact static frame without looping the burst.
    for (const shape of sky.querySelectorAll(".settled")){
      shape.animate([{opacity:0,transform:"translateY(-28px) rotate(55deg)"},{opacity:Number(shape.style.opacity),transform:"none"}],
        {duration:t.reveal,easing:"ease-out"});
    }
  },t.rain-2*t.reveal);
  finishId=setTimeout(finish,t.rain);
}
