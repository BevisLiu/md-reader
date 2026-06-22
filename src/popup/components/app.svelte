<script lang="ts">
  import storage from '@/core/storage'
  import i18n from '@/config/i18n'
  import { getDefaultData, type Data } from '@/core/data'
  import Tabs from './tabs.svelte'
  import Warning from './warning.svelte'
  import PanelSettings from './panel-settings.svelte'
  import PanelAppearance from './panel-appearance.svelte'
  import PanelPlugins from './panel-plugins.svelte'
  import PanelAbout from './panel-about.svelte'

  let localize = i18n()
  let data: Data = getDefaultData()
  let activeTab = 'settings'
  let isAllowViewFile = true

  chrome.extension.isAllowedFileSchemeAccess(
    (isAllow: boolean) => (isAllowViewFile = !!isAllow),
  )

  storage.get().then((_data: Data) => {
    data = { ...data, ..._data }
  })

  $: if (data.language) {
    localize = i18n(data.language)
  }

  function update(key: string, value: any) {
    if (key === 'language') {
      localize = i18n(value)
    }
    setTimeout(() => {
      chrome.runtime.sendMessage({ action: 'storage', data: { key, value } })
    }, 0)
  }
</script>

<main class="mr-app">
  <Tabs {activeTab} {localize} on:select={e => (activeTab = e.detail)} />

  <section class="mr-panel">
    {#if !isAllowViewFile}
      <Warning {localize} />
    {/if}

    {#if activeTab === 'settings'}
      <PanelSettings {data} {localize} {update} />
    {:else if activeTab === 'appearance'}
      <PanelAppearance {data} {localize} {update} />
    {:else if activeTab === 'plugins'}
      <PanelPlugins {data} {localize} {update} />
    {:else}
      <PanelAbout {localize} />
    {/if}
  </section>
</main>

<style>
  .mr-app {
    display: flex;
    align-items: stretch;
    min-height: 360px;
    max-height: 600px;
  }
  .mr-panel {
    flex: 1;
    min-width: 0;
    overflow: auto;
    padding: 16px 20px;
  }
</style>
