import type { LucideIcon } from 'lucide-react-native'
import { Building2, ArrowLeftRight, HandHeart, Heart, Landmark, QrCode, Wheat } from 'lucide-react-native'
import { JenisDonasi, MetodeBayar } from '../types'

export const JENIS_DONASI: { nama: JenisDonasi; deskripsi: string; icon: LucideIcon; info: string }[] = [
  { nama: 'Zakat Maal', deskripsi: 'Zakat harta 2,5% sesuai nisab', icon: Landmark, info: 'Kewajiban 2,5% atas harta yang mencapai nisab (85g emas) dan haul 1 tahun.' },
  { nama: 'Zakat Fitrah', deskripsi: 'Kewajiban jiwa Rp50.000/jiwa', icon: Wheat, info: 'Dibayarkan setiap jiwa pada bulan Ramadhan sebelum salat Idulfitri.' },
  { nama: 'Infak', deskripsi: 'Dukungan program pendidikan & sosial', icon: HandHeart, info: 'Dukungan program pendidikan dan sosial, tanpa batas nisab.' },
  { nama: 'Sedekah', deskripsi: 'Berbagi kebaikan kapan saja', icon: Heart, info: 'Berbagi kebaikan kapan saja, sebesar apa pun.' },
]
export const NOMINAL_PRESET = [25000, 50000, 100000, 250000, 500000]
export const METODE_BAYAR: { nama: MetodeBayar; icon: LucideIcon }[] = [
  { nama: 'Virtual Account', icon: Building2 }, { nama: 'Transfer Bank', icon: ArrowLeftRight }, { nama: 'QRIS', icon: QrCode },
]
export const JENIS_LIST: JenisDonasi[] = ['Zakat Maal', 'Zakat Fitrah', 'Infak', 'Sedekah']
export const ASNAF_OPTIONS = ['Fakir', 'Miskin', 'Amil', 'Mualaf', 'Riqab', 'Gharimin', 'Fi Sabilillah', 'Ibnu Sabil', 'Pendidikan', 'Bantuan Sosial']
