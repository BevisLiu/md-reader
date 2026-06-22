// Font-size levels shown as emojis in the appearance slider (🐝 -> 🐘)
export const FONT_SIZES = [13, 14, 16, 18, 20, 22]
export const FONT_SIZE_EMOJIS = ['🐝', '🐭', '🐰', '🐶', '🐯', '🐘']
export const DEFAULT_FONT_SIZE_LEVEL = 2 // 16px, keep parity with theme default

export type FontFamily = 'default' | 'serif' | 'sans' | 'mono'
export const FONT_FAMILIES: { value: FontFamily; stack: string }[] = [
  { value: 'default', stack: '' },
  {
    value: 'serif',
    stack: `Georgia, Cambria, 'Times New Roman', 'Songti SC', 'SimSun', serif`,
  },
  {
    value: 'sans',
    stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', Helvetica, Arial, sans-serif`,
  },
  {
    value: 'mono',
    stack: `'SF Mono', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, 'Courier New', monospace`,
  },
]

export type CodeScheme = 'light' | 'dark'

export function getFontSizePx(level: number | undefined): number {
  const idx =
    typeof level === 'number' && level >= 0 && level < FONT_SIZES.length
      ? level
      : DEFAULT_FONT_SIZE_LEVEL
  return FONT_SIZES[idx]
}

export function getFontFamilyStack(family: FontFamily | undefined): string {
  const found = FONT_FAMILIES.find(f => f.value === family)
  return found ? found.stack : ''
}
