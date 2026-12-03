// Static design data for the city: districts, stations, signage vocabulary.

// Land / world extents (metres). x = east, z = south.
export const WORLD = {
  x0: -1200, x1: 1000, z0: -1200, z1: 1200,
  coastX: 1000,
  chunk: 80,
};

// District type presets drive block sizes, building mixes and signage.
export const DTYPES = {
  towers:        { block: [90, 150], lot: [34, 60], street: 'street', sidewalk: 5, lamps: 'modern', trees: 0.6, signs: 0.2, neon: 0.1 },
  office:        { block: [60, 110], lot: [22, 40], street: 'street', sidewalk: 4, lamps: 'modern', trees: 0.5, signs: 0.35, neon: 0.2 },
  neon:          { block: [40, 80],  lot: [8, 18],  street: 'street', sidewalk: 3, lamps: 'shop', trees: 0.15, signs: 1.0, neon: 1.0 },
  entertainment: { block: [36, 70],  lot: [8, 16],  street: 'lane', sidewalk: 0, lamps: 'shop', trees: 0.05, signs: 1.0, neon: 1.0 },
  upscale:       { block: [55, 85],  lot: [14, 30], street: 'street', sidewalk: 5, lamps: 'classic', trees: 0.8, signs: 0.5, neon: 0.5 },
  mixed:         { block: [45, 85],  lot: [9, 20],  street: 'street', sidewalk: 2.5, lamps: 'modern', trees: 0.3, signs: 0.55, neon: 0.45 },
  residential:   { block: [38, 75],  lot: [8, 16],  street: 'lane', sidewalk: 0, lamps: 'pole', trees: 0.35, signs: 0.12, neon: 0.08 },
  oldtown:       { block: [32, 60],  lot: [6, 12],  street: 'lane', sidewalk: 0, lamps: 'lantern', trees: 0.3, signs: 0.6, neon: 0.25 },
  harbor:        { block: [80, 140], lot: [30, 60], street: 'street', sidewalk: 3, lamps: 'modern', trees: 0.2, signs: 0.1, neon: 0.05 },
  park:          { block: [400, 400], lot: [400, 400], street: 'lane', sidewalk: 0, lamps: 'classic', trees: 1, signs: 0, neon: 0 },
};

export const DISTRICTS = [
  { id: 'nishishinjuku', name: 'Nishi-Shinjuku', jp: '西新宿', type: 'towers', x: -820, z: -470 },
  { id: 'shinjuku', name: 'Shinjuku', jp: '新宿', type: 'neon', x: -440, z: -430 },
  { id: 'kabukicho', name: 'Kabukichō', jp: '歌舞伎町', type: 'entertainment', x: -430, z: -730 },
  { id: 'ikebukuro', name: 'Ikebukuro', jp: '池袋', type: 'neon', x: -330, z: -1070 },
  { id: 'koenji', name: 'Kōenji', jp: '高円寺', type: 'residential', x: -1010, z: -930 },
  { id: 'nakano', name: 'Nakano', jp: '中野', type: 'mixed', x: -1000, z: -620 },
  { id: 'yoyogi', name: 'Yoyogi Park', jp: '代々木公園', type: 'park', x: -1040, z: -60 },
  { id: 'harajuku', name: 'Harajuku', jp: '原宿', type: 'mixed', x: -760, z: -150 },
  { id: 'shibuya', name: 'Shibuya', jp: '渋谷', type: 'neon', x: -470, z: 230 },
  { id: 'nakameguro', name: 'Naka-Meguro', jp: '中目黒', type: 'residential', x: -640, z: 760 },
  { id: 'setagaya', name: 'Setagaya', jp: '世田谷', type: 'residential', x: -1010, z: 520 },
  { id: 'ebisu', name: 'Ebisu', jp: '恵比寿', type: 'mixed', x: -260, z: 640 },
  { id: 'meguro', name: 'Meguro', jp: '目黒', type: 'residential', x: -340, z: 1040 },
  { id: 'roppongi', name: 'Roppongi', jp: '六本木', type: 'office', x: 60, z: 290 },
  { id: 'akasaka', name: 'Akasaka', jp: '赤坂', type: 'mixed', x: 30, z: -180 },
  { id: 'kagurazaka', name: 'Kagurazaka', jp: '神楽坂', type: 'oldtown', x: -90, z: -620 },
  { id: 'yanaka', name: 'Yanaka', jp: '谷中', type: 'residential', x: 110, z: -980 },
  { id: 'akihabara', name: 'Akihabara', jp: '秋葉原', type: 'neon', x: 420, z: -660 },
  { id: 'asakusa', name: 'Asakusa', jp: '浅草', type: 'oldtown', x: 770, z: -930 },
  { id: 'marunouchi', name: 'Marunouchi', jp: '丸の内', type: 'towers', x: 430, z: -270 },
  { id: 'ginza', name: 'Ginza', jp: '銀座', type: 'upscale', x: 420, z: 110 },
  { id: 'tsukiji', name: 'Tsukiji', jp: '築地', type: 'oldtown', x: 780, z: 230 },
  { id: 'shiba', name: 'Shiba Park', jp: '芝公園', type: 'park', x: 400, z: 645 },
  { id: 'shinagawa', name: 'Shinagawa', jp: '品川', type: 'office', x: 120, z: 1020 },
  { id: 'harbor', name: 'Tokyo Harbor', jp: '東京港', type: 'harbor', x: 840, z: 720 },
  { id: 'ningyocho', name: 'Ningyōchō', jp: '人形町', type: 'residential', x: 780, z: -420 },
  { id: 'hongo', name: 'Hongō', jp: '本郷', type: 'residential', x: 160, z: -720 },
  { id: 'azabu', name: 'Azabu', jp: '麻布', type: 'residential', x: -40, z: 660 },
  { id: 'gotanda', name: 'Gotanda', jp: '五反田', type: 'mixed', x: -620, z: 1070 },
  { id: 'shimokita', name: 'Shimokitazawa', jp: '下北沢', type: 'mixed', x: -1000, z: 230 },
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
export const KONBINI = [
  { name: 'SUN MART', jp: 'サンマート', stripes: ['#e8412c', '#f7b52c', '#e8412c'], bg: '#ffffff', text: '#e8412c' },
  { name: 'LUCKY 24', jp: 'ラッキー', stripes: ['#3156c8', '#ffffff', '#3156c8'], bg: '#3156c8', text: '#ffffff' },
  { name: 'MIDORI', jp: 'みどりマート', stripes: ['#16a05a', '#7fd0f0', '#16a05a'], bg: '#ffffff', text: '#16a05a' },
];
export const COMPANIES = ['大和商事', '東都電工', '日本未来', '昭和生命', '光ホールディングス', '新東京銀行', 'SORA HD', '富士技研', '東邦重工', 'NOVA', '帝都建設', '桜信託'];
