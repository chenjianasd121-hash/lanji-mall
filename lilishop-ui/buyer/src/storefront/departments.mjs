// Keep merchandising and artwork in the client. Only link to paths returned by the current search engine.
const themes = [
  ["日常穿搭", 10, /衬衫|T恤|卫衣|针织/],
  ["休闲鞋履", 1, /休闲鞋|运动鞋|跑鞋/],
  ["数码影音", 3, /耳机|耳麦|音箱/],
  ["通勤箱包", 2, /电脑数码包|双肩包|背包/],
  ["摄影器材", 4, /数码相机|摄影摄像/],
  ["家居生活", 5, /灯具|台灯|家居|床品套件|抱枕/],
  ["美妆香氛", 6, /香水|香氛/],
  ["餐桌器具", 22, /餐具套装|水杯|马克杯|茶具/],
];

export function activeDepartments(entries) {
  return themes.flatMap(([name, image, pattern]) => {
    const match = entries.find(entry => entry.path && pattern.test(entry.name));
    return match ? [{ name, image, id: match.path }] : [];
  });
}
