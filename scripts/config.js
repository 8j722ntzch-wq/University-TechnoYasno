const targetDate = new Date("2026-12-18T18:00:00+03:00");
const config = {
  title: "Обратный отсчёт до дембеля Ангелины",
  subtitle: "По окончании таймера разрешается:",
  list: [
    "Послать нахуй обоих начальников",
    "Украсть всю базу клиентов",
    "Отключить все рабочие чаты",
    "Удалить наработки за весь период 2,5\u2060-\u2060летнего рабства",
    "Напиться в усмерть (устроить праздник в честь свободы)"
  ],
  done: "ДЕМБЕЛЬ",
  allowed: "Теперь разрешается:",
  units: ["ч", "мин", "с"],
  timing: {top:230, bottom:270, entrance:600, float:4000, wave:800,
           hold:500, exit:500, reveal:600, rain:4800},
  pieces: 84,
  test: {hosts:["localhost","127.0.0.1","[::1]"], parameter:"seconds"}
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const $ = selector => document.querySelector(selector);
for (const [key, value] of Object.entries(config.timing))
  document.documentElement.style.setProperty("--"+key, value+"ms");
