import { Router } from 'express'
import PDFDocument from 'pdfkit'
import { auth } from '../auth.js'
import { audit } from '../audit.js'
import { buildReport, currentPeriod, periodOptions } from '../report.js'
import { JENIS, rp, wrap } from '../util.js'

const r = Router()
r.get('/opsi', auth('bendahara'), wrap((req, res) => res.json({ periode: periodOptions(), default: currentPeriod(), jenis: ['Semua Jenis Dana', ...JENIS] })))
r.get('/agregat', auth('bendahara'), wrap((req, res) => res.json(buildReport(req.query.periode, req.query.jenis))))
r.get('/export', auth('bendahara'), wrap((req, res) => {
  const rep = buildReport(req.query.periode, req.query.jenis), pdf = req.query.format === 'pdf'
  audit(req, req.user, pdf ? 'Export Laporan PDF' : 'Export Laporan Excel', 'Laporan Agregat')
  if (pdf) {
    res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', 'attachment; filename="laporan-agregat.pdf"')
    const doc = new PDFDocument({ margin: 48 }); doc.pipe(res)
    doc.fontSize(18).text('Laporan Keuangan Agregat AmanahKu'); doc.fontSize(10).fillColor('#666').text(`${rep.periodeLabel} · ${rep.jenis}`).moveDown()
    doc.fillColor('#000').fontSize(11)
    ;[['Total Penerimaan', rep.stats.penerimaan], ['Total Penyaluran', rep.stats.penyaluran], ['Saldo Dana', rep.stats.saldo]].forEach(([k, v]) => doc.text(`${k}: ${rp(v)}`))
    doc.text(`Jumlah Transaksi Terverifikasi: ${rep.stats.transaksi}`).moveDown().fontSize(13).text('Rekapitulasi').fontSize(10).moveDown(0.5)
    rep.rekap.forEach((x) => doc.text(`${x.jenis}   Penerimaan ${rp(x.terima)}   Penyaluran ${rp(x.salur)}   Saldo ${rp(x.terima - x.salur)}`))
    doc.moveDown().fontSize(13).text('Penyaluran per Kategori Asnaf').fontSize(10).moveDown(0.5)
    rep.asnaf.forEach((x) => doc.text(`${x.nama}: ${rp(x.nominal)} (${x.persen}%)`))
    return doc.end()
  }
  const rows = [['Periode', 'Jenis Dana', 'Total Penerimaan', 'Total Penyaluran', 'Saldo'], ...rep.rekap.map((x) => [rep.periodeLabel, x.jenis, x.terima, x.salur, x.terima - x.salur])]
  res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', 'attachment; filename="laporan-agregat.csv"')
  res.send('\ufeff' + rows.map((c) => c.map((v) => `"${v}"`).join(',')).join('\r\n'))
}))
export default r
