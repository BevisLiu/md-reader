const PREFIX = 'md-reader__'
const p = ([block]: TemplateStringsArray) => PREFIX + block

export default {
  PREFIX,
  MD_BODY: p`body`,
  MD_SIDE: p`side`,
  MD_SIDE_ACTIVE: p`side-li--active`,
  MD_CONTENT: p`markdown-content`,
  MD_BUTTON: p`btn`,
  HEAD_ANCHOR: p`head-anchor`,
  BUTTON_WRAP_ELE: p`button-wrap`,
  CODE_TOGGLE_BTN: p`btn--code-toggle`,
  SIDE_EXPAND_BTN: p`btn--side-expand`,
  GO_TOP_BTN: p`btn--go-top`,
  COPY_BTN: p`btn--copy`,
  SIDE_COLLAPSED: 'side-collapsed',
  SIDE_EXPANDED: 'side-expanded',
  MODAL: p`modal`,
  ZOOM_IMAGE: p`zoom-image`,

  // sidebar (directory) toolbar
  SIDE_TOOLBAR: p`side-toolbar`,
  SIDE_TAB: p`side-tab`,
  SIDE_TAB_ACTIVE: p`side-tab--active`,
  SIDE_SEARCH: p`side-search`,
  SIDE_SEARCH_INPUT: p`side-search-input`,
  SIDE_PANEL: p`side-panel`,
  SIDE_LIST: p`side-list`,
  SIDE_FILES: p`side-files`,
  SIDE_FILE_ACTIVE: p`side-file--active`,
  SIDE_EMPTY: p`side-empty`,
  SIDE_FOLDABLE: p`side-foldable`,
  SIDE_FOLDED: p`side-folded`,
  SIDE_RESIZER: p`side-resizer`,
  METADATA: p`metadata`,

  // PDF export
  PDF_ROOT: p`pdf-root`,
  PDF_COVER: p`pdf-cover`,
  PDF_TOC: p`pdf-toc`,
  PDF_FILE: p`pdf-file`,
  PDF_FILE_TITLE: p`pdf-file-title`,
  PDF_OVERLAY: p`pdf-overlay`,
  EXPORT_BTN: p`side-export`,
}
