class FlipDigit {
  constructor() {
    this.node = document.createElement("div");
    this.node.className = "digit";
    this.faces = ["upper","lower","upper flap","lower flap"].map(name => {
      const face = document.createElement("div");
      face.className = name;
      const glyph = document.createElement("span");
      face.append(glyph);
      this.node.append(face);
      return glyph;
    });
    this.node.addEventListener("animationend", event => {
      if (event.animationName === "unfold") this.settle();
    });
  }
  settle() {
    this.node.classList.remove("turn");
    this.faces[0].textContent = this.faces[1].textContent = this.value;
  }
  update(next, animate) {
    if (animate && this.value === next) return;
    if (this.node.classList.contains("turn")) this.settle();
    const previous = this.value;
    this.value = next;
    if (!animate || previous == null) return this.settle();
    this.faces[0].textContent = this.faces[3].textContent = next;
    this.faces[2].textContent = previous;
    this.node.classList.add("turn");
  }
}
const digits = Array.from("000:00:00", char => {
  const digit = new FlipDigit();
  $("#clock").append(digit.node);
  return digit;
});
function showTime(seconds, animate) {
  const parts = [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60];
  const value = parts.map((v,i)=>String(v).padStart(i ? 2 : 3,"0")).join(":");
  $("#timer").setAttribute("aria-label", parts.map((v,i)=>v+" "+config.units[i]).join(" "));
  digits.forEach((d,i)=>d.update(value[i],animate));
}
