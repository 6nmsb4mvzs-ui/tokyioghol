// Static design data for the city: districts, stations, signage vocabulary.

// Field / world extents (metres). x = east, z = south. The island itself is shaped by
// the coastline in geo.js; this is the raster covering it and the islets offshore.
export const WORLD = {
  x0: -1720, x1: 2120, z0: -1620, z1: 1760,
  chunk: 80,
};

// District type presets drive block sizes, building mixes and signage.
export const DTYPES = {
  towers:        { block: [80, 130], lot: [32, 56], street: 'street', sidewalk: 4, lamps: 'modern', trees: 0.6, signs: 0.2, neon: 0.1 },
  office:        { block: [56, 96],  lot: [20, 36], street: 'street', sidewalk: 3.5, lamps: 'modern', trees: 0.5, signs: 0.35, neon: 0.2 },
  neon:          { block: [40, 76],  lot: [9, 26],  street: 'street', sidewalk: 2.5, lamps: 'shop', trees: 0.15, signs: 1.0, neon: 1.0 },
  entertainment: { block: [30, 58],  lot: [7, 15],  street: 'lane', sidewalk: 0, lamps: 'shop', trees: 0.05, signs: 1.0, neon: 1.0 },
  upscale:       { block: [52, 80],  lot: [14, 30], street: 'street', sidewalk: 4, lamps: 'classic', trees: 0.8, signs: 0.5, neon: 0.5 },
  mixed:         { block: [38, 70],  lot: [8, 17],  street: 'street', sidewalk: 2, lamps: 'modern', trees: 0.3, signs: 0.55, neon: 0.45 },
  residential:   { block: [32, 60],  lot: [7, 13],  street: 'lane', sidewalk: 0, lamps: 'pole', trees: 0.35, signs: 0.12, neon: 0.08 },
  oldtown:       { block: [26, 48],  lot: [5, 10],  street: 'lane', sidewalk: 0, lamps: 'lantern', trees: 0.3, signs: 0.6, neon: 0.25 },
  harbor:        { block: [70, 120], lot: [24, 50], street: 'street', sidewalk: 2.5, lamps: 'modern', trees: 0.2, signs: 0.1, neon: 0.05 },
  park:          { block: [400, 400], lot: [400, 400], street: 'lane', sidewalk: 0, lamps: 'classic', trees: 1, signs: 0, neon: 0 },
  // warehouses, factories, tank farms and truck yards
  industrial:    { block: [80, 150], lot: [24, 56], street: 'street', sidewalk: 2, lamps: 'modern', trees: 0.08, signs: 0.06, neon: 0.02 },
  // container terminal and dock sheds
  port:          { block: [120, 220], lot: [50, 110], street: 'street', sidewalk: 2, lamps: 'modern', trees: 0.02, signs: 0.02, neon: 0 },
  // low-rise beach town: surf shops, cafes, small hotels, houses
  seaside:       { block: [38, 72], lot: [8, 16], street: 'street', sidewalk: 2.5, lamps: 'classic', trees: 0.6, signs: 0.4, neon: 0.2 },
  // live houses, used clothing, records, graffiti and skate spots
  alt:           { block: [26, 50], lot: [5, 11], street: 'lane', sidewalk: 0, lamps: 'pole', trees: 0.2, signs: 0.75, neon: 0.45 },
  // outer garden suburb: detached houses, vegetable plots, a few apartment blocks
  suburb:        { block: [52, 92], lot: [10, 18], street: 'lane', sidewalk: 0, lamps: 'pole', trees: 0.6, signs: 0.05, neon: 0.02 },
  // traditional shopping street neighbourhood with covered arcades
  shotengai:     { block: [26, 50], lot: [4.5, 9], street: 'lane', sidewalk: 0, lamps: 'shop', trees: 0.1, signs: 0.9, neon: 0.35 },
};

export const DISTRICTS = [
  { id: 'nishishinjuku', name: 'Nishi-Shinjuku', jp: '西新宿', type: 'towers', x: -820, z: -430 },
  { id: 'shinjuku', name: 'Shinjuku', jp: '新宿', type: 'neon', x: -450, z: -420 },
  { id: 'kabukicho', name: 'Kabukichō', jp: '歌舞伎町', type: 'entertainment', x: -430, z: -760 },
  { id: 'ikebukuro', name: 'Ikebukuro', jp: '池袋', type: 'neon', x: -330, z: -1050 },
  { id: 'koenji', name: 'Kōenji', jp: '高円寺', type: 'alt', x: -1020, z: -930 },
  { id: 'nakano', name: 'Nakano', jp: '中野', type: 'mixed', x: -1010, z: -560 },
  { id: 'yoyogi', name: 'Yoyogi Park', jp: '代々木公園', type: 'park', x: -1040, z: -60 },
  { id: 'harajuku', name: 'Harajuku', jp: '原宿', type: 'mixed', x: -760, z: -150 },
  { id: 'shibuya', name: 'Shibuya', jp: '渋谷', type: 'neon', x: -470, z: 230 },
  { id: 'nakameguro', name: 'Naka-Meguro', jp: '中目黒', type: 'residential', x: -640, z: 760 },
  { id: 'setagaya', name: 'Setagaya', jp: '世田谷', type: 'residential', x: -1000, z: 560 },
  { id: 'ebisu', name: 'Ebisu', jp: '恵比寿', type: 'mixed', x: -260, z: 640 },
  { id: 'meguro', name: 'Meguro', jp: '目黒', type: 'residential', x: -360, z: 1040 },
  { id: 'roppongi', name: 'Roppongi', jp: '六本木', type: 'office', x: 60, z: 300 },
  { id: 'akasaka', name: 'Akasaka', jp: '赤坂', type: 'mixed', x: 60, z: -110 },
  { id: 'chuokoen', name: 'Central Park', jp: '中央公園', type: 'park', x: 20, z: -416 },
  { id: 'kagurazaka', name: 'Kagurazaka', jp: '神楽坂', type: 'oldtown', x: -80, z: -780 },
  { id: 'yanaka', name: 'Yanaka', jp: '谷中', type: 'shotengai', x: 120, z: -1010 },
  { id: 'akihabara', name: 'Akihabara', jp: '秋葉原', type: 'neon', x: 420, z: -760 },
  { id: 'asakusa', name: 'Asakusa', jp: '浅草', type: 'oldtown', x: 760, z: -960 },
  { id: 'marunouchi', name: 'Marunouchi', jp: '丸の内', type: 'towers', x: 480, z: -330 },
  { id: 'ginza', name: 'Ginza', jp: '銀座', type: 'upscale', x: 420, z: 110 },
  { id: 'tsukiji', name: 'Tsukiji', jp: '築地', type: 'oldtown', x: 900, z: 60 },
  { id: 'shiba', name: 'Shiba Park', jp: '芝公園', type: 'park', x: 400, z: 645 },
  { id: 'shinagawa', name: 'Shinagawa', jp: '品川', type: 'office', x: 120, z: 1030 },
  { id: 'harbor', name: 'Shibaura Harbor', jp: '芝浦港', type: 'harbor', x: 920, z: 560 },
  { id: 'ningyocho', name: 'Ningyōchō', jp: '人形町', type: 'shotengai', x: 640, z: -400 },
  { id: 'hongo', name: 'Hongō', jp: '本郷', type: 'residential', x: 150, z: -760 },
  { id: 'azabu', name: 'Azabu', jp: '麻布', type: 'residential', x: -40, z: 660 },
  { id: 'gotanda', name: 'Gotanda', jp: '五反田', type: 'mixed', x: -620, z: 1080 },
  { id: 'shimokita', name: 'Shimokitazawa', jp: '下北沢', type: 'alt', x: -1000, z: 260 },
  // the coast and the outer island
  { id: 'kaigan', name: 'Nishi-Kaigan', jp: '西海岸', type: 'seaside', x: -1420, z: 560 },
  { id: 'seijo', name: 'Seijō', jp: '成城', type: 'suburb', x: -1300, z: 960 },
  { id: 'mitaka', name: 'Mitaka', jp: '三鷹', type: 'suburb', x: -1390, z: -260 },
  { id: 'akabane', name: 'Akabane', jp: '赤羽', type: 'residential', x: -900, z: -1300 },
  { id: 'kitafuto', name: 'Kita-Futō', jp: '北埠頭', type: 'industrial', x: 380, z: -1330 },
  { id: 'fukagawa', name: 'Fukagawa', jp: '深川', type: 'residential', x: 1000, z: -280 },
  { id: 'kiba', name: 'Kiba', jp: '木場', type: 'industrial', x: 1000, z: -980 },
  { id: 'oi', name: 'Ōi Container Terminal', jp: '大井埠頭', type: 'port', x: 1160, z: 900 },
  { id: 'tennozu', name: 'Tennōzu', jp: '天王洲', type: 'seaside', x: 380, z: 1300 },
  { id: 'togoshi', name: 'Togoshi', jp: '戸越', type: 'shotengai', x: -260, z: 1260 },
  { id: 'hayama', name: 'Hayama', jp: '葉山', type: 'suburb', x: -980, z: 1330 },
  { id: 'odaiba', name: 'Odaiba', jp: 'お台場', type: 'seaside', x: 1730, z: 400 },
];

export const STATIONS = [
  { id: 'shinjuku', name: 'Shinjuku', jp: '新宿', side: 'w', at: -470 },
  { id: 'shibuya', name: 'Shibuya', jp: '渋谷', side: 'w', at: 115 },
  { id: 'ikebukuro', name: 'Ikebukuro', jp: '池袋', side: 'n', at: -340 },
  { id: 'akihabara', name: 'Akihabara', jp: '秋葉原', side: 'e', at: -650 },
  { id: 'tokyo', name: 'Tokyo', jp: '東京', side: 'e', at: -160 },
  { id: 'hamamatsucho', name: 'Hamamatsuchō', jp: '浜松町', side: 's', at: 330 },
  { id: 'gotanda', name: 'Ebisu', jp: '恵比寿', side: 's', at: -300 },
];

export const SHOP_WORDS = [
  'カラオケ', '居酒屋', 'ラーメン', '焼肉', '寿司', '薬局', 'ドラッグ', '歯科', '美容室', '喫茶', '中華料理', '牛丼',
  'うどん', 'そば', '焼鳥', 'ホテル', '漫画喫茶', 'ゲーム', '古着', '書店', '餃子', '天ぷら', 'カフェ', 'バー', 'スナック',
  'ホルモン', '韓国料理', 'ネットカフェ', '銭湯', '定食', '串カツ', 'お好み焼', 'もんじゃ', 'たこ焼', 'クリニック',
  '整骨院', '英会話', '不動産', '金券', '携帯', '免税', '酒', '麻雀', 'ビリヤード', '占い', 'やきとり', 'おでん',
  '回転寿司', '立ち飲み', 'ラウンジ', 'ダーツ', 'カプセル', '大衆酒場', '純喫茶', '洋食', 'とんかつ', 'しゃぶしゃぶ',
  '鉄板焼', 'クレープ', '電器', 'カメラ', '時計', '眼鏡', 'パン', '弁当', '焼肉ギャング', '大売出し', '天丼', '海鮮',
];
export const NEON_WORDS = ['カラオケ', '居酒屋', 'ホテル', 'ゲーム', 'パチンコ', 'スナック', 'バー', 'ラウンジ', '焼肉', '麻雀', 'ダーツ', 'カプセル', '漫画', '24時間', 'ラーメン', '歌広場', '大衆酒場', 'クラブ'];
export const EN_WORDS = ['HOTEL', 'KARAOKE', 'BAR', 'GAME', 'SALE', 'OPEN', '24H', 'TAX FREE', 'CAFE', 'RAMEN', 'CLUB', 'LIVE', 'DARTS', 'SUSHI', 'BEER', 'IZAKAYA', 'PARKING', 'DRUG', 'NEW', 'LOUNGE'];
export const TENANTS = ['居酒屋', 'カラオケ', '焼肉', 'バー', 'スナック', '歯科', '整体', 'ネイル', '美容室', '英会話', '学習塾', '麻雀', 'カフェ', '中華', '寿司', '占い', 'エステ', 'マッサージ', 'クリニック', 'ダーツ'];
export const AD_LINES = ['新発売', '夏フェス', '冬の旅', '大特価', '新作映画', '近日公開', '東京ライブ', 'ポイント10倍', '未来へ', '新感覚', 'うまい！', '渋谷限定', 'ついに登場', '話題沸騰', 'NEW SINGLE', 'LIVE TOUR', 'SUPER SALE', 'GAME ON', 'SUMMER', 'NEXT'];
export const BRANDS = ['KAZE', 'HIKARI', 'NOVA', 'SORA', 'MIRAI', 'RYU', 'Bloom', 'AQUA', 'ORBIT', 'TOKIO', 'YUME', 'KIRA', 'Lumen', 'NEKO', 'ZEPHYR'];
export const LANTERN_WORDS = ['酒', '焼鳥', 'おでん', 'ラーメン', '祭', '居酒屋', 'やきとり', '串', '飲', '寿司', '天', '酒場', '赤ちょうちん', 'うまい'];
export const KANBAN_WORDS = ['老舗', '甘味処', '蕎麦', '人形焼', '煎餅', '呉服', '和菓子', '天麩羅', '鰻', '豆腐', '茶屋', '雷おこし', '提灯', '刃物', '扇子'];
// the convenience store chains (plain lettering over a band in the chain's colours)
export const KONBINI = [
  { name: '7-ELEVEN', jp: 'セブン-イレブン', stripes: ['#f58220', '#ffffff', '#00843d'], bg: '#ffffff', text: '#d8202a' },
  { name: 'FamilyMart', jp: 'ファミリーマート', stripes: ['#00a040', '#ffffff', '#0068b7'], bg: '#00a040', text: '#ffffff' },
  { name: 'LAWSON', jp: 'ローソン', stripes: ['#0068b7', '#0068b7', '#0068b7'], bg: '#0068b7', text: '#ffffff' },
  { name: 'MINISTOP', jp: 'ミニストップ', stripes: ['#ffd400', '#0a3a9a', '#0a3a9a'], bg: '#0a3a9a', text: '#ffd400' },
  { name: 'Daily YAMAZAKI', jp: 'デイリーヤマザキ', stripes: ['#ffd400', '#d8202a', '#d8202a'], bg: '#d8202a', text: '#ffffff' },
];
// (how often each opens a branch)
export const KONBINI_SHARE = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4];
export const COMPANIES = ['大和商事', '東都電工', '日本未来', '昭和生命', '光ホールディングス', '新東京銀行', 'SORA HD', '富士技研', '東邦重工', 'NOVA', '帝都建設', '桜信託'];
