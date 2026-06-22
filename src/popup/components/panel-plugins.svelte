<script lang="ts">
  import Switch from '@smui/switch'
  import FormField from '@smui/form-field'
  import MD_PLUGINS from '@/config/md-plugins'
  import type { Data } from '@/core/data'

  export let data: Data
  export let localize: (field: string) => string
  export let update: (key: string, value: any) => void

  type Row =
    | { kind: 'master' }
    | { kind: 'option'; key: string; label: string; desc: string; gear?: string }
    | { kind: 'plugin'; key: string; desc: string; gear?: string }

  const ROWS: Row[] = [
    { kind: 'master' },
    { kind: 'option', key: 'breaks', label: 'label_breaks', desc: 'desc_breaks' },
    { kind: 'option', key: 'linkify', label: 'label_linkify', desc: 'desc_linkify', gear: 'linkify' },
    { kind: 'option', key: 'typographer', label: 'label_typographer', desc: 'desc_typographer' },
    { kind: 'plugin', key: 'Emoji', desc: 'desc_emoji' },
    { kind: 'plugin', key: 'Sup', desc: 'desc_sup' },
    { kind: 'plugin', key: 'Sub', desc: 'desc_sub' },
    { kind: 'plugin', key: 'TOC', desc: 'desc_toc', gear: 'toc' },
    { kind: 'plugin', key: 'Ins', desc: 'desc_ins' },
    { kind: 'plugin', key: 'Mark', desc: 'desc_mark' },
    { kind: 'plugin', key: 'Katex', desc: 'desc_katex', gear: 'katex' },
    { kind: 'plugin', key: 'Mermaid', desc: 'desc_mermaid', gear: 'mermaid' },
    { kind: 'plugin', key: 'Abbr', desc: 'desc_abbr' },
    { kind: 'plugin', key: 'Deflist', desc: 'desc_deflist' },
    { kind: 'plugin', key: 'Footnote', desc: 'desc_footnote' },
    { kind: 'plugin', key: 'MultimdTable', desc: 'desc_multimd' },
    { kind: 'plugin', key: 'TaskLists', desc: 'desc_tasklists' },
    { kind: 'option', key: 'metadata', label: 'label_metadata', desc: 'desc_metadata' },
    { kind: 'plugin', key: 'Alert', desc: 'desc_alert' },
  ]

  const LEVELS = [1, 2, 3, 4, 5, 6]
  let open: Record<string, boolean> = {}
  let pluginState: Record<string, boolean> | null = null
  $: if (pluginState === null && data && data.mdPlugins) {
    pluginState = Object.fromEntries(
      MD_PLUGINS.map(p => [p, data.mdPlugins.includes(p)]),
    )
  }
  $: pluginsOff = data.pluginsEnabled === false

  function togglePlugin() {
    const arr = MD_PLUGINS.filter(x => pluginState && pluginState[x])
    data.mdPlugins = arr
    update('mdPlugins', arr)
  }
  function pushConfig(key: string) {
    update(key, data[key])
  }
</script>

<h2 class="mr-panel__title">{localize('panel_plugins')}</h2>

{#if pluginState}
  {#each ROWS as row}
    {#if row.kind === 'master'}
      <div class="mr-row">
        <div class="mr-row__main">
          <div class="mr-row__title">{localize('label_all-plugins')}</div>
          <div class="mr-row__desc">{localize('desc_all-plugins')}</div>
        </div>
        <div class="mr-row__ctrl">
          <FormField>
            <Switch
              bind:checked={data.pluginsEnabled}
              on:change={() => update('pluginsEnabled', data.pluginsEnabled)}
            />
          </FormField>
        </div>
      </div>
    {:else}
      <div class="mr-row" class:dim={pluginsOff}>
        <div class="mr-row__main">
          <div class="mr-row__title">
            {row.kind === 'option' ? localize(row.label) : localize(row.key)}
          </div>
          <div class="mr-row__desc">{localize(row.desc)}</div>
        </div>
        <div class="mr-row__ctrl">
          {#if row.gear}
            <button
              class="mr-gear"
              title="Config"
              disabled={pluginsOff}
              on:click={() => (open[row.gear] = !open[row.gear])}
            >
              <svg viewBox="0 0 24 24"
                ><path
                  d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.4 4 1.6 1.3-1.6 2.8-2-.8a6.7 6.7 0 0 1-1.5.9l-.3 2.1h-3.2l-.3-2.1a6.7 6.7 0 0 1-1.5-.9l-2 .8L6 13.3 7.6 12 6 10.7l1.6-2.8 2 .8c.5-.4 1-.7 1.5-.9l.3-2.1h3.2l.3 2.1c.5.2 1 .5 1.5.9l2-.8 1.6 2.8L20.4 12Z"
                /></svg
              >
            </button>
          {/if}
          {#if row.kind === 'option'}
            <FormField>
              <Switch
                bind:checked={data[row.key]}
                disabled={pluginsOff}
                on:change={() => update(row.key, data[row.key])}
              />
            </FormField>
          {:else}
            <FormField>
              <Switch
                bind:checked={pluginState[row.key]}
                disabled={pluginsOff}
                on:change={togglePlugin}
              />
            </FormField>
          {/if}
        </div>
      </div>

      <!-- gear sub-config panels -->
      {#if row.gear === 'linkify' && open.linkify}
        <div class="mr-subconfig">
          <div class="mr-sub-row">
            <span>{localize('cfg_fuzzyLink')}</span>
            <FormField>
              <Switch
                bind:checked={data.linkifyConfig.fuzzyLink}
                on:change={() => pushConfig('linkifyConfig')}
              />
            </FormField>
          </div>
          <div class="mr-sub-row">
            <span>{localize('cfg_fuzzyEmail')}</span>
            <FormField>
              <Switch
                bind:checked={data.linkifyConfig.fuzzyEmail}
                on:change={() => pushConfig('linkifyConfig')}
              />
            </FormField>
          </div>
        </div>
      {/if}
      {#if row.gear === 'toc' && open.toc}
        <div class="mr-subconfig">
          <div class="mr-sub-row">
            <span>{localize('cfg_minLevel')}</span>
            <select
              class="mr-select"
              bind:value={data.tocConfig.minLevel}
              on:change={() => pushConfig('tocConfig')}
            >
              {#each LEVELS as l}<option value={l}>H{l}</option>{/each}
            </select>
          </div>
          <div class="mr-sub-row">
            <span>{localize('cfg_maxLevel')}</span>
            <select
              class="mr-select"
              bind:value={data.tocConfig.maxLevel}
              on:change={() => pushConfig('tocConfig')}
            >
              {#each LEVELS as l}<option value={l}>H{l}</option>{/each}
            </select>
          </div>
        </div>
      {/if}
      {#if row.gear === 'katex' && open.katex}
        <div class="mr-subconfig">
          <div class="mr-sub-row">
            <span>{localize('cfg_throwOnError')}</span>
            <FormField>
              <Switch
                bind:checked={data.katexConfig.throwOnError}
                on:change={() => pushConfig('katexConfig')}
              />
            </FormField>
          </div>
        </div>
      {/if}
      {#if row.gear === 'mermaid' && open.mermaid}
        <div class="mr-subconfig">
          <div class="mr-sub-row">
            <span>{localize('cfg_mermaidTheme')}</span>
            <select
              class="mr-select"
              bind:value={data.mermaidConfig.theme}
              on:change={() => pushConfig('mermaidConfig')}
            >
              <option value="auto">{localize('auto')}</option>
              <option value="default">{localize('light')}</option>
              <option value="dark">{localize('dark')}</option>
            </select>
          </div>
        </div>
      {/if}
    {/if}
  {/each}
{/if}

<style>
  .mr-panel__title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 700;
  }
  .mr-row.dim {
    opacity: 0.5;
  }
</style>
