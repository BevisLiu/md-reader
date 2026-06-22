<script lang="ts">
  import Switch from '@smui/switch'
  import FormField from '@smui/form-field'
  import i18n from '@/config/i18n'
  import type { Data } from '@/core/data'
  import AccountCard from './account-card.svelte'

  export let data: Data
  export let localize: (field: string) => string
  export let update: (key: string, value: any) => void
</script>

<h2 class="mr-panel__title">{localize('panel_settings')}</h2>

<AccountCard {data} {localize} {update} />

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_enable')}</div>
    <div class="mr-row__desc">{localize('desc_enable')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.enable}
        on:change={() => update('enable', data.enable)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_breaks')}</div>
    <div class="mr-row__desc">{localize('desc_breaks')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.breaks}
        on:change={() => update('breaks', data.breaks)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_centered')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.centered}
        on:change={() => update('centered', data.centered)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_auto-refresh')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.refresh}
        on:change={() => update('refresh', data.refresh)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_outline-fold')}</div>
    <div class="mr-row__desc">{localize('desc_outline-fold')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.outlineFold}
        on:change={() => update('outlineFold', data.outlineFold)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_folder-path')}</div>
    <div class="mr-row__desc">{localize('desc_folder-path')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.renderFolderPath}
        on:change={() => update('renderFolderPath', data.renderFolderPath)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_render-txt')}</div>
    <div class="mr-row__desc">{localize('desc_render-txt')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.renderTxt}
        on:change={() => update('renderTxt', data.renderTxt)}
      />
    </FormField>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_language')}</div>
  </div>
  <div class="mr-row__ctrl">
    <select
      class="mr-select"
      bind:value={data.language}
      on:change={() => update('language', data.language)}
    >
      {#each i18n.locales as locale}
        <option value={locale}>{localize(locale)}</option>
      {/each}
    </select>
  </div>
</div>

<style>
  .mr-panel__title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 700;
  }
</style>
