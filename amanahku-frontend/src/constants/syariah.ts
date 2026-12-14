export const SYARIAH_TABS = ['Dalil Al-Qur’an', 'Hadis Nabi', 'Delapan Asnaf', 'Ketentuan & Tanya Jawab'] as const
export const AYAT = [
  { ref: 'QS. At-Taubah 9:103', tag: 'Kewajiban & Hikmah Zakat',
    arab: 'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَّهُمْ ۗ وَاللَّهُ سَمِيعٌ عَلِيمٌ',
    arti: 'Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan menyucikan mereka, dan mendoalah untuk mereka. Sesungguhnya doa kamu itu (menjadi) ketenteraman jiwa bagi mereka. Dan Allah Maha Mendengar lagi Maha Mengetahui.' },
  { ref: 'QS. At-Taubah 9:60', tag: 'Delapan Golongan Penerima Zakat',
    arab: 'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ ۖ فَرِيضَةً مِّنَ اللَّهِ ۗ وَاللَّهُ عَلِيمٌ حَكِيمٌ',
    arti: 'Sesungguhnya zakat-zakat itu hanyalah untuk orang-orang fakir, orang-orang miskin, pengurus-pengurus zakat, para mualaf yang dibujuk hatinya, untuk (memerdekakan) budak, orang-orang yang berhutang, untuk jalan Allah dan untuk mereka yang sedang dalam perjalanan, sebagai suatu ketetapan yang diwajibkan Allah. Dan Allah Maha Mengetahui lagi Maha Bijaksana.' },
]
export const HADIS = {
  rawi: 'HR. Bukhari & Muslim',
  teks: 'Islam dibangun di atas lima perkara: bersaksi bahwa tidak ada sesembahan yang berhak disembah selain Allah dan bahwa Nabi Muhammad adalah utusan Allah, mendirikan salat, menunaikan zakat, berhaji ke Baitullah, dan berpuasa di bulan Ramadhan.',
  sumber: 'Diriwayatkan dari Abdullah bin Umar radhiyallahu ‘anhuma (Muttafaq ‘alaih).',
}
export const ASNAF = [
  ['Fakir', 'Mereka yang hampir tidak punya apa-apa sehingga tidak mampu memenuhi kebutuhan pokok.'],
  ['Miskin', 'Orang yang memiliki harta atau penghasilan, namun belum mencukupi kebutuhan dasar.'],
  ['Amil', 'Pihak yang bertugas menghimpun, mengelola, dan mendistribusikan zakat.'],
  ['Mualaf', 'Orang yang baru masuk Islam dan membutuhkan penguatan iman serta dukungan sosial.'],
  ['Riqab', 'Hamba sahaya atau mereka yang terbelenggu dan membutuhkan pembebasan.'],
  ['Gharimin', 'Orang yang terlilit utang untuk kebutuhan hidup yang halal dan mendesak.'],
  ['Fi Sabilillah', 'Mereka yang berjuang di jalan Allah melalui dakwah, pendidikan, dan kemaslahatan umat.'],
  ['Ibnu Sabil', 'Musafir yang kehabisan bekal dalam perjalanan yang bukan untuk maksiat.'],
] as const
export const FAQ = [
  ['Kapan Zakat Maal Wajib Ditunaikan?', 'Zakat Maal wajib ditunaikan ketika harta milik penuh telah mencapai nisab (setara 85 gram emas) dan telah dimiliki selama satu tahun hijriah (haul), dengan kadar sebesar 2,5%.'],
  ['Apa Perbedaan Infak dan Sedekah?', 'Infak umumnya berkaitan dengan pengeluaran harta untuk kebaikan, sedangkan sedekah lebih luas: mencakup harta, tenaga, ilmu, dan perbuatan baik lainnya. Keduanya tidak terikat nisab dan haul.'],
] as const
