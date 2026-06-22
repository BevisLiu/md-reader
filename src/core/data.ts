import MD_PLUGINS from '@/config/md-plugins'
import PAGE_THEMES from '@/config/page-themes'
import {
  DEFAULT_FONT_SIZE_LEVEL,
  type FontFamily,
  type CodeScheme,
} from '@/config/appearance'
import i18n from '@/config/i18n'

export interface LinkifyConfig {
  fuzzyLink: boolean
  fuzzyEmail: boolean
}
export interface TocConfig {
  minLevel: number
  maxLevel: number
}
export interface KatexConfig {
  throwOnError: boolean
}
export interface MermaidConfig {
  theme: 'default' | 'dark' | 'auto'
}
export interface Account {
  email?: string
}

export interface Data {
  enable?: boolean
  refresh?: boolean
  language?: string
  centered?: boolean
  mdPlugins?: typeof MD_PLUGINS
  pageTheme?: typeof PAGE_THEMES[0]
  hiddenSide?: boolean

  // markdown options
  breaks?: boolean
  linkify?: boolean
  typographer?: boolean
  metadata?: boolean

  // plugins
  pluginsEnabled?: boolean
  linkifyConfig?: LinkifyConfig
  tocConfig?: TocConfig
  katexConfig?: KatexConfig
  mermaidConfig?: MermaidConfig

  // appearance
  fontSize?: number
  fontFamily?: FontFamily
  codeThemeLight?: CodeScheme
  codeThemeDark?: CodeScheme
  codeWrap?: boolean

  // settings
  outlineFold?: boolean
  renderFolderPath?: boolean
  renderTxt?: boolean

  // sidebar
  sideTab?: 'files' | 'outline'
  sideWidth?: number

  // account (local placeholder, no remote auth)
  account?: Account
}

export function getDefaultData(mergeData: Data = {}): Data {
  return {
    enable: true,
    refresh: false,
    centered: true,
    hiddenSide: false,
    language: i18n().locale,
    mdPlugins: [...MD_PLUGINS],
    pageTheme: PAGE_THEMES[0],

    breaks: false,
    linkify: true,
    typographer: true,
    metadata: false,

    pluginsEnabled: true,
    linkifyConfig: { fuzzyLink: true, fuzzyEmail: true },
    tocConfig: { minLevel: 1, maxLevel: 6 },
    katexConfig: { throwOnError: false },
    mermaidConfig: { theme: 'auto' },

    fontSize: DEFAULT_FONT_SIZE_LEVEL,
    fontFamily: 'default',
    codeThemeLight: 'light',
    codeThemeDark: 'dark',
    codeWrap: false,

    outlineFold: false,
    renderFolderPath: true,
    renderTxt: false,

    sideTab: 'outline',
    sideWidth: 260,

    account: {},
    ...mergeData,
  }
}
