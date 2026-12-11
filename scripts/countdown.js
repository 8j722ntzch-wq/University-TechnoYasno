document.title=$("h1").textContent=config.title;
$("h2").textContent=config.subtitle;
$("#final strong").textContent=config.done;
$("#final p").textContent=config.message;
for (const text of config.list){
  const li=document.createElement("li");
  const span=document.createElement("span");
  span.textContent=text;
  li.append(span);
  $("ol").append(li);
}
const test=config.test;
const input=new URLSearchParams(location.search).get(test.parameter);
const local=test.hosts.includes(location.hostname) && /^\d{1,7}$/.test(input);
const deadline=local ? Date.now()+Math.min(Number(input),3599999)*1000 : targetDate.getTime();
let last, tickId, partyId, waveId, resizeId;
function wave(){
  if (ended || reduced.matches || document.hidden) return;
  document.body.classList.add("wave");
  waveId=setTimeout(()=>{
    document.body.classList.remove("wave");
    waveId=setTimeout(wave,4200);
  },config.timing.wave);
}
function tick(sync=false){
  clearTimeout(tickId);
  clearTimeout(partyId);
  const ms=deadline-Date.now();
  const seconds=Math.max(0,Math.ceil(ms/1000));
  const animate=!sync && !reduced.matches && last===seconds+1;
  if (ended || (!seconds && !animate)) return finish();
  showTime(seconds,animate);
  last=seconds;
  if (seconds){
    tickId=setTimeout(tick,Math.max(1,ms-(seconds-1)*1000));
  } else {
    clearTimeout(waveId);
    const t=config.timing;
    partyId=setTimeout(celebrate,t.top+t.bottom+t.hold);
  }
}
function resume(){
  clearTimeout(tickId);
  clearTimeout(waveId);
  document.body.classList.remove("wave");
  document.body.classList.toggle("paused",document.hidden);
  if (ended || last===0) { clearTimeout(partyId); return finish(); }
  if (!document.hidden){
    tick(true);
    if (!ended && !reduced.matches) waveId=setTimeout(wave,3400);
  }
}
document.addEventListener("visibilitychange",resume);
window.addEventListener("pageshow",e=>{if(e.persisted) resume()});
reduced.addEventListener("change",resume);
window.addEventListener("resize",()=>{
  clearTimeout(resizeId);
  resizeId=setTimeout(layoutSky,120);
});
resume();
layoutSky();
document.fonts.ready.then(layoutSky);
