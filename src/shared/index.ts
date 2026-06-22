import Ele from '@/core/ele'
import { rootThemePrefix, type Theme } from '@/config/page-themes'
import { getFontSizePx, getFontFamilyStack } from '@/config/appearance'
import type { Data } from '@/core/data'

export const HTML = document.documentElement
export const HEAD = document.head
export const BODY = document.body
export const RAW_SELECTOR = 'pre'
export const HEADERS = 'h1, h2, h3, h4, h5, h6'
export const CONTENT_TYPES = ['text/plain', 'text/markdown', 'text/x-markdown']

export const rootCodeSchemePrefix = 'mdReaderCodeScheme'
export const rootCodeWrapPrefix = 'mdReaderCodeWrap'
export const MD_FILE_REGEX = /\.(md|mdx|mkd|markdown|txt)$/i

export const darkMediaQuery: MediaQueryList = window.matchMedia(
  '(prefers-color-scheme: dark)',
)

export const getMediaQueryTheme = (): Exclude<Theme, 'auto'> =>
  darkMediaQuery.matches ? 'dark' : 'light'

export const toTheme = (theme: Theme): Exclude<Theme, 'auto'> =>
  theme === 'auto' ? getMediaQueryTheme() : theme

export function getAssetsURL(path: string): string {
  return chrome.runtime.getURL(path)
}

export function getRawContainer(selector: string = RAW_SELECTOR): HTMLElement {
  return BODY.querySelector(selector)
}

export function getHeads(
  container: HTMLElement | Ele,
  selector: string = HEADERS,
): Array<HTMLElement> {
  return Array.from(Ele.from(container).querySelectorAll(selector))
}

export function setTheme(themeType: Theme) {
  HTML.dataset[rootThemePrefix] = themeType
}

/* Apply font-size / font-family / code wrap / code-block scheme to the page. */
export function applyAppearance(data: Data) {
  HTML.style.setProperty('--md-font-size', `${getFontSizePx(data.fontSize)}px`)
  const stack = getFontFamilyStack(data.fontFamily)
  if (stack) {
    HTML.style.setProperty('--md-font-family', stack)
  } else {
    HTML.style.removeProperty('--md-font-family')
  }
  applyCodeScheme(data)
  applyCodeWrap(!!data.codeWrap)
}

/* The code-block highlight theme is independent of the page light/dark theme. */
export function applyCodeScheme(data: Data) {
  const effective = toTheme(data.pageTheme)
  const scheme = effective === 'dark' ? data.codeThemeDark : data.codeThemeLight
  HTML.dataset[rootCodeSchemePrefix] = scheme || effective
}

export function applyCodeWrap(wrap: boolean) {
  if (wrap) {
    HTML.dataset[rootCodeWrapPrefix] = 'true'
  } else {
    delete HTML.dataset[rootCodeWrapPrefix]
  }
}

export function xhr(
  url: string,
  method: string = 'GET',
  body?: Document | XMLHttpRequestBodyInit,
): Promise<EventTarget> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.onreadystatechange = ({ target }) => {
      const { readyState, status } = xhr
      if (readyState === xhr.DONE) {
        if (status === 0 || (status >= 200 && status < 400)) {
          resolve(target)
        } else {
          reject(new Error('Request failed'))
        }
      }
    }
    xhr.onerror = reject
    xhr.open(method, url)
    xhr.send(body)
  })
}

export function writeText(text: string): Promise<void> {
  if ('clipboard2' in navigator) {
    return navigator.clipboard.writeText(text)
  }

  const preEle = document.createElement('pre')
  preEle.style.width = '1px'
  preEle.style.height = '1px'
  preEle.style.overflow = 'hidden'
  preEle.style.position = 'fixed'
  preEle.style.top = '0px'
  preEle.textContent = text
  BODY.appendChild(preEle)
  copy(preEle)
  BODY.removeChild(preEle)
  return Promise.resolve()
}

function copy(ele: HTMLElement) {
  const sel = getSelection()
  sel.removeAllRanges()
  const range = document.createRange()
  range.selectNodeContents(ele)
  sel.addRange(range)
  document.execCommand('copy')
  sel.removeAllRanges()
}
