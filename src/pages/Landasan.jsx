import { useState } from 'react'

const TABS = ['Dalil Al-Qur’an', 'Hadis Nabi', 'Delapan Asnaf', 'Ketentuan & Tanya Jawab']
const ASNAF = [
  ['Fakir', 'Mereka yang hampir tidak punya apa-apa sehingga tidak mampu memenuhi kebutuhan pokok.'],
  ['Miskin', 'Orang yang memiliki harta atau penghasilan, namun belum mencukupi kebutuhan dasar.'],
  ['Amil', 'Pihak yang bertugas menghimpun, mengelola, dan mendistribusikan zakat.'],
  ['Mualaf', 'Orang yang baru masuk Islam dan membutuhkan penguatan iman serta dukungan sosial.'],
  ['Riqab', 'Hamba sahaya atau mereka yang terbelenggu dan membutuhkan pembebasan.'],
  ['Gharimin', 'Orang yang terlilit utang untuk kebutuhan hidup yang halal dan mendesak.'],
  ['Fi Sabilillah', 'Mereka yang berjuang di jalan Allah melalui dakwah, pendidikan, dan kemaslahatan umat.'],
  ['Ibnu Sabil', 'Musafir yang kehabisan bekal dalam perjalanan yang bukan untuk maksiat.'],
]
const FAQ = [
  ['Kapan Zakat Maal Wajib Ditunaikan?', 'Zakat Maal wajib ditunaikan ketika harta milik penuh telah mencapai nisab (setara 85 gram emas) dan telah dimiliki selama satu tahun hijriah (haul), dengan kadar sebesar 2,5%.'],
  ['Apa Perbedaan Infak dan Sedekah?', 'Infak umumnya berkaitan dengan pengeluaran harta untuk kebaikan, sedangkan sedekah lebih luas: mencakup harta, tenaga, ilmu, dan perbuatan baik lainnya. Keduanya tidak terikat nisab dan haul.'],
]
const Ayat = ({ ref_, tag, ar, id }) => (
  <div className="card ayat"><div className="row-between"><span className="chip blue">{ref_}</span><small className="muted">{tag}</small></div>
    <p className="arab" dir="rtl" lang="ar">{ar}</p><p className="terj">“{id}”</p></div>
)

export default function Landasan() {
  const [tab, setTab] = useState(0); const [open, setOpen] = useState(0)
  return (
    <>
      <div className="banner"><span className="pill">Pedoman Pengelolaan Zakat &amp; Donasi</span><h2>Landasan Syariah</h2>
        <p>Seluruh penghimpunan, pengelolaan, dan penyaluran dana pada platform AmanahKu berpedoman pada Al-Qur’an, Hadis sahih, serta ketentuan fikih zakat yang terverifikasi.</p></div>
      <div className="tabs">{TABS.map((t, i) => <button key={t} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{t}</button>)}</div>

      {tab === 0 && <>
        <h3 className="sec">Dalil Al-Qur’an</h3>
        <Ayat ref_="QS. At-Taubah 9:103" tag="Kewajiban & Hikmah Zakat"
          ar="خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَّهُمْ ۗ وَاللَّهُ سَمِيعٌ عَلِيمٌ"
          id="Ambillah zakat dari sebagian harta mereka, dengan zakat itu kamu membersihkan dan menyucikan mereka, dan mendoalah untuk mereka. Sesungguhnya doa kamu itu (menjadi) ketenteraman jiwa bagi mereka. Dan Allah Maha Mendengar lagi Maha Mengetahui." />
        <Ayat ref_="QS. At-Taubah 9:60" tag="Delapan Golongan Penerima Zakat"
          ar="إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ ۖ فَرِيضَةً مِّنَ اللَّهِ ۗ وَاللَّهُ عَلِيمٌ حَكِيمٌ"
          id="Sesungguhnya zakat-zakat itu hanyalah untuk orang-orang fakir, orang-orang miskin, pengurus-pengurus zakat, para mualaf yang dibujuk hatinya, untuk (memerdekakan) budak, orang-orang yang berhutang, untuk jalan Allah dan untuk mereka yang sedang dalam perjalanan, sebagai suatu ketetapan yang diwajibkan Allah. Dan Allah Maha Mengetahui lagi Maha Bijaksana." />
      </>}
      {tab === 1 && <>
        <h3 className="sec">Hadis Nabi Muhammad SAW</h3>
        <div className="card ayat"><span className="chip blue">HR. Bukhari &amp; Muslim</span>
          <p className="terj">“Islam dibangun di atas lima perkara: bersaksi bahwa tidak ada sesembahan yang berhak disembah selain Allah dan bahwa Nabi Muhammad adalah utusan Allah, mendirikan salat, menunaikan zakat, berhaji ke Baitullah, dan berpuasa di bulan Ramadhan.”</p>
          <small className="muted">Diriwayatkan dari Abdullah bin Umar radhiyallahu ‘anhuma (Muttafaq ‘alaih).</small></div>
      </>}
      {tab === 2 && <>
        <h3 className="sec">Delapan Golongan Asnaf</h3><p className="muted">Penerima hak zakat sebagaimana ditetapkan dalam QS. At-Taubah ayat 60.</p>
        <div className="asnaf-grid">{ASNAF.map(([n, d], i) => <div className="card" key={n}><b>{i + 1}. {n}</b><p className="muted">{d}</p></div>)}</div>
      </>}
      {tab === 3 && <>
        <h3 className="sec">Ketentuan Zakat &amp; Materi Tambahan</h3>
        {FAQ.map(([q, a], i) => (
          <div className="card faq" key={q}><button onClick={() => setOpen(open === i ? -1 : i)}><b>{q}</b><span>{open === i ? '⌃' : '⌄'}</span></button>
            {open === i && <p className="muted">{a}</p>}</div>))}
      </>}
    </>
  )
}
