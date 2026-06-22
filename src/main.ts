import throttle from 'lodash.throttle'
import Event from '@/core/event'
import storage from '@/core/storage'
import Ele, { svg } from '@/core/ele'
import { initPlugins } from '@/plugins'
import lifecycle from '@/core/lifecycle'
import className from '@/config/class-name'
import type { Theme } from '@/config/page-themes'
import { getDefaultData, type Data } from '@/core/data'
import { mdRender, type MdOptions } from '@/core/markdown'
import {
  getHeads,
  getRawContainer,
  setTheme,
  CONTENT_TYPES,
  darkMediaQuery,
  getMediaQueryTheme,
  toTheme,
  applyAppearance,
  applyCodeScheme,
  MD_FILE_REGEX,
} from '@/shared'
import codeIcon from '@/images/icon_code.svg'
import sideIcon from '@/images/icon_side.svg'
import goTopIcon from '@/images/icon_go_top.svg'
import folderIcon from '@/images/icon_folder.svg'
import outlineIcon from '@/images/icon_outline.svg'
import searchIcon from '@/images/icon_search.svg'
import '@/style/index.less'

function main(data: Data) {
  const configData = getDefaultData(data)
  const actions = {
    reload() {
      window.location.reload()
    },
    updateMdPlugins() {
      reloading = true
      if (mdRaw) {
        contentRender(mdRaw)
        renderSide()
      } else {
        window.location.reload()
      }
      reloading = false
    },
    updatePageTheme(theme: Theme, prevTheme: Theme) {
      setTheme(theme)
      applyCodeScheme(configData)
      renderContentByTheme(theme, prevTheme)
    },
    toggleRefresh(value) {
      clearTimeout(pollingTimer)
      value && polling()
    },
    toggleCentered(value) {
      mdContent.classList.toggle('centered', value)
    },
    toggleSide() {
      onToggleSide()
    },
    updateAppearance() {
      applyAppearance(configData)
    },
    toggleOutlineFold() {
      renderSide()
    },
    updateFolderPath() {
      renderFiles()
    },
    switchSideTab(value: 'files' | 'outline') {
      setActiveTab(value)
    },
    updateSideWidth(value: number) {
      applySideWidth(value)
    },
  }
  chrome.runtime.onMessage.addListener(({ action, data: { key, value } }) => {
    const oldValue = configData[key]
    configData[key] = value
    actions[action]?.(value, oldValue)
  })

  if (!configData.enable || !CONTENT_TYPES.includes(document.contentType)) {
    return
  }

  // ".txt" files are only rendered as Markdown when the option is enabled.
  if (/\.txt$/i.test(window.location.pathname) && !configData.renderTxt) {
    return
  }

  let pollingTimer: number = null
  let reloading: boolean = false
  let mdRaw: string = null
  let isSideHover: boolean = false
  let filesLoaded: boolean = false
  let globalEvent: Event = new Event()

  initPlugins({ event: globalEvent })

  /* init md page */
  setTheme(configData.pageTheme)
  applyAppearance(configData)
  applySideWidth(configData.sideWidth)
  document.body.classList.toggle(
    className.SIDE_COLLAPSED,
    configData.hiddenSide,
  )

  const rawContainer = getRawContainer()
  lifecycle.init(rawContainer)
  mdRaw = rawContainer?.textContent

  /* render content */
  const mdContent = new Ele<HTMLElement>('article', {
    className: `${className.MD_CONTENT} ${
      configData.centered ? 'centered' : ''
    }`,
  })

  const mdRenderer =
    (target: HTMLElement | Ele) =>
    (code: string = '', options?: MdOptions) => {
      const enabled = configData.pluginsEnabled !== false
      target.innerHTML = mdRender(code, {
        theme: toTheme(configData.pageTheme),
        plugins: enabled ? configData.mdPlugins : [],
        breaks: enabled ? !!configData.breaks : false,
        linkify: enabled ? configData.linkify !== false : false,
        typographer: enabled ? configData.typographer !== false : false,
        metadata: !!configData.metadata,
        linkifyConfig: configData.linkifyConfig,
        tocConfig: configData.tocConfig,
        katexConfig: configData.katexConfig,
        mermaidConfig: configData.mermaidConfig,
        ...options,
      })
      globalEvent.emit(
        'contentRendered',
        target instanceof Ele ? target.ele : target,
      )
    }
  const contentRender = mdRenderer(mdContent)
  contentRender(mdRaw)

  mdContent.on(
    'click',
    async e => {
      globalEvent.emit('click', e.target)
    },
    true,
  )

  const mdBody = new Ele<HTMLElement>(
    'main',
    { className: className.MD_BODY },
    mdContent,
  )

  /* render side (directory panel: toolbar + tabs + search + lists) */
  const outlineList = new Ele<HTMLElement>('ul', {
    className: `${className.SIDE_LIST} ${className.MD_SIDE}-outline`,
  })
  const filesList = new Ele<HTMLElement>('ul', {
    className: `${className.SIDE_LIST} ${className.SIDE_FILES}`,
  })

  const filesTabBtn = new Ele<HTMLElement>(
    'button',
    { className: className.SIDE_TAB, title: 'Files', 'data-tab': 'files' },
    svg(folderIcon),
  )
  const outlineTabBtn = new Ele<HTMLElement>(
    'button',
    { className: className.SIDE_TAB, title: 'Outline', 'data-tab': 'outline' },
    svg(outlineIcon),
  )
  const searchTabBtn = new Ele<HTMLElement>(
    'button',
    { className: className.SIDE_TAB, title: 'Search' },
    svg(searchIcon),
  )
  const sideToolbar = new Ele<HTMLElement>(
    'div',
    { className: className.SIDE_TOOLBAR },
    [filesTabBtn, outlineTabBtn, searchTabBtn],
  )

  const searchInput = new Ele<HTMLInputElement>('input', {
    className: className.SIDE_SEARCH_INPUT,
    type: 'search',
    placeholder: 'Search',
  })
  const sideSearch = new Ele<HTMLElement>(
    'div',
    { className: className.SIDE_SEARCH },
    searchInput,
  )

  const sidePanel = new Ele<HTMLElement>(
    'div',
    { className: className.SIDE_PANEL },
    [filesList, outlineList],
  )

  const mdSide = new Ele<HTMLElement>('div', { className: className.MD_SIDE }, [
    sideToolbar,
    sideSearch,
    sidePanel,
  ])

  /* width resizer (drag the right edge) */
  const sideResizer = new Ele<HTMLElement>('div', {
    className: className.SIDE_RESIZER,
    title: 'Drag to resize',
  })
  mdSide.append(sideResizer)
  let resizeStartX = 0
  let resizeStartW = 0
  sideResizer.on('mousedown', e => {
    const me = e as MouseEvent
    me.preventDefault()
    resizeStartX = me.clientX
    resizeStartW =
      mdSide.ele.getBoundingClientRect().width || configData.sideWidth || 260
    document.body.classList.add('md-reader--resizing')
    document.addEventListener('mousemove', onResizeMove)
    document.addEventListener('mouseup', onResizeEnd)
  })
  function onResizeMove(e: MouseEvent) {
    const width = clampSideWidth(resizeStartW + (e.clientX - resizeStartX))
    configData.sideWidth = width
    applySideWidth(width)
  }
  function onResizeEnd() {
    document.body.classList.remove('md-reader--resizing')
    document.removeEventListener('mousemove', onResizeMove)
    document.removeEventListener('mouseup', onResizeEnd)
    chrome.runtime.sendMessage({
      action: 'storage',
      data: { key: 'sideWidth', value: configData.sideWidth },
    })
  }
  function clampSideWidth(w: number): number {
    return Math.max(180, Math.min(640, Math.round(w)))
  }
  function applySideWidth(width?: number) {
    const w = clampSideWidth(width || 260)
    document.documentElement.style.setProperty('--md-side-width', `${w}px`)
  }

  let idCache: { [content: string]: number } = Object.create(null)
  let headElements: HTMLElement[] = []
  let sideLiElements: HTMLElement[] = []
  let df: Ele<DocumentFragment> = null
  let targetIndex: number = null

  mdSide.on('mouseenter', () => {
    isSideHover = true
  })
  mdSide.on('mouseleave', () => {
    isSideHover = false
  })

  filesTabBtn.on('click', () => switchTab('files'))
  outlineTabBtn.on('click', () => switchTab('outline'))
  searchTabBtn.on('click', () => {
    const searching = mdSide.classList.toggle('md-reader__side--searching')
    if (searching) {
      setTimeout(() => (searchInput.ele as HTMLInputElement).focus(), 0)
    } else {
      ;(searchInput.ele as HTMLInputElement).value = ''
      filterList('')
    }
  })
  searchInput.on('input', () =>
    filterList((searchInput.ele as HTMLInputElement).value),
  )

  function switchTab(tab: 'files' | 'outline') {
    chrome.runtime.sendMessage({
      action: 'storage',
      data: { key: 'sideTab', value: tab },
    })
    setActiveTab(tab)
  }

  function setActiveTab(tab: 'files' | 'outline') {
    configData.sideTab = tab
    mdSide.classList.remove(
      'md-reader__side--files',
      'md-reader__side--outline',
    )
    mdSide.classList.add(`md-reader__side--${tab}`)
    filesTabBtn.classList.toggle(className.SIDE_TAB_ACTIVE, tab === 'files')
    outlineTabBtn.classList.toggle(className.SIDE_TAB_ACTIVE, tab === 'outline')
    if (tab === 'files' && !filesLoaded) {
      renderFiles()
    }
    filterList((searchInput.ele as HTMLInputElement).value)
  }

  function filterList(query: string) {
    const q = query.trim().toLowerCase()
    const list = configData.sideTab === 'files' ? filesList : outlineList
    list.queryAll('li').forEach(li => {
      const hit = !q || li.textContent.toLowerCase().includes(q)
      li.style.display = hit ? '' : 'none'
    })
  }

  renderSide()
  setActiveTab(configData.sideTab === 'files' ? 'files' : 'outline')
  document.addEventListener('scroll', throttle(onScroll, 100))

  /* render raw toggle button */
  const rawToggleBtn = new Ele<HTMLElement>(
    'button',
    {
      className: [className.MD_BUTTON, className.CODE_TOGGLE_BTN],
      title: 'Toggle raw',
    },
    svg(codeIcon),
  )
  rawToggleBtn.on('click', () => {
    lifecycle.toggleRaw([mdBody, mdSide])
  })

  /* render side expand button */
  const sideExpandBtn = new Ele<HTMLElement>(
    'button',
    {
      className: [className.MD_BUTTON, className.SIDE_EXPAND_BTN],
      title: 'Expand side',
    },
    svg(sideIcon),
  )
  sideExpandBtn.on('click', () => {
    chrome.runtime.sendMessage({
      action: 'storage',
      data: {
        key: 'hiddenSide',
        value: !configData.hiddenSide,
      },
    })
  })
  function onToggleSide() {
    if (window.innerWidth <= 960) {
      const value = document.body.classList.toggle(className.SIDE_EXPANDED)
      mdBody.off('click', foldSide, true)
      window.removeEventListener('resize', foldSide)
      document.removeEventListener('keydown', foldSide)
      if (value) {
        setTimeout(() => {
          mdBody.on('click', foldSide, { capture: true, once: true })
          window.addEventListener('resize', foldSide, { once: true })
          document.addEventListener('keydown', foldSide, { once: true })
        }, 0)
      }
    } else {
      configData.hiddenSide = document.body.classList.toggle(
        className.SIDE_COLLAPSED,
      )
    }
  }
  function foldSide(e: UIEvent) {
    if (e.type === 'keydown' && (e as KeyboardEvent).code !== 'Escape') {
      return
    }
    document.body.classList.remove(className.SIDE_EXPANDED)
    mdBody.off('click', foldSide, true)
    window.removeEventListener('resize', foldSide)
    document.removeEventListener('keydown', foldSide)
    e.stopPropagation()
    e.preventDefault()
    return false
  }
  /* render go top button */
  const goTopBtn = new Ele<HTMLElement>(
    'button',
    {
      className: [className.MD_BUTTON, className.GO_TOP_BTN],
      title: 'Go top',
    },
    svg(goTopIcon),
  )
  goTopBtn.hide()
  goTopBtn.on('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }))

  const buttonWrap = new Ele<HTMLElement>(
    'div',
    { className: className.BUTTON_WRAP_ELE },
    [sideExpandBtn, rawToggleBtn, goTopBtn],
  )

  /* mount elements */
  lifecycle.mount([buttonWrap, mdBody, mdSide])
  updateAnchorPosition()

  darkMediaQuery.addEventListener('change', (e: MediaQueryListEvent) => {
    if (configData.pageTheme === 'auto') {
      applyCodeScheme(configData)
      renderContentByTheme(
        e.matches ? 'light' : 'dark',
        e.matches ? 'dark' : 'light',
      )
    }
  })

  /* auto refresh */
  if (configData.refresh) {
    polling()
  }

  function polling() {
    void (function watch() {
      clearTimeout(pollingTimer)
      chrome.runtime.sendMessage({ action: 'fetch' }, res => {
        if (res !== undefined) {
          if (mdRaw === undefined || mdRaw === null) {
            if (res) {
              window.location.reload()
              return
            }
          } else if (mdRaw !== res) {
            mdRaw = res
            contentRender(res)
            renderSide()
            /* update raw content */
            setTimeout(() => {
              rawContainer.textContent = res
            }, 0)
          }
        }
        pollingTimer = setTimeout(watch, 500)
      })
    })()
  }

  function renderSide() {
    idCache = Object.create(null)
    headElements = getHeads(mdContent)
    df = new Ele<DocumentFragment>('#document-fragment')
    sideLiElements = headElements.reduce(handleHeadItem, [])
    outlineList.innerHTML = null
    outlineList.append(df)
    if (configData.outlineFold) {
      applyOutlineFold(sideLiElements)
    }
    filterList((searchInput.ele as HTMLInputElement).value)
    setTimeout(onScroll, 0)
  }

  function handleHeadItem(
    eleList: HTMLElement[],
    head: HTMLElement,
  ): HTMLElement[] {
    // keep idempotent: drop any anchor inserted by a previous renderSide pass
    const existingAnchor = head.querySelector(`.${className.HEAD_ANCHOR}`)
    if (existingAnchor) {
      existingAnchor.remove()
    }
    const content = String(head.textContent).trim()
    const encodeContent = getDecodeContent(content)

    head.setAttribute('id', encodeContent)

    const headAnchor = new Ele<HTMLElement>('a', {
      className: className.HEAD_ANCHOR,
      href: `#${encodeContent}`,
    })
    headAnchor.textContent = '#'
    head.insertBefore(headAnchor.ele, head.firstChild)

    const link = new Ele<HTMLElement>('a', {
      title: content,
      href: `#${encodeContent}`,
    })
    link.textContent = content
    const li = new Ele<HTMLElement>('li', {
      className: `${className.MD_SIDE}-${head.tagName.toLowerCase()}`,
    })
    li.ele.dataset.level = head.tagName.slice(1)
    eleList.push(li.ele)
    li.append(link)
    df.append(li.ele)

    return eleList
  }

  // Collapsible outline: a heading folds the deeper headings that follow it.
  function applyOutlineFold(lis: HTMLElement[]) {
    const levelOf = (li: HTMLElement) => Number(li.dataset.level || '1')
    lis.forEach((li, i) => {
      const lvl = levelOf(li)
      const next = lis[i + 1]
      if (!next || levelOf(next) <= lvl) return
      li.classList.add(className.SIDE_FOLDABLE)
      li.style.position = 'relative'
      const caret = new Ele<HTMLElement>('span')
      caret.textContent = '▾'
      caret.setStyle({
        position: 'absolute',
        left: '0.2em',
        top: '0.3em',
        cursor: 'pointer',
        userSelect: 'none',
        fontSize: '0.7em',
        lineHeight: '1.6',
        color: 'var(--color-text-gray)',
      })
      caret.on('click', e => {
        e.preventDefault()
        e.stopPropagation()
        const folded = li.classList.toggle(className.SIDE_FOLDED)
        caret.textContent = folded ? '▸' : '▾'
        let idx = i + 1
        while (idx < lis.length && levelOf(lis[idx]) > lvl) {
          lis[idx].style.display = folded ? 'none' : ''
          idx++
        }
      })
      li.insertBefore(caret.ele, li.firstChild)
    })
  }

  // List sibling markdown files in the current folder (local file:// only).
  async function renderFiles() {
    filesLoaded = true
    filesList.innerHTML = null
    const url = window.location.href

    if (configData.renderFolderPath === false) {
      showFilesEmpty('“渲染文件夹路径”已关闭')
      return
    }
    if (!url.startsWith('file://')) {
      showFilesEmpty('文件夹浏览仅支持本地 file:// 文件')
      return
    }

    const lastSlash = url.lastIndexOf('/')
    const dirUrl = url.slice(0, lastSlash + 1)
    const currentName = decodeURIComponent(
      url.slice(lastSlash + 1).split(/[?#]/)[0],
    )

    // Content scripts cannot fetch file:// directories directly; route the
    // request through the background service worker (same channel as refresh).
    const res = await fetchViaBackground(dirUrl)

    if (!res.ok || !res.text) {
      showFilesEmpty('无法读取文件夹，请在扩展详情中开启“允许访问文件网址”')
      return
    }

    const files = parseDirListing(res.text)
    const mdFiles = files.filter(f => !f.isDir && MD_FILE_REGEX.test(f.name))
    if (!mdFiles.length) {
      showFilesEmpty('当前文件夹没有其他 Markdown 文件')
      return
    }
    const fragment = new Ele<DocumentFragment>('#document-fragment')
    mdFiles.forEach(f => {
      const fileUrl = dirUrl + f.href
      const link = new Ele<HTMLElement>('a', { title: f.name, href: fileUrl })
      link.textContent = f.name
      const li = new Ele<HTMLElement>('li')
      if (f.name === currentName) {
        li.classList.add(className.SIDE_FILE_ACTIVE)
      }
      // switch in place to avoid the full-page reload flash
      link.on('click', e => {
        e.preventDefault()
        loadFile(fileUrl, f.name, li.ele)
      })
      li.append(link)
      fragment.append(li.ele)
    })
    filesList.append(fragment)
    filterList((searchInput.ele as HTMLInputElement).value)
  }

  function fetchViaBackground(
    url: string,
  ): Promise<{ ok: boolean; text?: string; error?: string }> {
    return new Promise(resolve =>
      chrome.runtime.sendMessage(
        { action: 'fetchDir', data: { url } },
        (r: any) => resolve(r || { ok: false, error: 'no response' }),
      ),
    )
  }

  // Render another local file without reloading the page (no flash).
  async function loadFile(fileUrl: string, name: string, liEle: HTMLElement) {
    const res = await fetchViaBackground(fileUrl)
    if (!res.ok || res.text == null) {
      // fall back to plain navigation if the in-place fetch fails
      window.location.href = fileUrl
      return
    }
    mdRaw = res.text
    contentRender(mdRaw)
    renderSide()
    setTimeout(() => {
      if (rawContainer) rawContainer.textContent = mdRaw
    }, 0)
    window.scrollTo(0, 0)
    document.title = name
    // NOTE: intentionally do NOT touch history here. On file:// pages
    // history.pushState is often blocked, and a popstate->reload handler then
    // fires on in-page anchor clicks, causing a flash + jumping to the wrong
    // file. In-place content switching alone is enough.
    filesList
      .queryAll('li')
      .forEach(li => li.classList.remove(className.SIDE_FILE_ACTIVE))
    liEle && liEle.classList.add(className.SIDE_FILE_ACTIVE)
  }

  function showFilesEmpty(message: string) {
    const empty = new Ele<HTMLElement>('li', {
      className: className.SIDE_EMPTY,
    })
    empty.textContent = message
    filesList.innerHTML = null
    filesList.append(empty.ele)
  }

  // Chrome renders file:// directories via addRow(...) script calls; HTTP
  // autoindex pages use plain <a href> links. Try both.
  function parseDirListing(
    text: string,
  ): { name: string; href: string; isDir: boolean }[] {
    const result: { name: string; href: string; isDir: boolean }[] = []
    const rowRe =
      /addRow\("((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)",\s*(true|false|1|0)/g
    let match: RegExpExecArray | null
    while ((match = rowRe.exec(text))) {
      const name = unescapeJs(match[1])
      const href = match[2]
      const isDir = match[3] === 'true' || match[3] === '1'
      if (name === '..' || name === '.') continue
      result.push({ name, href, isDir })
    }
    if (result.length) return result

    // fallback: parse anchor-based directory listings
    try {
      const doc = new DOMParser().parseFromString(text, 'text/html')
      doc.querySelectorAll('a[href]').forEach(a => {
        const href = a.getAttribute('href') || ''
        if (
          !href ||
          href.startsWith('?') ||
          href.startsWith('/') ||
          href.startsWith('#') ||
          href.startsWith('..') ||
          href.includes('://')
        ) {
          return
        }
        const isDir = href.endsWith('/')
        const name = decodeURIComponent(href.replace(/\/$/, ''))
        if (name === '.' || name === '..' || !name) return
        result.push({ name, href, isDir })
      })
    } catch (err) {
      console.error(err)
    }
    return result
  }

  function unescapeJs(raw: string): string {
    try {
      return JSON.parse(`"${raw}"`)
    } catch {
      return raw.replace(/\\(.)/g, '$1')
    }
  }

  function getDecodeContent(content: string): string {
    return (function unique(key: string): string {
      if (key in idCache) {
        return unique(`${key}-${idCache[key]++}`)
      } else {
        idCache[key] = 1
        return key
      }
    })(encodeURIComponent(content.toLowerCase().replace(/\s+/g, '-')))
  }

  function onScroll() {
    const documentScrollTop = document.documentElement.scrollTop
    goTopBtn.toggle(documentScrollTop >= 640)

    headElements.some((_, index) => {
      let sectionHeight = -20
      const item = headElements[index + 1]
      if (item) {
        sectionHeight += item.offsetTop
      }

      const hit = sectionHeight <= 0 || sectionHeight > documentScrollTop

      if (hit && (targetIndex !== index || reloading)) {
        let target = sideLiElements[targetIndex]
        target && target.classList.remove(className.MD_SIDE_ACTIVE)

        target = sideLiElements[(targetIndex = index)]
        if (target) {
          target.classList.add(className.MD_SIDE_ACTIVE)
          if (!isSideHover && target.scrollIntoView) {
            target.scrollIntoView({ block: 'nearest' })
          }
        }
      }
      return hit
    })
  }

  function renderContentByTheme(theme: Theme, prevTheme: Theme) {
    if (configData.mdPlugins.includes('Mermaid')) {
      if (theme === 'auto' || prevTheme === 'auto') {
        const themeScheme = getMediaQueryTheme()
        if (theme !== themeScheme && prevTheme !== themeScheme) {
          contentRender(mdRaw)
          renderSide()
        }
      } else {
        contentRender(mdRaw)
        renderSide()
      }
    }
  }

  function updateAnchorPosition() {
    if (window.location.hash) {
      setTimeout(() => {
        const hash = window.location.hash.slice(1)
        const target = headElements.find(head => {
          return head.getAttribute('id') === hash
        })
        if (target) {
          const top = target.offsetTop
          top && window.scrollTo(0, top)
        }
      })
    }
  }
}

storage.get().then(main)
