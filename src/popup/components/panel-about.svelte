<script lang="ts">
  import pkg from '../../../package.json'
  export let localize: (field: string) => string
  const homepage = pkg.homepage
  const repo = 'https://github.com/Heroor/md-reader'
</script>

<h2 class="mr-panel__title">{localize('panel_about')}</h2>

<div class="about">
  <div class="logo">M</div>
  <div class="name">MD-READER</div>
  <div class="ver">v{pkg.version}</div>
  <p class="desc">{pkg.description}</p>
  <div class="links">
    <a href={homepage} target="_blank" rel="noreferrer">{localize('about_homepage')}</a>
    <a href={repo} target="_blank" rel="noreferrer">GitHub</a>
  </div>
</div>

<style>
  .mr-panel__title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 700;
  }
  .about {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 24px 8px;
  }
  .logo {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 16px;
    color: #fff;
    font-size: 28px;
    font-weight: 800;
    background: var(--mr-primary);
  }
  .name {
    margin-top: 12px;
    font-size: 18px;
    font-weight: 700;
  }
  .ver {
    margin-top: 4px;
    font-size: 13px;
    color: var(--mr-text-2);
  }
  .desc {
    margin: 12px 0;
    font-size: 13px;
    color: var(--mr-text-2);
  }
  .links {
    display: flex;
    gap: 16px;
  }
  .links a {
    font-size: 14px;
    color: var(--mr-primary);
    text-decoration: none;
  }
  .links a:hover {
    text-decoration: underline;
  }
</style>
