import hljs from 'highlight.js'
import MarkdownIt from 'markdown-it'
import mSub from 'markdown-it-sub'
import mSup from 'markdown-it-sup'
import mIns from 'markdown-it-ins'
import mAbbr from 'markdown-it-abbr'
import mMark from 'markdown-it-mark'
import mEmoji from 'markdown-it-emoji'
import mDeflist from 'markdown-it-deflist'
import mFootnote from 'markdown-it-footnote'
import mTaskLists from 'markdown-it-task-lists'
import mToc from 'markdown-it-table-of-contents'
import mKatex from '@traptitech/markdown-it-katex'
import mMermaid from '@md-reader/markdown-it-mermaid'
import mAlert from '@/plugins/alert'
import mGraphvizBlock from '@/plugins/graphviz-block'
import mMultimdTable from 'markdown-it-multimd-table'
import MD_PLUGINS from '@/config/md-plugins'
import successIcon from '@/images/icon_success.svg'
import copyIcon from '@/images/icon_copy.svg'
import className from '@/config/class-name'
import Ele, { svg } from './ele'
import { escapeHtml } from 'markdown-it/lib/common/utils'

type Plugins = { [p: string]: ((a: MdOptions) => any[]) | any[] }
const PLUGINS: Plugins = {
  Emoji: [mEmoji],
  Sub: [mSub],
  Sup: [mSup],
  Ins: [mIns],
  Abbr: [mAbbr],
  Katex: ({ katexConfig }) => [
    mKatex,
    { throwOnError: katexConfig ? !!katexConfig.throwOnError : false },
  ],
  Mermaid: ({ theme, mermaidConfig }) => {
    let mTheme = mermaidConfig?.theme ?? 'auto'
    if (mTheme === 'auto') {
      mTheme = theme === 'dark' ? 'dark' : 'default'
    }
    return [mMermaid, { theme: mTheme, themeVariables: undefined }]
  },
  Mark: [mMark],
  Deflist: [mDeflist],
  Footnote: [mFootnote],
  TaskLists: [mTaskLists],
  MultimdTable: [
    mMultimdTable,
    { multiline: true, rowspan: true, headerless: true },
  ],
  TOC: ({ tocConfig }) => {
    const min = tocConfig?.minLevel ?? 1
    const max = tocConfig?.maxLevel ?? 6
    const includeLevel: number[] = []
    for (let i = min; i <= max; i++) includeLevel.push(i)
    return [
      mToc,
      { includeLevel: includeLevel.length ? includeLevel : [1, 2, 3, 4, 5, 6] },
    ]
  },
  Alert: [mAlert],
}

export interface MdOptions {
  [key: string]: any
  config?: MarkdownIt.Options
  plugins?: Array<string>
  breaks?: boolean
  linkify?: boolean
  typographer?: boolean
  metadata?: boolean
  linkifyConfig?: { fuzzyLink: boolean; fuzzyEmail: boolean }
}

function initRender(options: MdOptions) {
  const {
    config = {},
    plugins = [...MD_PLUGINS],
    breaks = false,
    linkify = true,
    typographer = true,
    linkifyConfig,
  } = options
  const copyButton = new Ele<HTMLElement>(
    'button',
    {
      className: [className.MD_BUTTON, className.COPY_BTN],
      title: 'Copy',
    },
    [
      svg(copyIcon, { className: 'icon-copy' }),
      svg(successIcon, { className: 'icon-success' }),
    ],
  )

  const md = new MarkdownIt({
    html: true,
    breaks,
    linkify,
    xhtmlOut: true,
    typographer,
    highlight(str: string, language: string) {
      if (language && hljs.getLanguage(language)) {
        try {
          return `<pre class="hljs-pre md-reader__code-block"><code class="hljs" lang="${language}">${
            hljs.highlight(str, { language, ignoreIllegals: true }).value
          }</code>${copyButton.ele.outerHTML}</pre>`
        } catch (err) {
          console.error(err)
          return 'parse error'
        }
      }
      const code = escapeHtml(str)
      return `<pre class="hljs-pre md-reader__code-block"><code class="hljs ${language}">${code}</code>${copyButton.ele.outerHTML}</pre>`
    },
    ...config,
  })

  // parse email
  if (linkify) {
    md.linkify.set({
      fuzzyLink: linkifyConfig ? linkifyConfig.fuzzyLink : true,
      fuzzyEmail: linkifyConfig ? linkifyConfig.fuzzyEmail : true,
    })
  }

  // custom plugins
  plugins.forEach(name => {
    let plugin = PLUGINS[name]
    if (typeof plugin === 'function') {
      plugin = plugin(options)
    }
    plugin && md.use(plugin[0], ...plugin.slice(1))
  })

  if (plugins.includes('Mermaid')) {
    // Install after diagram plugins so Graphviz can override Mermaid fences when
    // the block content is actually DOT syntax.
    md.use(mGraphvizBlock)
  }

  return md
}

// identify & filter frontmatter
const frontmatterRegex = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*\n?/

function splitFrontmatter(content: string): {
  frontmatter: string | null
  body: string
} {
  const match = content.match(frontmatterRegex)
  if (match) {
    return { frontmatter: match[1], body: content.slice(match[0].length) }
  }
  return { frontmatter: null, body: content }
}

// Render a YAML-subset frontmatter block into a definition list.
function renderMetadata(frontmatter: string): string {
  const rows = frontmatter
    .split('\n')
    .map(line => line.replace(/\s+$/, ''))
    .filter(line => line && !/^\s*#/.test(line))
    .map(line => {
      const idx = line.indexOf(':')
      if (idx === -1) return null
      const key = line.slice(0, idx).trim()
      let value = line.slice(idx + 1).trim()
      // strip surrounding quotes
      value = value.replace(/^['"]|['"]$/g, '')
      if (!key) return null
      return `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`
    })
    .filter(Boolean)
    .join('')
  if (!rows) return ''
  return `<dl class="${className.PREFIX}metadata">${rows}</dl>`
}

interface MdRender {
  (code: string, options: MdOptions): string
  md?: MarkdownIt
}
export const mdRender: MdRender = (code, options): string => {
  if (!mdRender.md || options) {
    mdRender.md = initRender(options)
  }
  const { frontmatter, body } = splitFrontmatter(code)
  let html = mdRender.md.render(body)
  if (options && options.metadata && frontmatter) {
    html = renderMetadata(frontmatter) + html
  }
  return html
}

export default initRender
