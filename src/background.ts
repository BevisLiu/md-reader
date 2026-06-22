import storage from '@/core/storage'
import commands from '@/core/commands'

chrome.runtime.onMessage.addListener(({ action, data }, sender, callback) => {
  messageHandler(action, data, sender, callback)
  return true
})

async function messageHandler(
  action: string,
  data: any,
  sender: chrome.runtime.MessageSender,
  callback?: (response?: any) => void,
) {
  switch (action) {
    case 'storage':
      await storage.set({ [data.key]: data.value })
      updatePage(data.key, data.value)
      callback?.(data)
      break
    case 'fetch':
      fetchData(sender.url).then(callback)
      break
    case 'fetchDir':
      fetch(data.url)
        .then(res => res.text())
        .then(text => callback?.({ ok: true, text }))
        .catch(err => callback?.({ ok: false, error: String(err) }))
      break
  }
}

async function fetchData(url?: string) {
  if (!url) {
    const error = new Error('Fetch error: URL is undefined.')
    console.error(error)
    return error.message
  }

  return fetch(url)
    .then(res => res.text())
    .catch(err => {
      console.error(err)
      return err.message
    })
}

// Chrome extension shortcuts
chrome.commands.onCommand.addListener(action => {
  commands[action]?.(messageHandler)
})

const actionMap = {
  enable: 'reload',
  refresh: 'toggleRefresh',
  centered: 'toggleCentered',
  mdPlugins: 'updateMdPlugins',
  pageTheme: 'updatePageTheme',
  hiddenSide: 'toggleSide',
  renderTxt: 'reload',

  // markdown options & plugin sub-configs -> re-render content
  breaks: 'updateMdPlugins',
  linkify: 'updateMdPlugins',
  typographer: 'updateMdPlugins',
  metadata: 'updateMdPlugins',
  pluginsEnabled: 'updateMdPlugins',
  linkifyConfig: 'updateMdPlugins',
  tocConfig: 'updateMdPlugins',
  katexConfig: 'updateMdPlugins',
  mermaidConfig: 'updateMdPlugins',

  // appearance
  fontSize: 'updateAppearance',
  fontFamily: 'updateAppearance',
  codeWrap: 'updateAppearance',
  codeThemeLight: 'updateAppearance',
  codeThemeDark: 'updateAppearance',

  // settings & sidebar
  outlineFold: 'toggleOutlineFold',
  renderFolderPath: 'updateFolderPath',
  sideTab: 'switchSideTab',
  sideWidth: 'updateSideWidth',
}

function updatePage(key: keyof typeof actionMap, value?: any) {
  const action = actionMap[key]
  action &&
    chrome.tabs.query({ currentWindow: true, active: true }, tabs => {
      tabs.length &&
        chrome.tabs.sendMessage(tabs[0].id, { action, data: { key, value } })
    })
}

chrome.runtime.setUninstallURL(
  'https://github.com/orgs/md-reader/discussions/51',
)
