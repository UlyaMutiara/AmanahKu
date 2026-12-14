import React, { Children, createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, TextProps, TextStyle, View, ViewStyle } from 'react-native'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, Info, X } from 'lucide-react-native'
import type { LucideIcon } from 'lucide-react-native'
import { COLORS as C, FONT } from '../constants/theme'
import { useBreakpoint } from '../hooks/useBreakpoint'

/* ---------- tipografi ---------- */
type TProps = TextProps & { mut?: boolean; b?: boolean; h?: boolean; size?: number; color?: string }
export const T = ({ style, mut, b, h, size = 14, color, children, ...p }: TProps) => (
  <Text {...p} style={[{ color: color ?? (mut ? C.mut : C.ink), fontSize: size, fontFamily: h ? FONT.head : b ? FONT.semi : FONT.reg, fontWeight: 'normal' } as TextStyle, style]}>{children}</Text>
)
export const H = ({ children, size = 24, style }: { children: ReactNode; size?: number; style?: StyleProp<TextStyle> }) => (
  <T h size={size} style={[{ marginBottom: 4 }, style]}>{children}</T>
)

/* ---------- layout ---------- */
export function Screen({ children }: { children: ReactNode }) {
  const { isWide } = useBreakpoint()
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: isWide ? 28 : 16, gap: 20, width: '100%', maxWidth: isWide ? 1240 : 720, alignSelf: 'center', paddingBottom: 56 }}>
      {children}
    </ScrollView>
  )
}
export const Card = ({ title, sub, right, children, style }: { title?: string; sub?: string; right?: ReactNode; children?: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 20 }, style]}>
    {(title || right) && (
      <View style={{ marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}><T h size={16}>{title}</T>{sub ? <T mut size={12.5} style={{ marginTop: 2 }}>{sub}</T> : null}</View>{right}
      </View>
    )}
    {children}
  </View>
)
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, style]}>{children}</View>
)
/** Kolom berdampingan di layar lebar, bertumpuk di HP. */
export function Split({ children, ratios }: { children: ReactNode; ratios?: number[] }) {
  const { isWide } = useBreakpoint()
  return (
    <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 20, alignItems: 'flex-start' }}>
      {Children.toArray(children).map((k, i) => <View key={i} style={isWide ? { flex: ratios?.[i] ?? 1, minWidth: 0 } : { width: '100%' }}>{k}</View>)}
    </View>
  )
}
export const PageHead = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
    <View style={{ flexShrink: 1, flexGrow: 1, flexBasis: 300 }}><H>{title}</H>{sub ? <T mut size={13.5}>{sub}</T> : null}</View>{right}
  </View>
)

/* ---------- ikon & lencana ---------- */
export type Tone = 'blue' | 'green' | 'gold' | 'red'
const TONE: Record<Tone, [string, string]> = { blue: [C.blueSoft, C.blue], green: [C.okSoft, C.ok], gold: [C.goldSoft, '#b8891a'], red: [C.redSoft, C.red] }
export const IconBox = ({ icon: I, tone = 'blue', size = 38, dark }: { icon: LucideIcon; tone?: Tone; size?: number; dark?: boolean }) => (
  <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: dark ? C.navy : TONE[tone][0], alignItems: 'center', justifyContent: 'center' }}>
    <I size={size * 0.5} color={dark ? '#fff' : TONE[tone][1]} strokeWidth={2} />
  </View>
)
const BADGE = { ok: [C.okSoft, C.ok], warn: [C.goldSoft, C.goldInk], bad: [C.redSoft, C.red], blue: [C.blueSoft, C.blue], gray: ['#eceff4', C.mut] } as const
export const Badge = ({ tone = 'gray', children }: { tone?: keyof typeof BADGE; children: ReactNode }) => (
  <View style={{ backgroundColor: BADGE[tone][0], paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, alignSelf: 'flex-start' }}>
    <T size={11.5} b color={BADGE[tone][1]}>{children}</T>
  </View>
)
export type StatItem = { icon: LucideIcon; tone?: Tone; tag?: string; tagTone?: 'mut' | 'green' | 'gold' | 'red'; label: string; value: string }
const TAG = { mut: C.mut, green: C.ok, gold: C.goldInk, red: C.red }
export function Stats({ items }: { items: StatItem[] }) {
  const { isWide } = useBreakpoint()
  const basis = isWide ? (items.length === 3 ? '31%' : '23%') : '46%'
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      {items.map((s, i) => (
        <View key={i} style={{ flexGrow: 1, flexBasis: basis, minWidth: 150, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 16, gap: 10 }}>
          <Row style={{ alignItems: 'flex-start' }}><IconBox icon={s.icon} tone={s.tone} />{s.tag ? <T size={11.5} b color={TAG[s.tagTone ?? 'mut']} style={{ flexShrink: 1, textAlign: 'right' }}>{s.tag}</T> : null}</Row>
          <View><T mut size={12.5}>{s.label}</T><T h size={20} style={{ marginTop: 2 }}>{s.value}</T></View>
        </View>
      ))}
    </View>
  )
}
export const Note = ({ children, blue, icon: I = Info }: { children: ReactNode; blue?: boolean; icon?: LucideIcon }) => (
  <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: blue ? C.blueSoft : '#f1f3f8', padding: 12, borderRadius: 8 }}>
    <I size={15} color={blue ? C.blue : C.mut} style={{ marginTop: 1 }} /><T size={12.5} color={blue ? '#1c3a63' : C.mut} style={{ flex: 1, lineHeight: 18 }}>{children}</T>
  </View>
)

/* ---------- tombol & input ---------- */
type BtnProps = { children: ReactNode; onPress?: () => void; kind?: 'dark' | 'gold' | 'line' | 'danger'; small?: boolean; disabled?: boolean; icon?: LucideIcon; iconColor?: string; iconRight?: LucideIcon; style?: StyleProp<ViewStyle> }
export function Btn({ children, onPress, kind = 'dark', small, disabled, icon: I, iconColor, iconRight: R, style }: BtnProps) {
  const bg = { dark: C.navy, gold: C.gold, line: '#fff', danger: C.red }[kind], fg = kind === 'dark' || kind === 'danger' ? '#fff' : C.navy
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [{
      backgroundColor: bg, borderRadius: 8, minHeight: small ? 32 : 44, paddingHorizontal: small ? 12 : 18, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: kind === 'line' ? '#d5dbe8' : bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
    }, style]}>
      {I ? <I size={small ? 14 : 16} color={iconColor ?? fg} /> : null}
      <T b size={small ? 12 : 14} color={fg}>{children}</T>
      {R ? <R size={16} color={fg} /> : null}
    </Pressable>
  )
}
type FieldProps = TextInputProps & { inputRef?: React.Ref<TextInput>; label?: string; hint?: string; secure?: boolean; icon?: LucideIcon; prefix?: string; boxStyle?: StyleProp<ViewStyle>; error?: boolean }
export function Field({ label, hint, secure, icon: I, prefix, boxStyle, error, style, inputRef, ...p }: FieldProps) {
  const [show, setShow] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      {label ? <T b size={13.5}>{label}</T> : null}
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderWidth: 1, borderColor: error ? C.red : '#b9c3de', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#fff' }, boxStyle]}>
        {I ? <I size={16} color={C.mut} /> : null}{prefix ? <T mut>{prefix}</T> : null}
        <TextInput {...p} ref={inputRef} secureTextEntry={secure && !show} placeholderTextColor="#9aa4b5"
          style={[{ flex: 1, minWidth: 0, paddingVertical: 10, color: C.ink, fontSize: 14, fontFamily: FONT.reg, outlineStyle: 'none' } as TextStyle, style]} />
        {secure ? <Pressable onPress={() => setShow(!show)} accessibilityLabel="Tampilkan kata sandi" hitSlop={8}>{show ? <EyeOff size={17} color={C.mut} /> : <Eye size={17} color={C.mut} />}</Pressable> : null}
      </View>
      {hint ? <T mut size={12}>{hint}</T> : null}
    </View>
  )
}
export const Checkbox = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <Pressable onPress={() => onChange(!checked)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <View style={{ width: 16, height: 16, borderRadius: 3, borderWidth: 1.5, borderColor: checked ? C.navy : '#8a94a6', backgroundColor: checked ? C.navy : '#fff', alignItems: 'center', justifyContent: 'center' }}>
      {checked ? <Check size={11} color="#fff" strokeWidth={3} /> : null}</View>
    <T size={13}>{label}</T>
  </Pressable>
)
export type Opt = { value: string; label: string }
export const toOpts = (a: readonly string[]): Opt[] => a.map((v) => ({ value: v, label: v }))
export function Select({ value, options, onChange, width, title = 'Pilih' }: { value: string; options: Opt[]; onChange: (v: string) => void; width?: number; title?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={{ height: 44, width, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderWidth: 1, borderColor: '#cfd6e4', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#fff' }}>
        <T size={13.5} numberOfLines={1} style={{ flexShrink: 1 }}>{options.find((o) => o.value === value)?.label ?? value}</T><ChevronDown size={16} color={C.mut} />
      </Pressable>
      <AppModal visible={open} onClose={() => setOpen(false)} title={title} width={360}>
        {options.map((o) => (
          <Pressable key={o.value} onPress={() => { onChange(o.value); setOpen(false) }} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 8, backgroundColor: o.value === value ? C.blueSoft : '#fff' }}>
            <T b={o.value === value}>{o.label}</T>{o.value === value ? <Check size={16} color={C.navy} /> : null}
          </Pressable>
        ))}
      </AppModal>
    </>
  )
}

/* ---------- modal, toast, data ---------- */
export function AppModal({ visible, onClose, title, children, width = 520 }: { visible: boolean; onClose: () => void; title: string; children: ReactNode; width?: number }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(7,19,38,.55)', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
        <Pressable onPress={() => {}} style={{ width: '100%', maxWidth: width, maxHeight: '88%', backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden' }}>
          <Row style={{ padding: 18, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.line }}><T h size={17}>{title}</T>
            <Pressable onPress={onClose} accessibilityLabel="Tutup" hitSlop={10}><X size={20} color={C.mut} /></Pressable></Row>
          <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
export const KV = ({ rows }: { rows: [string, ReactNode][] }) => (
  <View style={{ gap: 10 }}>{rows.map(([k, v]) => (
    <Row key={k} style={{ alignItems: 'flex-start' }}><T mut size={13}>{k}</T><View style={{ flexShrink: 1, alignItems: 'flex-end' }}>{typeof v === 'string' ? <T b size={13} style={{ textAlign: 'right' }}>{v}</T> : v}</View></Row>
  ))}</View>
)
const ToastCtx = createContext<(m: string, tone?: 'ok' | 'err') => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ m: string; tone: 'ok' | 'err' } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const show = useCallback((m: string, tone: 'ok' | 'err' = 'ok') => { setT({ m, tone }); clearTimeout(timer.current); timer.current = setTimeout(() => setT(null), 3200) }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {t ? <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: 84, alignItems: 'center', zIndex: 9999 }}>
        <View style={{ backgroundColor: t.tone === 'ok' ? C.navy : C.red, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10, maxWidth: 520 }}><T b size={13} color="#fff">{t.m}</T></View></View> : null}
    </ToastCtx.Provider>
  )
}
export const Loading = () => <View style={{ padding: 40 }}><ActivityIndicator color={C.navy} /></View>
export const ErrorBox = ({ children }: { children: ReactNode }) => <View style={{ backgroundColor: C.redSoft, padding: 12, borderRadius: 8 }}><T size={13} color={C.red}>{children}</T></View>
export function Pagination({ page, pageSize, total, onPage, unit }: { page: number; pageSize: number; total: number; onPage: (p: number) => void; unit: string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize)), from = total ? (page - 1) * pageSize + 1 : 0, to = Math.min(total, page * pageSize)
  const start = Math.max(1, Math.min(page - 1, pages - 2)), nums = Array.from({ length: Math.min(3, pages) }, (_, i) => start + i)
  const B = ({ on, dis, children, go }: { on?: boolean; dis?: boolean; children: ReactNode; go: () => void }) => (
    <Pressable disabled={dis} onPress={go} style={{ minWidth: 34, height: 34, paddingHorizontal: 12, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.navy : dis ? '#eef0f5' : '#fff', borderWidth: on ? 0 : 1, borderColor: C.line }}>
      <T size={12.5} b color={on ? '#fff' : dis ? '#a3acbb' : C.ink}>{children}</T></Pressable>
  )
  return (
    <Row style={{ flexWrap: 'wrap', marginTop: 16 }}>
      <T mut size={12.5}>Menampilkan {from}-{to} dari {total.toLocaleString('id-ID')} {unit}</T>
      <Row style={{ gap: 6 }}>
        <B dis={page <= 1} go={() => onPage(page - 1)}><ChevronLeft size={12} color={page <= 1 ? '#a3acbb' : C.ink} /> Sebelumnya</B>
        {nums.map((n) => <B key={n} on={n === page} go={() => onPage(n)}>{n}</B>)}
        <B dis={page >= pages} go={() => onPage(page + 1)}>Berikutnya <ChevronRight size={12} color={page >= pages ? '#a3acbb' : C.ink} /></B>
      </Row>
    </Row>
  )
}

/** Kartu data untuk layar sempit (pengganti baris tabel). */
export const Item = ({ title, sub, badge, rows = [], children }: { title: ReactNode; sub?: ReactNode; badge?: ReactNode; rows?: [string, ReactNode][]; children?: ReactNode }) => (
  <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 16, gap: 8 }}>
    <Row style={{ alignItems: 'flex-start' }}>
      <View style={{ flex: 1 }}>{typeof title === 'string' ? <T b>{title}</T> : title}{sub != null ? (typeof sub === 'string' ? <T mut size={12}>{sub}</T> : sub) : null}</View>{badge}
    </Row>
    {rows.map(([k, v]) => <Row key={k} style={{ alignItems: 'flex-start' }}><T mut size={12.5}>{k}</T><View style={{ flexShrink: 1, alignItems: 'flex-end' }}>{typeof v === 'string' ? <T size={12.5} b style={{ textAlign: 'right' }}>{v}</T> : v}</View></Row>)}
    {children != null ? <Row style={{ justifyContent: 'flex-end', marginTop: 4 }}>{children}</Row> : null}
  </View>
)

/** Pilihan cepat berbentuk pil (dipakai untuk saran penerima). */
export function Chips({ opts, val, set }: { opts: readonly string[]; val: string; set: (v: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {opts.map((o) => (
        <Pressable key={o} onPress={() => set(o)} style={{ paddingHorizontal: 14, height: 34, borderRadius: 99, justifyContent: 'center', borderWidth: 1, borderColor: val === o ? C.navy : C.line, backgroundColor: val === o ? C.navy : '#fff' }}>
          <T b size={12.5} color={val === o ? '#fff' : C.ink}>{o}</T></Pressable>))}
    </ScrollView>
  )
}
