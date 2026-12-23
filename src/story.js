// Hikâye verisi: karakterler, görevler, diyaloglar. Oyunun metnini değiştirmek için bu dosya yeter.
export const PEOPLE = {
  defne: { name: 'Defne', coat: '#d9a441', hair: '#3a221a', skin: '#e3b08c', long: true },
  rifat: { name: 'Rıfat Kaptan', coat: '#27404f', hair: '#e8e4da', skin: '#cf9a78', cap: '#f0eadc', beard: true },
  nermin: { name: 'Nermin', coat: '#8c3f57', hair: '#6d6a68', skin: '#e2b698', long: true },
  salih: { name: 'Salih Usta', coat: '#5b6b3a', hair: '#1e1a18', skin: '#b98260', beard: true },
  radyo: { name: 'Telsizdeki ses', coat: '#22282a', hair: '#22282a', skin: '#8fb5ae' },
};
export const POS = {
  start: [900, 1425], rifat: [938, 1330], nermin: [985, 865], salih: [612, 440],
  radio: [380, 862], tower: [1440, 480],
};
export const SHARDS = [
  { x: 1090, y: 385, place: 'okul', text: 'Mercek parçası okulun bahçesinde. Duvardaki saat 19.40’ta durmuş. Altına tebeşirle yazılmış: “Telsizci Ekrem hep o dakikadan yayın yapar.”' },
  { x: 1500, y: 965, place: 'batık', text: 'Parça, batık teknenin pruvasına sıkışmış. Teknedeki yolcu listesinde kırk isim var. Hepsinin yanında aynı not duruyor: “Karaya çıkmadı.”' },
  { x: 712, y: 548, place: 'kuyu', text: 'Parça kuyunun kenarında. Yanında ıslak bir çocuk eldiveni var. Dipliler buraya kadar gelmiş ama hiçbir kapıyı zorlamamış.' },
];
export const STEPS = [
  { id: 'rifat', day: 1, goal: 'İskeledeki kaptanla konuş', at: 'rifat' },
  { id: 'nermin', day: 1, goal: 'Meydandaki kahvede Nermin’i bul', at: 'nermin' },
  { id: 'oil', day: 1, goal: 'Üç teneke gaz topla', count: 3 },
  { id: 'lamps', day: 1, goal: 'İki sokak lambası yak', count: 2 },
  { id: 'dusk1', day: 1, goal: 'Hazır olunca Nermin’e dön', at: 'nermin' },
  { id: 'night1', day: 1, goal: 'Sabaha kadar dayan', night: 45, max: 4, speed: 80 },
  { id: 'salih', day: 2, goal: 'Değirmende Salih Usta’yla konuş', at: 'salih' },
  { id: 'lens', day: 2, goal: 'Merceğin üç parçasını bul', count: 3 },
  { id: 'radio', day: 2, goal: 'Batıdaki telsiz evine git', at: 'radio' },
  { id: 'dusk2', day: 2, goal: 'Duyduklarını Nermin’e anlat', at: 'nermin' },
  { id: 'night2', day: 2, goal: 'Sabaha kadar dayan', night: 60, max: 6, speed: 94 },
  { id: 'confront', day: 3, goal: 'Rıfat Kaptan’la yüzleş', at: 'rifat' },
  { id: 'tower', day: 3, goal: 'Merceği deniz fenerine tak', at: 'tower' },
  { id: 'night3', day: 3, goal: 'Fenerin yanında kal, çarkı çevir', final: 38, max: 7, speed: 98, at: 'tower' },
];
export const TALK = {
  rifat: [
    ['rifat', 'Hoş geldin demek isterdim. Bu iskeleye inen herkese aynı şeyi söylüyorum: vapur seni geri götürmez.'],
    ['defne', 'Bir saatlik iş için geldim. Akşam vapuruyla döneceğim.'],
    ['rifat', 'Akşam vapuru kalkar, sise girer, sabah yine buraya yanaşır. On bir yıldır böyle. Kahveye git, Nermin’i bul. Hava kararmadan.'],
  ],
  nermin: [
    ['nermin', 'Yeni gelen sensin demek. Otur diyeceğim ama vakit yok. Güneş batınca denizden Dipliler çıkar.'],
    ['defne', 'Dipliler mi?'],
    ['nermin', 'Yağmurlukları ıslak, yüzleri yok. Dokundukları insan sise karışıyor. Işığa yaklaşamazlar. Üç teneke gaz bul, lambaları yakalım.'],
  ],
  oilDone: [['defne', 'Üç teneke tamam. Lambaların yanına gidip yakabilirim. Yaktığım lambanın çevresi bu gece güvenli olacak.']],
  lampsDone: [['defne', 'Lambalar yanıyor. Biraz daha gaz bulursam el fenerime de yeter. Hazır olunca Nermin’e döneyim.']],
  dusk1: [
    ['nermin', 'Lambanın altında dur. Çevresinde Dipli toplanırsa gaz çabuk biter, o zaman başka lambaya koş.'],
    ['nermin', 'Sıkışırsan el fenerini kaldır. Onları iter ama gazı da yer.'],
  ],
  salih: [
    ['defne', 'Gece birini gördüm. Işığın kenarında durdu ve sadece baktı. Saldırmadı.'],
    ['salih', 'Ben de gördüm onu. Bak, fener kulesinin merceği kırık. O fener yansa belki vapur sisten çıkar.'],
    ['salih', 'Mercek üç parça. Biri okulda, biri doğudaki batıkta, biri de kuyunun orada. Getirirsen birleştiririm.'],
  ],
  lensDone: [
    ['defne', 'Üç parça da bende. Birbirine kilitleniyor, usta gerek kalmadı.'],
    ['defne', 'Okuldaki yazı aklımdan çıkmıyor. Telsizci “o dakikadan” yayın yaparmış. Telsiz evine bakmalıyım.'],
  ],
  radio: [
    ['radyo', '…burası Kırkdalga vapuru. Saat 19.40. Fener sönük, kıyıyı göremiyoruz. Kırk yolcumuz var. Fener neden yanmıyor?'],
    ['radyo', '…duyan varsa bir ışık yaksın. Eve gelmek istiyoruz.'],
    ['defne', 'Kırk yolcu. Batıktaki listede de kırk isim vardı. Dipliler onlar.'],
  ],
  dusk2: [
    ['defne', 'Dipliler canavar değil Nermin. On bir yıl önce batan vapurun yolcuları. Hâlâ karaya çıkmaya çalışıyorlar.'],
    ['nermin', 'Kocam o vapurdaydı. O gece feneri yakması gereken kişi Rıfat’tı.'],
    ['nermin', 'Sis iniyor. Bu gece sayıları daha çok. Sabaha çık, sonra iskeleye gideriz.'],
  ],
  confront: [
    ['defne', 'O gece fener neden yanmadı Kaptan?'],
    ['rifat', 'Uyuyakaldım. Yirmi dakika. Uyandığımda deniz çoktan susmuştu.'],
    ['rifat', 'Merceği ben kırdım. Yanmasını da görmeye dayanamadım. Al, kulenin anahtarı. Bu sefer uyumayacağım.'],
  ],
  tower: [
    ['defne', 'Mercek yerine oturdu. Çark ağır, çevirmem zaman alacak.'],
    ['defne', 'Işığı görünce hepsi buraya gelecek. Kulenin yanından ayrılmamalıyım.'],
  ],
  choice: [
    ['salih', 'Yandı! Vapur düdük çalıyor, iskelede bekliyor. Işığı rotasına tut, sisi yarıp gidersin!'],
    ['defne', 'Dipliler durdu. Hepsi ışığa bakıyor. Ama ışık tek bir yeri aydınlatabiliyor.'],
  ],
};
export const ENDINGS = {
  ferry: { title: 'Akşam vapuru', text: ['Işık vapurun önündeki sisi ikiye böldü. Defne güverteye son anda yetişti ve ada ilk kez arkada küçüldü.', 'Sabah olduğunda şehrin iskelesindeydi. Paltosunun cebinde bir çocuk eldiveni buldu. Hâlâ ıslaktı.', 'Birinci son. Işığın gidebileceği başka bir yer daha vardı.'] },
  home: { title: 'Kırk yolcu', text: ['Defne ışığı açık denize çevirdi. Dipliler tek tek döndü, yağmurluklarındaki su kurudu ve yüzleri geri geldi.', 'Nermin iskelede bir adamın elini tuttu. Rıfat Kaptan kırk ismi yüksek sesle okudu. Hepsi cevap verdi.', 'Saat 19.41 oldu. Sabah vapuru sisin içine girdi ve bu kez geri dönmedi.', 'İkinci son. Herkes eve döndü.'] },
};
