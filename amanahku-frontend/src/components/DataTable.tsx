import React, { ReactNode } from 'react'
import { View } from 'react-native'
import { COLORS as C } from '../constants/theme'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { Item, T } from './ui'

export interface Col<R> { h: string; r: (row: R) => ReactNode; right?: boolean; flex?: number; muted?: boolean; role?: 'title' | 'sub' | 'badge' | 'actions' }
const cell = (v: ReactNode, o: { bold?: boolean; muted?: boolean }) => (typeof v === 'string' || typeof v === 'number' ? <T size={13} b={o.bold} mut={o.muted}>{v}</T> : v)

/** Layar lebar: tabel. HP: satu kartu per baris (judul/sub/badge/aksi ditentukan lewat `role`). */
export function DataTable<R>({ cols, rows, empty = 'Belum ada data untuk ditampilkan.' }: { cols: Col<R>[]; rows: R[]; empty?: string }) {
  const { isWide } = useBreakpoint()
  if (!rows.length) return <T mut style={{ textAlign: 'center', padding: 28 }}>{empty}</T>
  if (isWide) {
    return (
      <View style={{ borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
        <View style={{ flexDirection: 'row', backgroundColor: '#f1f4f9', paddingVertical: 11, paddingHorizontal: 16 }}>
          {cols.map((c) => <View key={c.h} style={{ flex: c.flex ?? 1, alignItems: c.right ? 'flex-end' : 'flex-start', paddingRight: c.right && c.role !== 'actions' ? 28 : 8 }}><T mut size={12}>{c.h}</T></View>)}
        </View>
        {rows.map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 16, borderTopWidth: 1, borderColor: C.line, backgroundColor: '#fff' }}>
            {cols.map((c) => (
              <View key={c.h} style={{ flex: c.flex ?? 1, alignItems: c.right ? 'flex-end' : 'flex-start', paddingRight: c.right && c.role !== 'actions' ? 28 : 8 }}>
                {c.role === 'actions' ? <View style={{ flexDirection: 'row', gap: 6 }}>{c.r(row)}</View> : cell(c.r(row), { bold: c.role === 'title', muted: c.muted })}
              </View>
            ))}
          </View>
        ))}
      </View>
    )
  }
  const by = (role: NonNullable<Col<R>['role']>) => cols.find((c) => c.role === role)
  const [title, sub, badge, actions] = [by('title'), by('sub'), by('badge'), by('actions')]
  return (
    <View style={{ gap: 10 }}>
      {rows.map((row, i) => (
        <Item key={i} title={title ? title.r(row) : ''} sub={sub?.r(row)} badge={badge?.r(row)} rows={cols.filter((c) => !c.role).map((c): [string, ReactNode] => [c.h, c.r(row)])}>
          {actions ? <View style={{ flexDirection: 'row', gap: 6 }}>{actions.r(row)}</View> : null}
        </Item>
      ))}
    </View>
  )
}
