/* BREW ARCHIVE master data */
window.BREW_DATA = {
  axes: ["酸味","甘み","苦味","コク","香り"],
  axesEn: ["Acidity","Sweetness","Bitterness","Body","Aroma"],
  origins: [
    {id:"ethiopia",name:"エチオピア",en:"ETHIOPIA",region:"アフリカ",lon:39,lat:9,alt:[1800,2200],harvest:"10月〜1月",process:"ウォッシュド／ナチュラル",varieties:"エチオピア原種（イルガチェフェ、グジ、シダモ）",notes:["ジャスミン","ベルガモット","桃","紅茶"],scores:[5,4,1,2,5],roast:"ライト〜ミディアム",type:"フルーティー系",desc:"コーヒー発祥の地。華やかな香りと明るい酸が際立つ。",future2050:{status:"shift",note:"高標高地と在来品種の多様性が強み。適地はより高い標高へ移りつつあると見られます。"}},
    {id:"kenya",name:"ケニア",en:"KENYA",region:"アフリカ",lon:37.8,lat:0.5,alt:[1500,2100],harvest:"10月〜12月",process:"ウォッシュド（ダブルウォッシュ）",varieties:"SL28、SL34、ルイル11",notes:["ブラックカラント","グレープフルーツ","黒糖"],scores:[5,4,2,4,5],roast:"ライト〜ハイ",type:"フルーティー系",desc:"力強い酸とジューシーな果実感、厚いボディ。",future2050:{status:"stable",note:"高標高で比較的安定していますが、降雨パターンの変動への適応が鍵になります。"}},
    {id:"rwanda",name:"ルワンダ",en:"RWANDA",region:"アフリカ",lon:30,lat:-2,alt:[1500,2000],harvest:"3月〜6月",process:"ウォッシュド",varieties:"ブルボン",notes:["オレンジ","赤りんご","キャラメル"],scores:[4,4,2,3,4],roast:"ライト〜ミディアム",type:"フルーティー系",desc:"明るく繊細、紅茶のような質感。",future2050:{status:"shift",note:"高標高・冷涼な環境が強みで、品質重視の新興エリアとして注目されています。"}},
    {id:"brazil",name:"ブラジル",en:"BRAZIL",region:"中南米",lon:-52,lat:-12,alt:[800,1300],harvest:"5月〜9月",process:"ナチュラル／パルプドナチュラル",varieties:"カトゥアイ、ムンドノーボ、ブルボン",notes:["ナッツ","チョコレート","キャラメル"],scores:[2,4,3,4,3],roast:"シティ〜フルシティ",type:"ナッツ・チョコ系",desc:"穏やかな酸と甘み、ブレンドの土台にも。",future2050:{status:"risk",note:"低標高の産地が多く、気温上昇と干ばつで適地減少が懸念されます。ロブスタや耐暑品種への移行が進む可能性があります。"}},
    {id:"colombia",name:"コロンビア",en:"COLOMBIA",region:"中南米",lon:-74,lat:4,alt:[1300,2000],harvest:"通年（地域差）",process:"ウォッシュド",varieties:"カトゥーラ、ピンクブルボン、ゲイシャ",notes:["赤りんご","キャラメル","柑橘"],scores:[4,4,2,4,4],roast:"ミディアム〜シティ",type:"フルーティー系",desc:"バランスが良く、甘みと酸の調和。",future2050:{status:"shift",note:"アンデスの高標高地へ栽培適地が移り、より高い標高のロットが注目されています。"}},
    {id:"guatemala",name:"グアテマラ",en:"GUATEMALA",region:"中南米",lon:-90.5,lat:14.8,alt:[1400,1900],harvest:"11月〜3月",process:"ウォッシュド",varieties:"ブルボン、カトゥーラ、パカマラ",notes:["カカオ","オレンジ","スパイス"],scores:[4,4,3,4,4],roast:"ミディアム〜フルシティ",type:"ナッツ・チョコ系",desc:"火山性土壌由来の複雑さと甘み。",future2050:{status:"risk",note:"気温上昇と病害の圧力が高まり、高標高地への移行と耐病品種の導入が課題です。"}},
    {id:"costarica",name:"コスタリカ",en:"COSTA RICA",region:"中南米",lon:-84,lat:9.8,alt:[1300,1900],harvest:"11月〜2月",process:"ハニー／ウォッシュド",varieties:"カトゥーラ、カトゥアイ、ゲイシャ",notes:["蜂蜜","柑橘","りんご"],scores:[4,5,2,3,4],roast:"ライト〜シティ",type:"フルーティー系",desc:"クリーンで甘く、ハニー精製が多彩。",future2050:{status:"stable",note:"品種改良と環境配慮型の栽培で、気候変動への適応が比較的進んでいます。"}},
    {id:"panama",name:"パナマ",en:"PANAMA",region:"中南米",lon:-80.8,lat:8.7,alt:[1500,2100],harvest:"12月〜3月",process:"ウォッシュド／ナチュラル",varieties:"ゲイシャ、パカマラ、カトゥアイ",notes:["ジャスミン","ベルガモット","トロピカル"],scores:[5,5,1,2,5],roast:"ライト",type:"フルーティー系",desc:"ゲイシャの聖地。圧倒的な芳香。",future2050:{status:"shift",note:"高標高のゲイシャ産地として希少性が高まりますが、栽培できる土地は限られます。"}},
    {id:"peru",name:"ペルー",en:"PERU",region:"中南米",lon:-75,lat:-9,alt:[1400,2000],harvest:"4月〜9月",process:"ウォッシュド",varieties:"ティピカ、ブルボン、カトゥーラ",notes:["柑橘","キャラメル","ナッツ"],scores:[3,4,2,3,3],roast:"ミディアム〜シティ",type:"ナッツ・チョコ系",desc:"穏やかで飲みやすく、甘みが安定。",future2050:{status:"shift",note:"アンデス高地の適地が広がる可能性があり、有機栽培の新興エリアとして注目されています。"}},
    {id:"elsalvador",name:"エルサルバドル",en:"EL SALVADOR",region:"中南米",lon:-88.9,lat:13.8,alt:[1200,1800],harvest:"11月〜2月",process:"ハニー／ウォッシュド",varieties:"パカマラ、ブルボン、パカス",notes:["キャラメル","柑橘","カカオ"],scores:[3,4,2,4,4],roast:"ミディアム〜シティ",type:"ナッツ・チョコ系",desc:"パカマラの甘みとまろやかさ。",future2050:{status:"risk",note:"気温上昇と病害で生産量の減少が懸念され、耐病品種への置き換えが進んでいます。"}},
    {id:"jamaica",name:"ジャマイカ",en:"JAMAICA",region:"中南米",lon:-77.2,lat:18.1,alt:[900,1700],harvest:"8月〜3月",process:"ウォッシュド",varieties:"ブルボンマウンテン（ティピカ系）",notes:["ナッツ","チョコレート","ハーブ"],scores:[3,4,2,4,3],roast:"ミディアム〜シティ",type:"ナッツ・チョコ系",desc:"ブルーマウンテン。バランスの極み、希少。",future2050:{status:"risk",note:"ハリケーンや気温上昇の影響を受けやすく、ブルーマウンテンの希少性はさらに高まる可能性があります。"}},
    {id:"indonesia",name:"インドネシア",en:"INDONESIA",region:"アジア・中東",lon:102,lat:-2,alt:[900,1600],harvest:"通年（地域差）",process:"スマトラ式（ウェットハル）",varieties:"ティピカ系、カティモール、ロブスタ",notes:["土","スパイス","ダークチョコ","杉"],scores:[1,3,4,5,4],roast:"フルシティ〜フレンチ",type:"ナッツ・チョコ系",desc:"マンデリンの重厚なコクとアーシーさ。",future2050:{status:"risk",note:"降雨パターンの変化と低地の高温で、スマトラ式の品質維持と高地移行が課題です。"}},
    {id:"vietnam",name:"ベトナム",en:"VIETNAM",region:"アジア・中東",lon:108,lat:14,alt:[600,1600],harvest:"10月〜1月",process:"ナチュラル／ウォッシュド",varieties:"ロブスタ、アラビカ（カティモール）",notes:["カカオ","ナッツ","スパイス"],scores:[1,3,5,5,3],roast:"フルシティ〜イタリアン",type:"ナッツ・チョコ系",desc:"ロブスタ最大生産国。力強い苦味とコク。",future2050:{status:"risk",note:"低地ロブスタは干ばつと高温の影響を受けやすく、灌漑と品種適応が鍵になります。"}},
    {id:"yemen",name:"イエメン",en:"YEMEN",region:"アジア・中東",lon:44,lat:15.5,alt:[1500,2400],harvest:"10月〜12月",process:"ナチュラル（乾燥式）",varieties:"イエメニア（在来種）",notes:["ドライフルーツ","ワイン","スパイス","カカオ"],scores:[4,4,3,4,5],roast:"ミディアム〜フルシティ",type:"フルーティー系",desc:"モカの原点。ワイニーで複雑、希少。",future2050:{status:"risk",note:"高標高の棚田は強みですが、水不足が深刻で、在来種イエメニアの保全が課題です。"}},
    {id:"yunnan",name:"中国・雲南省",en:"YUNNAN",region:"アジア・中東",lon:101.5,lat:25.2,alt:[1100,1900],harvest:"11月〜3月",process:"ウォッシュド／ナチュラル",varieties:"カティモール、ティピカ系、ゲイシャ（試験栽培）",notes:["黒糖","柑橘","ナッツ","紅茶"],scores:[3,4,2,3,3],roast:"ミディアム〜シティ",type:"ナッツ・チョコ系",desc:"プーアル周辺を中心に急成長する新興産地。品質向上が著しい。",future2050:{status:"shift",note:"高標高地の開拓と品質改善が進み、2050年に向けた新興注目エリアとされています。"}}
  ],
  speciesBoard: [
    {id:"arabica",name:"アラビカ種",latin:"C. arabica",share:"約60〜70%",caffeine:"1.0〜1.5%（低め）",altitude:"高標高 1,000〜2,200m",note:"スペシャルティの主役。華やかな香り・酸味・甘み。病害・高温に弱い。"},
    {id:"robusta",name:"ロブスタ種",latin:"C. canephora",share:"約30〜40%",caffeine:"2.0〜2.7%（高め）",altitude:"低標高 200〜800m",note:"正式名はカネフォラ種。強い苦味とコク。病害・暑さに非常に強い。"},
    {id:"liberica",name:"リベリカ種",latin:"C. liberica",share:"1%未満",caffeine:"約1.2%",altitude:"低標高",note:"世界三大原種の一つ。大粒でスモーキー・ウッディ・独特の花の香り。"},
    {id:"eugenioides",name:"エウゲニオイデス種",latin:"C. eugenioides",share:"極少",caffeine:"約0.5%（極低）",altitude:"高標高",note:"アラビカ種の片親。砂糖のような独特の強い甘み。"},
    {id:"stenophylla",name:"ステノフィラ種",latin:"C. stenophylla",share:"極少",caffeine:"約1.5%",altitude:"低〜中標高",note:"西アフリカ原産。高温耐性とアラビカ並みの風味を持つ「2050年の切り札」候補。"}
  ],
  varieties: [
    {id:"eugenioides",name:"エウゲニオイデス種",species:"rare",group:"種・原種ハブ",themes:["lowcaf"],parents:[],caffeine:"極低",resilience2050:"中",rarity:3,altitude:"1,000〜2,000m",regions:"東アフリカ（試験栽培）",flavor:"砂糖のような強い甘み、ミルク感",note:"アラビカ種の片親。カフェインが極めて少なく、独特の甘みで注目される希少種。",x:200,y:70},
    {id:"robusta",name:"ロブスタ種",species:"robusta",group:"種・原種ハブ",themes:["classic", "future"],parents:[],caffeine:"高",resilience2050:"高",rarity:1,altitude:"200〜800m",regions:"ベトナム、ブラジル、インドネシア",flavor:"強い苦味、厚いコク、ナッツ",note:"正式名はカネフォラ種。病害・暑さに強く、アラビカ種とティモールハイブリッドの親。",x:480,y:70},
    {id:"liberica",name:"リベリカ種",species:"rare",group:"種・原種ハブ",themes:["lowcaf", "rare"],parents:[],caffeine:"低〜中",resilience2050:"中",rarity:3,altitude:"低標高",regions:"フィリピン、マレーシア、西アフリカ",flavor:"スモーキー、ウッディ、花の香り",note:"世界三大原種の一つ。大粒で個性的な香りを持つ。",x:820,y:70},
    {id:"stenophylla",name:"ステノフィラ種",species:"rare",group:"種・原種ハブ",themes:["lowcaf", "future", "rare"],parents:[],caffeine:"中",resilience2050:"高",rarity:3,altitude:"低〜中標高",regions:"西アフリカ",flavor:"アラビカに近い華やかさと甘み",note:"高温耐性と風味を併せ持つ「2050年の切り札」候補。",x:1260,y:70},
    {id:"arabica",name:"アラビカ種",species:"arabica",group:"種・原種ハブ",themes:["classic"],parents:["eugenioides", "robusta"],caffeine:"低〜中",resilience2050:"低",rarity:1,altitude:"1,000〜2,200m",regions:"中南米、アフリカ、アジア高地",flavor:"華やかな香り、明るい酸、甘み",note:"エウゲニオイデス種とロブスタ種の自然交配から生まれた、スペシャルティの主役。病害・高温には弱い。",x:340,y:195},
    {id:"ethiopian",name:"エチオピア原種",species:"arabica",group:"エチオピア原種系",themes:["classic", "rare"],parents:["arabica"],caffeine:"低〜中",resilience2050:"中",rarity:3,altitude:"1,800〜2,200m",regions:"エチオピア",flavor:"華やかな香り、果実味、紅茶感",note:"数千の在来品種群。コーヒーの遺伝的源泉。",x:170,y:335},
    {id:"typica",name:"ティピカ",species:"arabica",group:"ティピカ系",themes:["classic"],parents:["arabica"],caffeine:"低〜中",resilience2050:"低",rarity:2,altitude:"1,200〜2,000m",regions:"ジャマイカ、ペルー、インドネシア",flavor:"クリーンで甘く、繊細な酸",note:"アラビカの原点に近い古典品種。収量は少ないが風味は上質。",x:520,y:335},
    {id:"bourbon",name:"ブルボン",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["arabica"],caffeine:"低〜中",resilience2050:"低",rarity:2,altitude:"1,200〜2,000m",regions:"ルワンダ、ブラジル、エルサルバドル",flavor:"甘みと丸みのある酸、バランス良",note:"甘さが際立つ王道品種。多くの選抜・交配品種の親。",x:980,y:335},
    {id:"geisha",name:"ゲイシャ",species:"arabica",group:"エチオピア原種系",themes:["rare"],parents:["ethiopian"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,500〜2,100m",regions:"パナマ、コロンビア、コスタリカ",flavor:"ジャスミン、ベルガモット、桃",note:"エチオピアのゲシャ村由来。芳香で世界を席巻。",x:110,y:475},
    {id:"java",name:"ジャバ",species:"arabica",group:"エチオピア原種系",themes:["rare", "future"],parents:["ethiopian"],caffeine:"低〜中",resilience2050:"中",rarity:3,altitude:"1,000〜1,800m",regions:"インドネシア（ジャワ島）、中米",flavor:"スパイス、ハーブ、穏やかな甘み",note:"エチオピア由来でジャワ島を経て広がった系統。病害への強さでも注目される。",x:300,y:475},
    {id:"maragogipe",name:"マラゴジッペ",species:"arabica",group:"ティピカ系",themes:["rare"],parents:["typica"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,000〜1,600m",regions:"ブラジル、メキシコ",flavor:"穏やかな甘み、ナッツ",note:"ティピカの巨大豆変異。象豆とも。パカマラの親。",x:680,y:475},
    {id:"yellowbourbon",name:"イエローブルボン",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["bourbon"],caffeine:"低〜中",resilience2050:"低",rarity:2,altitude:"1,000〜1,800m",regions:"ブラジル",flavor:"蜂蜜のような甘み、まろやかな酸",note:"黄色く熟すブルボンの選抜。甘みと丸みが魅力。",x:870,y:475},
    {id:"pinkbourbon",name:"ピンクブルボン",species:"arabica",group:"ブルボン系",themes:["rare"],parents:["bourbon"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,500〜2,000m",regions:"コロンビア",flavor:"ピンクグレープフルーツ、蜂蜜",note:"赤×黄ブルボンの交配とされる希少種。",x:1060,y:475},
    {id:"sidra",name:"ブルボンシードラ",species:"arabica",group:"ブルボン系",themes:["rare"],parents:["bourbon", "typica"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,500〜2,000m",regions:"エクアドル、コロンビア",flavor:"トロピカル、華やかな酸",note:"ブルボン×ティピカ系とされる新興の注目品種。",x:1250,y:475},
    {id:"sl28",name:"SL28",species:"arabica",group:"ブルボン系",themes:["classic", "rare"],parents:["bourbon"],caffeine:"中",resilience2050:"低",rarity:2,altitude:"1,500〜2,100m",regions:"ケニア",flavor:"ブラックカラント、力強い酸",note:"ケニアの選抜品種。ジューシーで力強い。",x:1430,y:475},
    {id:"sl34",name:"SL34",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["typica"],caffeine:"中",resilience2050:"低",rarity:2,altitude:"1,500〜2,100m",regions:"ケニア",flavor:"柑橘、黒糖、厚いボディ",note:"多雨地向け選抜。SL28と並ぶケニアの柱。",x:870,y:600},
    {id:"pacamara",name:"パカマラ",species:"arabica",group:"ティピカ系",themes:["rare"],parents:["maragogipe", "pacus"],caffeine:"低〜中",resilience2050:"低",rarity:2,altitude:"1,200〜1,800m",regions:"エルサルバドル、グアテマラ、パナマ",flavor:"柑橘、キャラメル、大粒で複雑",note:"マラゴジッペ×パカス。大粒で個性的。",x:500,y:735},
    {id:"caturra",name:"カトゥーラ",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["bourbon"],caffeine:"中",resilience2050:"低",rarity:1,altitude:"1,200〜1,900m",regions:"コロンビア、コスタリカ",flavor:"明るい酸、キャラメルの甘み",note:"ブルボンの矮性変異。生産性と品質の両立。ハイブリッド系の親にもなる。",x:740,y:735},
    {id:"catuai",name:"カトゥアイ",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["caturra", "mundonovo"],caffeine:"中",resilience2050:"中",rarity:1,altitude:"800〜1,600m",regions:"ブラジル、コスタリカ",flavor:"ナッツ、チョコ、穏やか",note:"カトゥーラ×ムンドノーボ。丈夫で多収。",x:1450,y:875},
    {id:"mundonovo",name:"ムンドノーボ",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["bourbon", "typica"],caffeine:"中",resilience2050:"中",rarity:1,altitude:"800〜1,400m",regions:"ブラジル",flavor:"ナッツ、甘み、しっかりしたボディ",note:"ブルボン×スマトラ（ティピカ系）の自然交配。ブラジルの主力。",x:960,y:735},
    {id:"pacus",name:"パカス",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["bourbon"],caffeine:"中",resilience2050:"低",rarity:2,altitude:"1,200〜1,800m",regions:"エルサルバドル",flavor:"甘み、柑橘、まろやか",note:"ブルボンの矮性変異。パカマラの親。",x:1430,y:600},
    {id:"villasarchi",name:"ビジャサルチ",species:"arabica",group:"ブルボン系",themes:["future"],parents:["bourbon"],caffeine:"中",resilience2050:"中",rarity:2,altitude:"1,000〜1,600m",regions:"コスタリカ、中米",flavor:"柑橘、キャラメル、クリーン",note:"ブルボンの矮性変異。サルチモール系（ビジャサルチ×HdT）の親。",x:1160,y:735},
    {id:"hdt",name:"ティモールハイブリッド（HdT）",species:"hybrid",group:"種・原種ハブ",themes:["future"],parents:["arabica", "robusta"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"800〜1,600m",regions:"東ティモール、中米、アジア",flavor:"穏やか、コク、安定",note:"アラビカ種×ロブスタ種の自然交配。耐病ハイブリッド育種の要。",x:1390,y:735},
    {id:"catimor",name:"カティモール",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["caturra", "hdt"],caffeine:"中",resilience2050:"高",rarity:1,altitude:"800〜1,600m",regions:"ベトナム、インドネシア、中米",flavor:"穏やか、苦味寄り、安定",note:"カトゥーラ×ティモールハイブリッド。病害に強い。",x:170,y:875},
    {id:"ih90",name:"IH90（IHCAFE 90）",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["catimor"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"900〜1,600m",regions:"ホンジュラス、中米",flavor:"キャラメル、柑橘、バランス",note:"カティモール系の選抜。耐病性と生産性の両立を目指す。",x:380,y:875},
    {id:"parainema",name:"パライネマ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["villasarchi", "hdt"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"900〜1,600m",regions:"ホンジュラス",flavor:"柑橘、トロピカル、クリーン",note:"サルチモール系（ビジャサルチ×HdT）の選抜。風味評価も高い。",x:590,y:875},
    {id:"marsellesa",name:"マルセジェサ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["villasarchi", "hdt"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"900〜1,600m",regions:"ニカラグア、中米",flavor:"甘み、柑橘、まろやか",note:"サルチモール系の選抜。耐病性と甘みのバランス。",x:800,y:875},
    {id:"castillo",name:"カスティージョ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["caturra", "hdt"],caffeine:"中",resilience2050:"高",rarity:1,altitude:"1,200〜1,900m",regions:"コロンビア",flavor:"キャラメル、柑橘、安定",note:"カトゥーラ×ティモールハイブリッド系。コロンビアの耐病主力。",x:1010,y:875},
    {id:"centroamericano",name:"セントロアメリカーノ（H1）",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future", "rare"],parents:["villasarchi", "sudanrume"],caffeine:"中",resilience2050:"高",rarity:3,altitude:"900〜1,600m",regions:"中米",flavor:"華やかな酸、甘み、複雑",note:"F1ハイブリッド。サルチモール系（ビジャサルチ×HdT）×スーダンルメで、耐病性と風味を両立。",x:1240,y:875}
,
    {id:"excelsa",name:"エクセルサ",species:"rare",group:"種・原種ハブ",themes:["rare", "lowcaf", "future"],parents:["liberica"],caffeine:"低〜中",resilience2050:"高",rarity:3,altitude:"低〜中標高",regions:"東南アジア、アフリカ",flavor:"酸味、フルーティー、個性的",note:"リベリカ種の変種とされる。高温・乾燥への強さと独特の風味で再評価が進む。",x:1030,y:70},
    {id:"conilon",name:"コニロン",species:"robusta",group:"ロブスタ系",themes:["classic", "future"],parents:["robusta"],caffeine:"高",resilience2050:"高",rarity:1,altitude:"200〜800m",regions:"ブラジル",flavor:"強い苦味、厚いコク、ナッツ",note:"ブラジルで栽培されるロブスタ（カネフォラ）の系統。暑さ・病害に強い。",x:680,y:195},
    {id:"sudanrume",name:"スーダンルメ",species:"arabica",group:"エチオピア原種系",themes:["rare", "future"],parents:["ethiopian"],caffeine:"低〜中",resilience2050:"中",rarity:3,altitude:"1,500〜2,000m",regions:"エチオピア由来、中米",flavor:"柑橘、フローラル、複雑",note:"エチオピア在来系統の一つ。セントロアメリカーノやスターマヤなどF1ハイブリッドの親として使われる。",x:490,y:475},
    {id:"wushwush",name:"ウシュウシュ",species:"arabica",group:"エチオピア原種系",themes:["rare"],parents:["ethiopian"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,500〜2,100m",regions:"エチオピア、中南米",flavor:"トロピカル、ジャスミン、甘み",note:"エチオピアのウシュウシュ地区由来とされる在来系統。華やかな香りで注目される。",x:110,y:600},
    {id:"chiroso",name:"チロソ",species:"arabica",group:"エチオピア原種系",themes:["rare"],parents:["ethiopian"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,500〜2,000m",regions:"コロンビア",flavor:"柑橘、フローラル、蜂蜜",note:"コロンビアで見つかり、エチオピア在来系統に近いとされる品種。",x:300,y:600},
    {id:"kent",name:"ケント",species:"arabica",group:"ティピカ系",themes:["classic", "future"],parents:["typica"],caffeine:"中",resilience2050:"中",rarity:2,altitude:"1,000〜1,600m",regions:"インド",flavor:"ナッツ、スパイス、穏やかな酸",note:"インドで選抜されたティピカ系。さび病への耐性で知られ、インドのアラビカ栽培を支えた。",x:490,y:600},
    {id:"pache",name:"パチェ",species:"arabica",group:"ティピカ系",themes:["classic"],parents:["typica"],caffeine:"低〜中",resilience2050:"低",rarity:2,altitude:"1,200〜1,800m",regions:"グアテマラ",flavor:"甘み、柑橘、クリーン",note:"グアテマラで見つかったティピカの矮性変異。",x:680,y:600},
    {id:"laurina",name:"ラウリーナ",species:"arabica",group:"ブルボン系",themes:["rare", "lowcaf"],parents:["bourbon"],caffeine:"極低",resilience2050:"低",rarity:3,altitude:"1,000〜1,800m",regions:"レユニオン島、中米など",flavor:"甘み、穏やかな酸、繊細",note:"ブルボンポワントゥとも呼ばれるブルボンの変異。カフェインがアラビカ一般よりかなり少ないとされる希少品種（量は一般的な目安）。",x:1060,y:600},
    {id:"tekisic",name:"テキシック",species:"arabica",group:"ブルボン系",themes:["classic"],parents:["bourbon"],caffeine:"中",resilience2050:"低",rarity:2,altitude:"1,200〜1,800m",regions:"エルサルバドル",flavor:"キャラメル、柑橘、バランス",note:"エルサルバドルで選抜されたブルボン系。現地の主力品種の一つ。",x:1250,y:600},
    {id:"maracaturra",name:"マラカトゥーラ",species:"arabica",group:"ティピカ系",themes:["rare"],parents:["maragogipe", "caturra"],caffeine:"低〜中",resilience2050:"低",rarity:3,altitude:"1,000〜1,600m",regions:"ニカラグア、ブラジル",flavor:"柑橘、トロピカル、大粒で複雑",note:"マラゴジッペ×カトゥーラ。大粒で個性的な風味。",x:260,y:735},
    {id:"h3",name:"H3",species:"arabica",group:"2050年・耐病ハイブリッド系",themes:["future", "rare"],parents:["caturra", "ethiopian"],caffeine:"中",resilience2050:"高",rarity:3,altitude:"900〜1,600m",regions:"中米",flavor:"柑橘、甘み、複雑",note:"カトゥーラ×エチオピア在来系統のF1ハイブリッド。耐病性と風味の両立を目指す。",x:300,y:1015},
    {id:"obata",name:"オバタン",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["villasarchi", "hdt"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"800〜1,400m",regions:"ブラジル",flavor:"柑橘、甘み、クリーン",note:"サルチモール系（ビジャサルチ×HdT）の選抜。ブラジルで耐病品種として広がる。",x:560,y:1015},
    {id:"arara",name:"アララ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["obata", "catuai"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"800〜1,400m",regions:"ブラジル",flavor:"柑橘、蜂蜜、甘み",note:"オバタン×イエローカトゥアイとされる選抜。耐病性と甘みで注目される。",x:800,y:1015},
    {id:"starmaya",name:"スターマヤ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future", "rare"],parents:["marsellesa", "sudanrume"],caffeine:"中",resilience2050:"高",rarity:3,altitude:"900〜1,600m",regions:"中米",flavor:"柑橘、フローラル、甘み",note:"マルセジェサ×スーダンルメのF1ハイブリッド。種子で増やせるF1として注目される。",x:1040,y:1015},
    {id:"catucai",name:"カトゥカイ",species:"hybrid",group:"2050年・耐病ハイブリッド系",themes:["future"],parents:["catuai"],caffeine:"中",resilience2050:"高",rarity:2,altitude:"800〜1,400m",regions:"ブラジル",flavor:"ナッツ、チョコ、甘み",note:"イカトゥ（アラビカ×ロブスタ系）×カトゥアイとされるブラジルの耐病品種。",x:1330,y:1015}
  ],
  processes: [
    {id:"washed",name:"ウォッシュド",en:"WASHED",metrics:[5,3,3,2],desc:"果肉と粘液を洗い流して乾燥。産地の個性がクリーンに出る。",steps:"収穫→果肉除去→発酵→水洗→乾燥"},
    {id:"natural",name:"ナチュラル",en:"NATURAL",metrics:[2,5,5,4],desc:"果実のまま乾燥。果実味と甘み、ワイニーさが増す。",steps:"収穫→選別→果実のまま乾燥→脱殻"},
    {id:"honey",name:"ハニー（イエロー／レッド／ブラック）",en:"HONEY",metrics:[3,5,4,3],desc:"粘液を残して乾燥。残す量でイエロー→ブラックと甘み・果実味が増す。",steps:"収穫→果肉除去→粘液を残して乾燥→脱殻"},
    {id:"anaerobic",name:"アナエロビック",en:"ANAEROBIC",metrics:[3,4,5,4],desc:"密閉タンクで嫌気発酵。トロピカルで個性的な香り。",steps:"収穫→密閉発酵→乾燥→脱殻"},
    {id:"sumatra",name:"スマトラ式（ウェットハル）",en:"WET HULL",metrics:[1,3,2,5],desc:"半乾燥で脱殻し再乾燥。アーシーで重厚なコク。",steps:"収穫→果肉除去→半乾燥→脱殻→再乾燥"}
  ],
  processMetrics: ["透明感","甘み","フルーティーさ","ボディ"],
  roasts: [
    {name:"ライト",en:"LIGHT",color:"#C89B6A",temp:"93〜96℃",grind:"中細挽き",gauge:[5,2,1,1],desc:"生豆の個性と酸が最大。香りは繊細。",approach:"高温・細かめ・短時間で香りを逃さず。"},
    {name:"シナモン",en:"CINNAMON",color:"#B57E4E",temp:"92〜95℃",grind:"中細挽き",gauge:[5,3,1,2],desc:"浅煎りの甘みが出始める。",approach:"高温でしっかり蒸らし、クリーンに。"},
    {name:"ミディアム",en:"MEDIUM",color:"#9A6338",temp:"92〜94℃",grind:"中挽き",gauge:[4,4,2,2],desc:"酸と甘みのバランスが良い。",approach:"基本バランスや4:6メソッド向き。"},
    {name:"ハイ",en:"HIGH",color:"#7E4E2A",temp:"90〜93℃",grind:"中挽き",gauge:[3,4,2,3],desc:"甘みが増し、飲みやすさが上がる。",approach:"中温でゆっくり、甘みを引き出す。"},
    {name:"シティ",en:"CITY",color:"#623A1F",temp:"88〜92℃",grind:"中挽き〜中粗挽き",gauge:[3,4,3,4],desc:"日本の定番。コクと甘みの調和。",approach:"基本バランス、ミルクとも好相性。"},
    {name:"フルシティ",en:"FULL CITY",color:"#4A2A16",temp:"85〜90℃",grind:"中粗挽き",gauge:[2,3,4,4],desc:"苦味とコクが主役、酸は穏やか。",approach:"やや低温・粗めで苦味を抑える。"},
    {name:"フレンチ",en:"FRENCH",color:"#33200F",temp:"83〜88℃",grind:"粗挽き",gauge:[1,2,5,5],desc:"深い苦味とスモーキーさ。",approach:"低温・粗挽き・短時間。カフェオレにも。"},
    {name:"イタリアン",en:"ITALIAN",color:"#1E1208",temp:"80〜85℃",grind:"粗挽き",gauge:[1,1,5,5],desc:"最も深い焙煎。油分と強い苦味。",approach:"低温でサッと。エスプレッソ向き。"}
  ],
  recipes: [
    {id:"basic",name:"基本バランス",en:"BASIC 1:15",ratio:15,temp:"92℃",grind:"中挽き",desc:"蒸らし＋3投の王道。まず基準を作るレシピ。",kind:"basic"},
    {id:"method46",name:"4:6メソッド",en:"4:6 METHOD",ratio:15,temp:"93℃（浅煎り）／88℃（深煎り）",grind:"粗挽き",desc:"粕谷哲氏ベース。前半40%で味、後半60%で濃度を調整する5投。",kind:"46"},
    {id:"hoffmann",name:"James Hoffmann V60式",en:"HOFFMANN V60",ratio:16.7,temp:"95〜100℃（沸騰直後）",grind:"中細挽き",desc:"1:16.7、高温・攪拌（スワール）重視のクリア抽出。",kind:"hoffmann"},
    {id:"light",name:"浅煎り・フルーティー抽出",en:"LIGHT & FRUITY",ratio:15,temp:"93℃",grind:"中細挽き（やや細かめ）",desc:"93℃・細かめ・短時間寄りで香りを引き出す。",kind:"light"}
  ],
  adjust: [
    {id:"sour",label:"酸っぱすぎる",title:"抽出不足のサイン",actions:["挽き目を細かくする","湯温を2〜3℃上げる","注ぎをゆっくりにして接触時間を延ばす","4:6メソッドなら前半の1投目を少なく、2投目を多く（甘み寄り）"]},
    {id:"bitter",label:"苦い・渋い",title:"過抽出のサイン",actions:["挽き目を粗くする","湯温を2〜3℃下げる","総抽出時間を短くする","粉の中心に注ぎ、壁面を洗い流さない"]},
    {id:"weak",label:"薄い・水っぽい",title:"濃度不足のサイン",actions:["比率を1:14〜1:15に濃くする","挽き目を細かくする","蒸らしをしっかり45秒取る"]},
    {id:"strong",label:"濃い・重い",title:"濃度過多のサイン",actions:["比率を1:16〜1:17に薄くする","挽き目を粗くする","抽出後に少量のお湯で割って調整する（バイパス）"]},
    {id:"flat",label:"味がぼやける",title:"輪郭不足のサイン",actions:["湯温を上げて香りを引き出す","蒸らしで粉全体を均一に湿らせる","水質を見直す（軟水寄りが無難）","豆の鮮度を確認する（焙煎後1〜4週間が目安）"]}
  ],
  diagnosis: [
    {q:"今の気分は？",options:[
      {label:"シャキッとしたい",tags:{bright:2,acid:1}},
      {label:"リラックスしたい",tags:{sweet:2,body:1}},
      {label:"集中したい",tags:{clean:2,acid:1}},
      {label:"ご褒美にしたい",tags:{floral:2,sweet:1}}]},
    {q:"合わせるものは？",options:[
      {label:"なし（そのまま）",tags:{clean:1,floral:1}},
      {label:"チョコ・焼菓子",tags:{choco:2,body:1}},
      {label:"フルーツ・パン",tags:{bright:2,fruit:1}},
      {label:"食後の締めに",tags:{body:2,bitter:1}}]},
    {q:"好みの果実イメージは？",options:[
      {label:"柑橘・ベリー",tags:{bright:2,acid:2}},
      {label:"リンゴ・桃",tags:{fruit:2,sweet:1}},
      {label:"ドライフルーツ・ナッツ",tags:{nutty:2,sweet:1}},
      {label:"カカオ",tags:{choco:2,bitter:1}}]},
    {q:"口当たりの好みは？",options:[
      {label:"軽やか・紅茶風",tags:{clean:2,floral:1}},
      {label:"まろやか",tags:{sweet:2,body:1}},
      {label:"どっしり",tags:{body:2,bitter:1}}]},
    {q:"酸味の許容度は？",options:[
      {label:"酸味が好き",tags:{acid:2,bright:1}},
      {label:"ほどほどが良い",tags:{sweet:1,clean:1}},
      {label:"酸味は苦手",tags:{body:1,choco:1,acid:-2}}]},
    {q:"香りの好みは？",options:[
      {label:"華やかフローラル",tags:{floral:2,fruit:1}},
      {label:"香ばしいロースト",tags:{nutty:2,choco:1}},
      {label:"スパイシー",tags:{spice:2,body:1}}]}
  ],
  diagnosisProfiles: [
    {id:"floral",name:"華やかフローラル型",origin:"panama",variety:"ゲイシャ",roast:"ライト",recipe:"light",reason:"花の香りと明るい酸を楽しむ組み合わせです。"},
    {id:"bright",name:"ジューシー・ブライト型",origin:"kenya",variety:"SL28",roast:"ライト〜ハイ",recipe:"method46",reason:"力強い酸と果実感でシャキッと目覚める一杯です。"},
    {id:"sweet",name:"まろやかスイート型",origin:"costarica",variety:"カトゥーラ（ハニー精製）",roast:"ミディアム",recipe:"basic",reason:"蜂蜜のような甘みとクリーンさのバランス型です。"},
    {id:"choco",name:"チョコ・ナッツ型",origin:"brazil",variety:"カトゥアイ",roast:"シティ〜フルシティ",recipe:"basic",reason:"ナッツとチョコの甘みでほっとする一杯です。"},
    {id:"body",name:"どっしり深煎り型",origin:"indonesia",variety:"ティピカ系（マンデリン）",roast:"フルシティ〜フレンチ",recipe:"basic",reason:"重厚なコクとスパイス感で食後の締めに。"},
    {id:"spice",name:"ワイニー・スパイス型",origin:"yemen",variety:"イエメニア",roast:"ミディアム〜フルシティ",recipe:"hoffmann",reason:"ドライフルーツとスパイスの複雑さを味わう一杯です。"}
  ]
};
