export const categories = [
  { name: "户外服饰", image: 0, keyword: "冲锋衣" },
  { name: "运动鞋履", image: 1, keyword: "运动鞋" },
  { name: "数码影音", image: 3, keyword: "耳机" },
  { name: "箱包配饰", image: 2, keyword: "背包" },
  { name: "摄影器材", image: 4, keyword: "相机" },
  { name: "家居生活", image: 5, keyword: "家具" },
  { name: "美妆香氛", image: 6, keyword: "香水" },
  { name: "露营装备", image: 7, keyword: "露营" },
];

const sizes = ["S", "M", "L", "XL"];
const shoes = ["38", "39", "40", "41", "42", "43", "44"];
const trail = "RIDGE 山径户外";
const step = "PACE 运动研究所";
const wave = "SIGNAL 数码旗舰店";
const home = "MORI 暮里家居";
const light = "光圈影像社";
const scent = "融香实验室";

function product(image, category, storeName, goodsName, price, buyCount, options, description) {
  return {
    image, category: categories[category].name, storeName, goodsName, price, buyCount, options, description,
    id: String(image + 1), goodsId: String(image + 1),
    commentNum: Math.round(buyCount / 6),
  };
}

// Product IDs match the slots in the two catalog sheets. Array order is the editorial selection.
export const products = [
  product(0, 0, trail, "山脊系列 三层防风硬壳冲锋衣", 1299, 2190, sizes, "熔岩橙 · 连帽高领设计，防风门襟与可调节袖口，适合山地徒步。"),
  product(12, 1, step, "Peak 02 低帮抓地越野跑鞋", 899, 1690, shoes, "苔藓绿 · 深齿纹外底，鞋面采用透气网布与防撞包边。"),
  product(3, 2, wave, "Air Studio 头戴式无线降噪耳机", 1599, 4010, ["云雾银"], "柔软织物耳罩，轻量头梁设计，支持蓝牙连接与主动降噪。"),
  product(4, 4, light, "Frame X 复古微单数码相机", 5499, 875, ["银黑 · 单镜头套装"], "复古金属拨轮与皮纹握柄，搭配轻巧的定焦镜头，适合街头摄影。"),
  product(7, 7, trail, "溪畔 榉木折叠露营椅", 369, 1330, ["原木白"], "可折叠榉木框架搭配厚实帆布，收纳后便于携带。"),
  product(13, 0, trail, "云绒系列 拼接摇粒绒夹克", 539, 1290, sizes, "燕麦白 · 厚绒面料搭配撞色胸袋，单穿或叠穿皆宜。"),
  product(16, 3, step, "Cloud 轻盈褶皱斜挎包", 259, 1978, ["奶油白"], "柔软褶皱包身，可调节肩带，适合日常通勤。"),
  product(6, 6, scent, "林间序曲 木质调淡香水", 459, 623, ["50 mL", "100 mL"], "开场是清冽的杜松气息，随后浮现雪松与琥珀的温暖木香。"),
  product(2, 3, trail, "Traverse 轻量户外徒步双肩背包", 699, 1521, ["24 L", "30 L"], "炭黑 · 背部网布支撑，多分区收纳，侧面配有快速调节织带。"),
  product(9, 2, wave, "Ultra 钛金属多功能户外运动手表", 2299, 2947, ["橙色表带"], "耐磨表壳与高对比度表盘，支持多种户外运动模式。"),
  product(14, 7, trail, "谷地 双层防雨露营帐篷", 979, 1103, ["双人款", "三人款"], "松林绿 · 双层帐体搭配通风门窗，配套收纳袋及地钉。"),
  product(5, 5, home, "落日系列 复古蘑菇氛围台灯", 339, 665, ["日落橙"], "弧面灯罩将光线聚拢在桌面，适用于床头和阅读角。"),
  product(1, 1, step, "City Track 复古网面运动鞋", 759, 2595, shoes, "砂岩灰 · 流线型拼接鞋面与缓震中底，适合城市漫步。"),
  product(8, 3, trail, "远山刺绣 水洗棉棒球帽", 159, 2708, ["均码"], "靛蓝色水洗棉布，后围可调节，弧形帽檐遮阳。"),
  product(10, 0, home, "森屿 羊毛混纺圆领针织衫", 499, 862, sizes, "苔绿 · 立体纹理针织，罗纹领口与宽松落肩剪裁。"),
  product(11, 7, trail, "户外便携不锈钢保温水壶", 179, 3116, ["600 mL", "900 mL"], "石墨灰 · 提环瓶盖，宽口设计方便清洗与补水。"),
  product(17, 2, wave, "Mono 蓝牙便携式音箱", 799, 1923, ["曜石黑"], "织物网罩与金属旋钮，支持无线立体声配对。"),
  product(18, 6, scent, "夜航 雪松琥珀香氛蜡烛", 239, 554, ["180 g"], "烟棕色玻璃烛杯，雪松和琥珀调香气，搭配天然植物蜡。"),
  product(19, 5, home, "圆木系列 胡桃木矮凳", 459, 502, ["胡桃木"], "圆润边缘与细腻木纹，可作为换鞋凳或小边几。"),
  product(20, 3, step, "Arc 户外骑行防风太阳眼镜", 399, 374, ["琥珀棕"], "轻量包裹式镜框，宽视野镜片，适合骑行与徒步。"),
  product(15, 4, light, "Motion 4K 防抖运动相机", 1999, 732, ["标准套装"], "轻便机身配手持握把，记录骑行、旅行与户外影像。"),
  product(21, 4, light, "Daylight 便携胶片相机", 289, 603, ["奶油橙"], "可重复使用的 35mm 胶片机，内置闪光灯。"),
  product(22, 7, trail, "营地 不锈钢露营马克杯", 129, 924, ["350 mL"], "雾蓝 · 双层隔热杯壁，配宽握把。"),
  product(23, 1, step, "Run 01 轻便休闲运动鞋", 619, 1802, shoes, "米白拼色 · 低帮鞋型，搭配生胶外底。"),
];
