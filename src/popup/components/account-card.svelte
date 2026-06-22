<script lang="ts">
  import type { Data } from '@/core/data'
  export let data: Data
  export let localize: (field: string) => string
  export let update: (key: string, value: any) => void

  let editing = false
  let email = data.account?.email || ''

  function save() {
    update('account', { email })
    data.account = { email }
    editing = false
  }
</script>

<div class="card">
  <button class="card__head" on:click={() => (editing = !editing)}>
    <span class="avatar">{(email || '?').slice(0, 1).toUpperCase()}</span>
    <span class="email">{email || localize('account_not_set')}</span>
    <span class="action">{localize('account')} ›</span>
  </button>

  {#if editing}
    <div class="card__edit">
      <input
        class="mr-select"
        style="flex:1;min-width:0"
        placeholder={localize('account_email_placeholder')}
        bind:value={email}
      />
      <button class="save" on:click={save}>{localize('account_save')}</button>
    </div>
    <p class="hint">{localize('account_local_hint')}</p>
  {/if}
</div>

<style>
  .card {
    margin: 4px 0 6px;
    padding: 6px;
    border-radius: 12px;
    background: var(--mr-primary-bg);
  }
  .card__head {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border: none;
    background: transparent;
    cursor: pointer;
  }
  .avatar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    color: #fff;
    font-size: 13px;
    background: var(--mr-primary);
  }
  .email {
    flex: 1;
    min-width: 0;
    text-align: left;
    font-size: 14px;
    font-weight: 600;
    color: var(--mr-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .action {
    flex: none;
    font-size: 13px;
    color: var(--mr-primary);
  }
  .card__edit {
    display: flex;
    gap: 8px;
    padding: 4px 10px 8px;
  }
  .save {
    flex: none;
    padding: 0 12px;
    border: none;
    border-radius: 8px;
    color: #fff;
    background: var(--mr-primary);
    cursor: pointer;
    font-size: 13px;
  }
  .hint {
    margin: 0;
    padding: 0 10px 6px;
    font-size: 11px;
    color: var(--mr-text-2);
  }
</style>
