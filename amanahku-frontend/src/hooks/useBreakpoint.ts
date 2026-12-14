import { useWindowDimensions } from 'react-native'
import { BREAKPOINT_WIDE } from '../constants/theme'

export function useBreakpoint() {
  const { width, height } = useWindowDimensions()
  return { width, height, isWide: width >= BREAKPOINT_WIDE }
}
