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
const restart = $("#restart");
restart.addEventListener("click",()=>{
  if (!document.body.classList.contains("done") || document.hidden) return;
  document.body.className="replay";
  restart.disabled=true;
  // Replay only the finale. Neither the deadline nor the display is reset.
  celebrate();
});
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
  victoryPose();
  restart.hidden=false;
  restart.disabled=false;
  greet();
  layoutSky();
}
function celebrate(){
  ended=true;
  document.body.classList.remove("wave");
  document.body.classList.add("party");
  confetti();
  if (restart.disabled) sky.querySelectorAll(".settled").forEach(g=>g.remove());
  waterSketch();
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

// The sketch is mounted only after the last flip. All coordinates share
// one SVG viewBox, including the endpoints of both water arcs.
let stopSketch;
function victoryPose(){
  stopSketch?.();
  const head=$("#jump");
  if (head.querySelector(".shades")) return;
  head.style.position="relative";
  head.style.animation="none";
  head.querySelector("img").style.animation="none";
  head.insertAdjacentHTML("beforeend",`
    <svg class="shades" aria-hidden="true" viewBox="0 0 100 100"
      style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
      <defs>
        <linearGradient id="lenses" x2="0.35" y2="1">
          <stop stop-color="#42485a"/><stop offset=".45" stop-color="#131522"/><stop offset="1" stop-color="#060713"/>
        </linearGradient>
      </defs>
      <path d="M16 52Q32 49 46 52Q50 54 54 52Q68 49 84 52L83 57L80 58
        Q78 71 67 71Q55 72 53 59Q50 56 47 59Q45 72 33 71Q22 71 20 58L17 57Z"
        fill="url(#lenses)" stroke="#14131a" stroke-width="1.5"/>
      <path d="M25 61l6-6m0 8 8-8m19 6 6-6m0 8 8-8" stroke="#fff" opacity=".55" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`);
}

function waterSketch(){
  const anchor=$(".mascot"), head=$("#jump"), face=head.querySelector("img");
  const size=face.offsetWidth;
  const width=Math.min(size*4.5,document.documentElement.clientWidth-8);
  const unit=width/320;
  victoryPose();
  const shades=head.querySelector(".shades");
  anchor.style.position="relative";
  anchor.style.zIndex="4";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","-160 -60 320 120");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("class","water-sketch");
  svg.style.cssText=`position:absolute;pointer-events:none;width:${width}px;height:${120*unit}px;left:50%;top:50%;transform:translate(-50%,${size<=60?"-57%":"-50%"});overflow:hidden`;
  // Each portrait, arrow and name travel as one unit.
  const arrow=(x,y,length,angle=0)=>`
    <g transform="translate(${x} ${y}) rotate(${angle})" fill="none" stroke="#ec3518" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">
      <path d="M0 0H${length}m-4 -3 4 3-4 3"/>
    </g>`;
  const label=(x,y,w,name,blue=false)=>`
    <g transform="translate(${x} ${y})">
      <rect x="${-w/2}" y="-11" width="${w}" height="22" rx="6" fill="${blue?"#1668df":"#ffe1e1"}" stroke="${blue?"#0955bc":"#ec3518"}" stroke-width="1.1"/>
      <text y="4" fill="${blue?"#fff":"#b8230d"}" font-size="12" text-anchor="middle" font-weight="700">${name}</text>
    </g>`;
  const badge=(i,y)=>`
    <g transform="translate(24 ${y})">
      <g id="boss${i}">
        <path d="M-14 16Q-14 7 0 7T14 16Z" fill="${i===1?'#364567':'#514265'}"/>
        <path d="M-6 9L0 16 6 9" fill="#fff"/>
        <path d="M-2 10H2L1 12 2 16H-2L-1 12Z" fill="#eb4237"/>
        <circle cy="-2" r="13" fill="url(#palm)" stroke="#eca529" stroke-width=".6"/>
        ${i===1?`
          <path d="M-13 -2Q-17 -17 0 -16Q17 -17 13 -2L9 -10Q0 -6 -9 -9Z" fill="#70401d"/>
          <g stroke="#452710" stroke-width="1.45" fill="#fff" fill-opacity=".4">
            <circle cx="-5.5" cy="-2" r="4.3"/><circle cx="5.5" cy="-2" r="4.3"/>
            <path d="M-1.5 -3H1.5M-13 -4H-9M9 -4H13"/>
          </g>
          <path d="M-3.5 5Q0 7 3.5 5" fill="none" stroke="#814021" stroke-width="1.6" stroke-linecap="round"/>`:`
          <path d="M-13 1Q-18 -14 -5 -14Q-2 -18 13 -15L10 -12Q16 -10 13 1L9 -9Q0 -6 -8 -9Z" fill="#74717a"/>
          <path d="M-7 6Q-5 1 0 3Q5 1 7 6Q2 7 0 5Q-2 7 -7 6" fill="#594434"/>
          <path d="M-8 -6L-3 -5M8 -6L3 -5" fill="none" stroke="#594434" stroke-width="1.6" stroke-linecap="round"/>`}
        <g fill="#382413"><ellipse cx="-5.5" cy="-2" rx="1.4" ry="2.1"/><ellipse cx="5.5" cy="-2" rx="1.4" ry="2.1"/></g>
        <g transform="translate(0 -14) rotate(${i===1?-6:6})" class="swirl">
          <path d="M-8 0C-13 0 -12 -6 -8 -7Q-10 -11 -5 -12Q-6 -15 -1 -16Q1 -17 -1 -20Q6 -19 6 -13Q11 -12 9 -7C14 -4 11 0 8 0Z" fill="url(#cocoa)" stroke="#623219" stroke-width=".7"/>
          <path d="M-7 -7Q-4 -6 -2 -7M-4 -12Q-1 -11 4 -13" stroke="#d88d56" stroke-width="1.2" fill="none" stroke-linecap="round"/>
          <g fill="#fff"><ellipse cx="-4" cy="-8" rx="2.75" ry="3.15"/><ellipse cx="4" cy="-8" rx="2.75" ry="3.15"/><path d="M-4 -4H4Q0 1 -4 -4"/></g>
          <g fill="#301708"><circle cx="-3.6" cy="-8" r="1.4"/><circle cx="3.6" cy="-8" r="1.4"/></g>
        </g>
        ${arrow(17,0,15)}
        ${label(84,0,92,"Начальник "+i,true)}
      </g>
    </g>`;
  svg.innerHTML=`
    <defs>
      <radialGradient id="cocoa" cx=".35" cy=".3" r=".75"><stop stop-color="#c78045"/><stop offset="1" stop-color="#793c21"/></radialGradient>
      <linearGradient id="lime" x2="0" y2="1">
        <stop stop-color="#deff6c"/><stop offset=".48" stop-color="#94dc16"/><stop offset="1" stop-color="#41a800"/>
      </linearGradient>
      <linearGradient id="juice" x2="0" y2="1">
        <stop stop-color="#ffd749"/><stop offset="1" stop-color="#ff7614"/>
      </linearGradient>
      <radialGradient id="palm" cx=".35" cy=".2" r=".8">
        <stop stop-color="#fff28a"/><stop offset="1" stop-color="#f6af16"/>
      </radialGradient>
    </defs>
    <g id="angelName">
      ${label(-121,-32,68,"Ангелина")}
      ${arrow(-90,-9,16,-145)}
    </g>
    ${badge(1,-20)}${badge(2,34)}
    <g id="toy" stroke-linejoin="round">
      <path d="M-5 2l-4 14q0 3 4 3h5L6 3" fill="url(#lime)" stroke="#439902"/>
      <rect x="-16" y="-12" width="25" height="11" rx="5.5" fill="url(#juice)" stroke="#ee7811"/>
      <rect x="-11" y="-14" width="9" height="3" rx="1.5" fill="#26bceb"/>
      <path d="M-12 -9H3" stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"/>
      <rect x="-15" y="-5" width="34" height="13" rx="6" fill="url(#lime)" stroke="#419706"/>
      <rect x="14" y="-5" width="7" height="13" rx="2.5" fill="url(#juice)" stroke="#f37411"/>
      <circle cx="2" cy="1.5" r="4" fill="#2fc5ef" stroke="#fff" stroke-width="1.2"/>
      <g fill="url(#palm)" stroke="#db8e10" stroke-width=".6">
        <ellipse cx="-8" cy="11" rx="7" ry="6"/>
        <rect x="-10" y="6" width="9" height="4" rx="2"/>
        <rect x="-10" y="10" width="9" height="4" rx="2"/>
        <rect x="-10" y="14" width="8" height="3.5" rx="1.8"/>
      </g>
    </g>
    <g fill="none" stroke-linecap="round">
      <path id="stream" pathLength="1" stroke="#27bdea" stroke-width="5"/>
      <path id="glint" pathLength="1" stroke="#bafaff" stroke-width="1.8"/>
    </g>
    <g id="spray" fill="#3ec9f3">${'<ellipse rx="2" ry="4"/>'.repeat(10)}</g>
    <text id="sound" text-anchor="middle" font-style="italic" font-size="14" font-weight="700"
      fill="#008dbc" stroke="white" stroke-width="3" paint-order="stroke"></text>
    <g id="puff" stroke="#69c7e9" stroke-width="1.4" stroke-linecap="round">
      <path d="M-18 2L-5 -3Q0 -15 10 -8C24 -8 22 7 12 7Q5 16 -4 7Z" fill="#d7f6ff"/>
      <path d="M-21 -4h12m-9 12h10M4 -4q6 -4 10 1" fill="none"/>
      <path d="M24 0q6 -10 8 -4t-8 4M19 9q11 0 8 5t-8 -5" fill="#26c8fa"/>
    </g>`;
  anchor.append(svg);
  const part=id=>svg.querySelector("#"+id);
  const toy=part("toy"), puff=part("puff"), sound=part("sound");
  const streams=[part("stream"),part("glint")];
  const spray=[...part("spray").children];
  const angelName=part("angelName");
  const badges=[part("boss1"),part("boss2")];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>x*x*(3-2*x);
  const pose=(el,x,y,angle=0,scale=1)=>el.setAttribute("transform",`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  let frame;
  function cleanup(){
    cancelAnimationFrame(frame);
    window.removeEventListener("resize",cleanup);
    svg.remove();
    head.style.transform=shades.style.transform=shades.style.opacity="";
    anchor.style.position=anchor.style.zIndex="";
    stopSketch=null;
  }
  stopSketch=cleanup;
  window.addEventListener("resize",cleanup);
  const start=performance.now();
  function draw(now){
    const elapsed=(now-start)/1.25;
    // Hold the lineup briefly so all three names can be read together.
    const t=elapsed-Math.min(210,Math.max(0,elapsed-580));
    if(t>=2800) return cleanup();
    const progress=(from,duration)=>clamp((t-from)/duration);
    const move=(from,duration)=>ease(progress(from,duration));
    const bump=(from,duration)=>Math.sin(Math.PI*progress(from,duration));
    const travel=move(0,460)-move(1870,410);
    angelName.style.opacity=move(300,170)-move(1730,220);
    const blow=bump(1600,540);
    const recoil=bump(660,155)+bump(1080,155);
    const land=bump(2440,190);
    const scale=1+(70*unit/size-1)*travel;
    head.style.transform=`translate(${(-60*travel-3*recoil+6*blow)*unit}px,${(-8*bump(0,460)+3*land)*unit}px) rotate(${9*blow-5*recoil}deg) scale(${scale})`;
    shades.style.opacity=move(2160,100);
    shades.style.transform=`translateY(${-78*(1-move(2160,300))+4*land}%) rotate(${-13*(1-move(2160,300))}deg)`;
    const lift=move(0,220), grab=move(220,350), lower=move(1830,310);
    const aim=-23*move(490,130)+27*move(910,140)-18*move(1480,220);
    const x=-122+94*grab-4*recoil, y=16-12*bump(220,350)-5*move(1460,260)+16*lower;
    pose(toy,x,y,aim-12*recoil+18*(1-grab)+30*lower,(lift+.12*bump(150,160))*(1-lower));
    badges.forEach((card,i)=>{
      const enter=move(150+i*80,230);
      const fall=progress(820+i*420,470);
      pose(card,5*(1-enter)+7*fall,43*fall*fall-5*Math.sin(Math.PI*fall),
        (i?1:-1)*36*fall,enter*(1-.38*fall));
      card.style.opacity=enter*(1-ease(fall));
    });
    const second=t>=1070;
    const shot=progress(second?1080:660,350);
    const hit=progress(second?1240:820,380);
    const dest=second?34:-20;
    const a=aim*Math.PI/180;
    for(const path of streams){
      path.setAttribute("d",`M${x+20*Math.cos(a)} ${y+20*Math.sin(a)+1} Q3 ${dest-8} 16 ${dest}`);
      const tail=clamp((shot-.45)/.55);
      path.setAttribute("stroke-dasharray",`${clamp(shot/.46)-tail} 2`);
      path.setAttribute("stroke-dashoffset",-tail);
      path.style.opacity=shot>0 && shot<1 ? 1:0;
    }
    spray.forEach((drop,i)=>{
      const angle=i*2.4, radius=(18+i*2)*hit;
      pose(drop,16+Math.cos(angle)*radius,dest+Math.sin(angle)*radius+14*hit*hit,angle*57-90,1-hit);
      drop.style.opacity=hit>0 ? 1-hit:0;
    });
    const caption=second?"плюх!":"пшик!";
    if(sound.textContent!==caption) sound.textContent=caption;
    pose(sound,-10,second?48-4*shot:-32-5*shot,second?7:-9);
    sound.style.opacity=Math.min(1,Math.sin(Math.PI*shot)*2);
    const wind=progress(1620,500);
    pose(puff,-15+61*wind,-1-12*wind,0,Math.sin(Math.PI*wind));
    frame=requestAnimationFrame(draw);
  }
  draw(start);
}
