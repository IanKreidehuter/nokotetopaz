/* Extra material that is not in the original N4 sheet:
   - six kanji and 22 words from your own lessons (chapter 21)
   - English translations for the eight original stories
   - two new stories that use those words */

KR.data.extraKanji = {
"現":["ゲン","あらわれる、あらわす","muncul, tampak, sekarang","to appear, present, actual"],
"冷":["レイ","つめたい、ひえる、ひや、さめる","dingin, mendingin","cold, to chill"],
"忘":["ボウ","わすれる","lupa","to forget"],
"週":["シュウ","—","pekan, minggu","week"],
"末":["マツ、バツ","すえ","akhir, ujung","end, tip"],
"疲":["ヒ","つかれる","lelah, capai","to get tired"]
};

/* row = [word, reading, meaning(id), chapters, head kanji] */
KR.data.extraVocab = [
["現金","げんきん","Uang tunai",[21],["現"]],
["現れる","あらわれる","Muncul, tampak",[21],["現"]],
["現代","げんだい","Zaman sekarang",[21],["現"]],
["現実","げんじつ","Kenyataan",[21],["現"]],
["冷たい","つめたい","Dingin (saat disentuh)",[21],["冷"]],
["冷える","ひえる","Menjadi dingin",[21],["冷"]],
["冷房","れいぼう","Pendingin ruangan (AC)",[21],["冷"]],
["忘れる","わすれる","Lupa",[21],["忘"]],
["忘れ物","わすれもの","Barang tertinggal",[21],["忘"]],
["忘年会","ぼうねんかい","Pesta akhir tahun",[21],["忘"]],
["週末","しゅうまつ","Akhir pekan",[21],["週","末"]],
["今週","こんしゅう","Pekan ini",[21],["週"]],
["毎週","まいしゅう","Setiap pekan",[21],["週"]],
["先週","せんしゅう","Pekan lalu",[21],["週"]],
["月末","げつまつ","Akhir bulan",[21],["末"]],
["年末","ねんまつ","Akhir tahun",[21],["末"]],
["疲れる","つかれる","Lelah, capai",[21],["疲"]],
["痛い","いたい","Sakit, nyeri",[21],["痛"]],
["会計","かいけい","Tagihan, kasir; akuntansi",[21],["会"]],
["注文","ちゅうもん","Pesanan",[21],["注"]],
["子供","こども","Anak-anak",[21],["子","供"]],
["寿司","すし","Sushi",[21],["寿","司"]]
];

KR.data.extraEn = {
"現金":"cash","現れる":"to appear","現代":"modern times","現実":"reality","冷たい":"cold (to the touch)","冷える":"to get cold",
"冷房":"air conditioning","忘れる":"to forget","忘れ物":"something left behind","忘年会":"year-end party","週末":"weekend",
"今週":"this week","毎週":"every week","先週":"last week","月末":"end of the month","年末":"end of the year",
"疲れる":"to get tired","痛い":"painful, sore","会計":"the bill, accounting","注文":"order","子供":"child, children","寿司":"sushi"
};

/* word-by-word logic for the extra words */
KR.data.extraWhy = {
id:{
"現金":"Uang yang hadir (現) di tanganmu, bukan kartu atau transfer: uang tunai.",
"冷たい":"冷 membawa es (冫): dingin saat disentuh. 冷たい adalah kata untuk benda dingin.",
"忘れる":"Sesuatu lenyap (亡) dari hati (心): kamu lupa.",
"週末":"Ujung (末) dari pekan (週): akhir pekan.",
"会計":"Berkumpul dan menghitung total: tagihan di restoran.",
"注文":"注 di sini berarti mencurahkan, 文 adalah tulisan: permintaan tertulis, yaitu pesanan.",
"子供":"Anak (子) beserta teman-temannya (供): anak-anak.",
"疲れる":"Tempat tidur sakit (疒) dan kulit (皮) yang lemas: lelah.",
"忘年会":"Pesta untuk melupakan (忘) tahun (年) yang lewat: pesta akhir tahun.",
"冷房":"Ruangan (房) yang didinginkan (冷): AC. Lawannya 暖房."
},
en:{
"現金":"Money that is present (現) in your hand, not a card or a transfer: cash.",
"冷たい":"冷 carries ice (冫): cold to the touch. 冷たい is the word for cold objects.",
"忘れる":"Something perished (亡) in your heart (心): you forgot.",
"週末":"The tip (末) of the week (週): the weekend.",
"会計":"Gathering and counting up the total: the bill at a restaurant.",
"注文":"注 here means to pour in, 文 is writing: a written request, so an order.",
"子供":"A child (子) with companions (供): children.",
"疲れる":"A sickbed (疒) and slack skin (皮): tired.",
"忘年会":"A party to forget (忘) the year (年) gone by: the year-end party.",
"冷房":"A room (房) made cold (冷): air conditioning. The opposite of 暖房."
}
};

/* English for the eight original stories, sentence by sentence */
KR.data.storiesEn = [
["I live in Kita Ward, Tokyo.","There is a square near my home, and mornings are very bright.","The sea is far, but the station is near.","Summer is hot, but the early evening is cool.","The location is good, so it is very convenient."],
["I am cooking rice in the kitchen.","Tonight's dish is vegetables and meat.","I will make tea too.","How does it taste?","I always eat dinner together with my family."],
["Yesterday I had a headache, so I went to the hospital.","The doctor said, \"You do not need to worry.\"","I got some medicine, felt relieved and went home.","If you do not take care of your body, you will get sick."],
["Japan has four seasons.","Spring is warm, summer is hot, autumn is cool and winter is cold.","In summer vacation I go to the sea, and in winter vacation I go to see the snow.","The heavy snow of Hokkaido is famous."],
["Every night I study kanji.","I have a lot of homework, so I am going to the library.","The exam is next week.","Think about the question carefully, then write the answer.","If you practise, you will surely be in time."],
["This morning I got up early and took the subway.","Let us stop at the red light at the intersection.","The limited express is convenient, but the fare is expensive.","I missed the last train, so I went to the taxi stand.","When you get off, please do not forget your luggage."],
["My family is my parents, my older brother, my older sister and my younger brother.","My older brother is a bank clerk, and my older sister is a doctor.","My younger brother likes puppies.","The whole family goes to the conveyor-belt sushi.","My parents are well."],
["I went travelling to Kyoto City.","I took lots of photos at the inn.","The scenery was beautiful and it felt good.","The temples were famous too.","Many tourists from around the world had come."]
];

/* new stories: [Japanese with [word] markers, Indonesian, English] */
KR.data.stories.push(
{t:"A restaurant on the weekend",ti:"Restoran di akhir pekan",s:[
["[週末]は[家族]とレストランへいきました。","Akhir pekan saya pergi ke restoran bersama keluarga.","On the weekend I went to a restaurant with my family."],
["[子供]は[野菜]がすきではありません。","Anak-anak tidak suka sayuran.","The children do not like vegetables."],
["[肉]と[ご飯]を[注文]しました。","Kami memesan daging dan nasi.","We ordered meat and rice."],
["[お茶]は[冷たい]のにしました。","Untuk teh, saya pilih yang dingin.","I chose cold tea."],
["[会計]をおねがいします。","Tolong tagihannya.","The bill, please."],
["[現金]ではらいました。","Saya membayar dengan uang tunai.","I paid in cash."],
["[忘れ物]をしないでくださいね。","Jangan sampai ada barang tertinggal, ya.","Please do not leave anything behind."]]},
{t:"A tiring week",ti:"Pekan yang melelahkan",s:[
["[今週]はとてもいそがしかったです。","Pekan ini sangat sibuk.","This week was very busy."],
["[毎晩]、[疲れて|つかれて|疲れる]すぐにねました。","Setiap malam saya lelah dan langsung tidur.","Every night I was tired and went straight to bed."],
["[今朝]は[頭痛]がして、[薬]をのみました。","Pagi ini kepala saya sakit, jadi saya minum obat.","This morning I had a headache, so I took medicine."],
["[体]が[冷えて|ひえて|冷える]いたのかもしれません。","Mungkin tubuh saya kedinginan.","Maybe my body had gotten cold."],
["[週末]はゆっくりやすみます。","Akhir pekan saya akan istirahat dengan santai.","On the weekend I will rest slowly."],
["[忘年会]にもいきません。","Pesta akhir tahun pun saya tidak datang.","I am not going to the year-end party either."],
["[元気|げんき|元気な]になったら、またがんばります。","Kalau sudah sehat lagi, saya akan berusaha lagi.","When I am well again, I will do my best again."]]}
);

/* Japanese story titles, same order as the stories. {漢字|かんじ} is furigana. */
KR.data.storyJa = ["{私|わたし}の{町|まち}","{台所|だいどころ}で","{病院|びょういん}で","{日本|にほん}の{四季|しき}","{勉強|べんきょう}の{週|しゅう}","{電車|でんしゃ}で{行|い}く","{私|わたし}の{家族|かぞく}","{京都|きょうと}への{旅|たび}","{週末|しゅうまつ}の レストラン","つかれた{一週間|いっしゅうかん}"];
