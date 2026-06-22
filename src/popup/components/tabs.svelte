<script lang="ts">
  import { createEventDispatcher } from 'svelte'
  export let activeTab: string
  export let localize: (field: string) => string

  const dispatch = createEventDispatcher()
  const TABS = [
    { id: 'settings', label: 'panel_settings' },
    { id: 'appearance', label: 'panel_appearance' },
    { id: 'plugins', label: 'panel_plugins' },
    { id: 'about', label: 'panel_about' },
  ]
</script>

<nav class="rail">
  {#each TABS as tab}
    <button
      class="rail__btn"
      class:active={activeTab === tab.id}
      title={localize(tab.label)}
      on:click={() => dispatch('select', tab.id)}
    >
      {#if tab.id === 'settings'}
        <svg viewBox="0 0 24 24"
          ><path
            d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm8.6-2a6.6 6.6 0 0 0-.1-1.1l2-1.6-2-3.4-2.4 1a6.8 6.8 0 0 0-1.9-1.1L15.8 2H8.2l-.4 2.6a6.8 6.8 0 0 0-1.9 1.1l-2.4-1-2 3.4 2 1.6a6.7 6.7 0 0 0 0 2.2l-2 1.6 2 3.4 2.4-1c.6.5 1.2.8 1.9 1.1l.4 2.6h7.6l.4-2.6c.7-.3 1.3-.6 1.9-1.1l2.4 1 2-3.4-2-1.6c0-.4.1-.7.1-1.1Z"
          /></svg
        >
      {:else if tab.id === 'appearance'}
        <svg viewBox="0 0 24 24"
          ><path
            d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1 .8-1.8 1.8-1.8H16a6 6 0 0 0 6-6c0-4.4-4.5-8-10-8Zm-5.5 10a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3.5 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"
          /></svg
        >
      {:else if tab.id === 'plugins'}
        <svg viewBox="0 0 24 24"
          ><path
            d="M20 9V7a2 2 0 0 0-2-2h-2V3a1 1 0 1 0-2 0v2h-4V3a1 1 0 1 0-2 0v2H6a2 2 0 0 0-2 2v2H2a1 1 0 0 0 0 2h2v4H2a1 1 0 0 0 0 2h2v2a2 2 0 0 0 2 2h2v2a1 1 0 1 0 2 0v-2h4v2a1 1 0 1 0 2 0v-2h2a2 2 0 0 0 2-2v-2h2a1 1 0 0 0 0-2h-2v-4h2a1 1 0 0 0 0-2h-2ZM6 7h12v12H6V7Z"
          /></svg
        >
      {:else}
        <svg viewBox="0 0 24 24"
          ><path
            d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-12a1.3 1.3 0 1 0 0-2.6A1.3 1.3 0 0 0 12 8Zm1 2h-2v8h2v-8Z"
          /></svg
        >
      {/if}
    </button>
  {/each}
</nav>

<style>
  .rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    flex: none;
    width: 56px;
    padding: 16px 0;
    background: var(--mr-rail-bg);
    border-right: 1px solid var(--mr-border);
  }
  .rail__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 9px;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    color: var(--mr-text-2);
    background: transparent;
    transition: background 0.12s, color 0.12s;
  }
  .rail__btn:hover {
    color: var(--mr-primary);
  }
  .rail__btn.active {
    color: var(--mr-primary);
    background: var(--mr-primary-bg);
  }
  .rail__btn svg {
    width: 100%;
    height: 100%;
    fill: currentColor;
  }
</style>
