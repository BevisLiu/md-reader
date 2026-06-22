<script lang="ts">
  import Switch from '@smui/switch'
  import FormField from '@smui/form-field'
  import type { Data } from '@/core/data'
  import {
    FONT_SIZE_EMOJIS,
    FONT_FAMILIES,
    type CodeScheme,
  } from '@/config/appearance'

  export let data: Data
  export let localize: (field: string) => string
  export let update: (key: string, value: any) => void

  const THEMES = ['auto', 'light', 'dark'] as const
  const CODE_SCHEMES: CodeScheme[] = ['light', 'dark']

  function setTheme(t: string) {
    data.pageTheme = t as any
    update('pageTheme', t)
  }
  function setCodeTheme(key: 'codeThemeLight' | 'codeThemeDark', v: CodeScheme) {
    data[key] = v
    update(key, v)
  }
</script>

<h2 class="mr-panel__title">{localize('panel_appearance')}</h2>

<div class="mr-row">
  <div class="mr-row__main" style="flex:none;width:64px">
    <div class="mr-row__title">{localize('label_font-size')}</div>
  </div>
  <div class="mr-row__ctrl" style="flex:1">
    <div class="slider">
      <input
        type="range"
        min="0"
        max={FONT_SIZE_EMOJIS.length - 1}
        step="1"
        bind:value={data.fontSize}
        on:input={() => update('fontSize', data.fontSize)}
      />
      <div class="slider__ticks">
        {#each FONT_SIZE_EMOJIS as emoji}
          <span>{emoji}</span>
        {/each}
      </div>
    </div>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_font-family')}</div>
  </div>
  <div class="mr-row__ctrl">
    <select
      class="mr-select"
      bind:value={data.fontFamily}
      on:change={() => update('fontFamily', data.fontFamily)}
    >
      {#each FONT_FAMILIES as f}
        <option value={f.value}>{localize('font_' + f.value)}</option>
      {/each}
    </select>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_theme')}</div>
  </div>
  <div class="mr-row__ctrl">
    <div class="mr-btn-group">
      {#each THEMES as t}
        <button class:active={data.pageTheme === t} on:click={() => setTheme(t)}>
          {localize(t)}
        </button>
      {/each}
    </div>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_code-theme-light')}</div>
    <div class="mr-row__desc">{localize('desc_code-theme-light')}</div>
  </div>
  <div class="mr-row__ctrl">
    <div class="mr-btn-group">
      {#each CODE_SCHEMES as s}
        <button
          class:active={data.codeThemeLight === s}
          on:click={() => setCodeTheme('codeThemeLight', s)}>{localize(s)}</button
        >
      {/each}
    </div>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_code-theme-dark')}</div>
    <div class="mr-row__desc">{localize('desc_code-theme-dark')}</div>
  </div>
  <div class="mr-row__ctrl">
    <div class="mr-btn-group">
      {#each CODE_SCHEMES as s}
        <button
          class:active={data.codeThemeDark === s}
          on:click={() => setCodeTheme('codeThemeDark', s)}>{localize(s)}</button
        >
      {/each}
    </div>
  </div>
</div>

<div class="mr-row">
  <div class="mr-row__main">
    <div class="mr-row__title">{localize('label_code-wrap')}</div>
  </div>
  <div class="mr-row__ctrl">
    <FormField>
      <Switch
        bind:checked={data.codeWrap}
        on:change={() => update('codeWrap', data.codeWrap)}
      />
    </FormField>
  </div>
</div>

<style>
  .mr-panel__title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 700;
  }
  .slider {
    width: 100%;
  }
  .slider input[type='range'] {
    width: 100%;
    accent-color: var(--mr-primary);
  }
  .slider__ticks {
    display: flex;
    justify-content: space-between;
    margin-top: 2px;
    font-size: 15px;
    filter: grayscale(0.2);
  }
</style>
