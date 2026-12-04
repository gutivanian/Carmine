<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Copy from '@lucide/svelte/icons/copy';
  import Info from '@lucide/svelte/icons/info';
  import Search from '@lucide/svelte/icons/search';
  import ThumbsDown from '@lucide/svelte/icons/thumbs-down';
  import ThumbsUp from '@lucide/svelte/icons/thumbs-up';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';

  const NAV = [
    { group: 'Getting started', items: ['Introduction', 'Install', 'Authentication'] },
    { group: 'Guides', items: ['Uploading files', 'Webhooks', 'Pagination', 'Rate limits'] },
    { group: 'Reference', items: ['Files', 'Folders', 'Shares', 'Events'] },
  ];
  const PARAMS = [
    ['file', 'Blob | Stream', 'Required', 'The file contents.'],
    ['folder', 'string', 'Optional', 'Folder ID. Defaults to the workspace root.'],
    ['name', 'string', 'Optional', 'Overrides the original file name.'],
    ['onProgress', '(pct) => void', 'Optional', 'Called as each chunk finishes uploading.'],
  ];
  let copied = $state(false);
  let vote = $state<'up' | 'down' | null>(null);
</script>

<div class="docs">
  <header class="top" data-role="background">
    <span class="logo"><span class="glyph" data-role="primary" aria-hidden="true">{'{'}</span>Stackyard <span class="muted">Docs</span></span>
    <label class="search">
      <Search size={15} strokeWidth={1.75} />
      <span class="sr-only">Search docs</span>
      <input class="input" placeholder="Search the docs" />
      <kbd>/</kbd>
    </label>
    <span class="badge">v3.2</span>
    <button type="button" class="pbtn primary sm">Dashboard</button>
  </header>

  <div class="body">
    <nav class="side" aria-label="Sample docs navigation">
      {#each NAV as section (section.group)}
        <p class="group">{section.group}</p>
        <ul>
          {#each section.items as item (item)}
            <li><a href="#upload" class:active={item === 'Uploading files'} aria-current={item === 'Uploading files' ? 'page' : undefined}>{item}</a></li>
          {/each}
        </ul>
      {/each}
    </nav>

    <article id="upload">
      <p class="crumbs small"><a href="#upload">Guides</a><ChevronRight size={14} strokeWidth={1.75} /><span class="muted">Uploading files</span></p>
      <h1>Uploading files</h1>
      <p class="lede">
        Stackyard splits large files into 8&nbsp;MB chunks and uploads them in parallel. If a connection drops, the upload resumes
        from the last finished chunk instead of starting over.
      </p>

      <div class="callout info">
        <Info size={18} strokeWidth={1.75} />
        <p>You need an API key with the <code>files:write</code> scope. Create one under <a href="#upload">Settings → Keys</a>.</p>
      </div>

      <h2>Upload a file</h2>
      <p>Pass a <code>Blob</code> in the browser or a readable stream in Node. The promise resolves with the stored file.</p>

      <div class="code">
        <div class="code-head">
          <span class="small muted">upload.ts</span>
          <button type="button" class="copy small" onclick={() => (copied = true)}>
            {#if copied}<Check size={14} strokeWidth={2} />Copied{:else}<Copy size={14} strokeWidth={1.75} />Copy{/if}
          </button>
        </div>
        <pre><code><span class="k">import</span> {'{'} Stackyard {'}'} <span class="k">from</span> <span class="s">'@stackyard/sdk'</span>;

<span class="k">const</span> yard = <span class="k">new</span> <span class="t">Stackyard</span>({'{'} apiKey: process.env.<span class="t">YARD_KEY</span> {'}'});

<span class="c">// Resumes automatically if the connection drops</span>
<span class="k">const</span> file = <span class="k">await</span> yard.files.<span class="f">upload</span>({'{'}
  file: blob,
  folder: <span class="s">'fld_reports'</span>,
  onProgress: (pct) =&gt; bar.<span class="f">set</span>(pct),
{'}'});</code></pre>
      </div>

      <h2>Parameters</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Required</th><th scope="col">Description</th></tr></thead>
          <tbody>
            {#each PARAMS as [name, type, req, desc] (name)}
              <tr>
                <td><code>{name}</code></td>
                <td class="mono muted">{type}</td>
                <td><span class="badge {req === 'Required' ? 'warning' : ''}">{req}</span></td>
                <td>{desc}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="callout warning">
        <TriangleAlert size={18} strokeWidth={1.75} />
        <p>Uploads over 5&nbsp;GB need the Business plan. Smaller plans get a <code>413</code> error before the first chunk is sent.</p>
      </div>

      <div class="feedback">
        <span class="small">Was this page helpful?</span>
        <button type="button" class="pbtn ghost sm" aria-pressed={vote === 'up'} class:voted={vote === 'up'} onclick={() => (vote = 'up')}><ThumbsUp size={15} strokeWidth={1.75} />Yes</button>
        <button type="button" class="pbtn ghost sm" aria-pressed={vote === 'down'} class:voted={vote === 'down'} onclick={() => (vote = 'down')}><ThumbsDown size={15} strokeWidth={1.75} />No</button>
      </div>

      <div class="pager">
        <a href="#upload" class="page-link"><span class="small muted">Previous</span>Authentication</a>
        <a href="#upload" class="page-link next"><span class="small muted">Next</span>Webhooks</a>
      </div>
    </article>

    <aside class="toc small" aria-label="On this page">
      <p class="group">On this page</p>
      <a href="#upload" class="current">Upload a file</a>
      <a href="#upload">Parameters</a>
      <a href="#upload">Resuming uploads</a>
      <a href="#upload">Errors</a>
    </aside>
  </div>
</div>

<style>
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  code {
    font-family: var(--pv-mono);
    font-size: 0.88em;
    padding: 1px calc(5px * var(--pv-d));
    border-radius: calc(5px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-surface);
  }
  .top {
    display: flex;
    align-items: center;
    gap: calc(16px * var(--pv-d));
    padding: 12px clamp(16px, 3cqi, 28px);
    border-bottom: 1px solid var(--c-border);
    background: var(--c-bg);
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: calc(8px * var(--pv-d));
    font-weight: 650;
    font-size: calc(16px * var(--fs-b));
    white-space: nowrap;
  }
  .glyph {
    display: grid;
    place-items: center;
    width: calc(26px * var(--pv-d));
    height: calc(26px * var(--pv-d));
    border-radius: calc(7px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
    font-family: var(--pv-mono);
    font-weight: 600;
  }
  .search {
    position: relative;
    flex: 1;
    max-width: 380px;
    margin-left: auto;
    color: var(--c-muted);
  }
  .search :global(svg) {
    position: absolute;
    left: 11px;
    top: 13px;
  }
  .search .input {
    height: calc(40px * var(--pv-d));
    padding-left: calc(34px * var(--pv-d));
    background: var(--c-surface);
  }
  kbd {
    position: absolute;
    right: 10px;
    top: 10px;
    padding: 0 calc(6px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border-strong);
    border-radius: calc(4px * var(--pv-rk) + var(--pv-pill));
    font-family: var(--pv-mono);
    font-size: calc(12px * var(--fs-b));
  }

  .body {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr) 180px;
    gap: clamp(20px, 4cqi, 48px);
    padding: 0 clamp(16px, 3cqi, 28px);
  }
  .side,
  .toc {
    position: sticky;
    top: 72px;
    align-self: start;
    padding: calc(24px * var(--pv-d)) 0;
  }
  .group {
    margin: calc(14px * var(--pv-d)) 0 calc(6px * var(--pv-d));
    font-size: calc(12px * var(--fs-b));
    font-weight: 650;
    color: var(--c-muted);
  }
  .side ul {
    display: grid;
    gap: 1px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .side a {
    display: block;
    padding: calc(6px * var(--pv-d)) calc(10px * var(--pv-d));
    border-radius: calc(7px * var(--pv-rk) + var(--pv-pill));
    color: var(--c-fg);
    font-size: calc(14px * var(--fs-b));
    text-decoration: none;
  }
  .side a:hover {
    background: var(--c-surface);
  }
  .side a.active {
    background: var(--c-surface);
    color: var(--c-primary-text);
    font-weight: 600;
  }

  article {
    display: grid;
    gap: calc(16px * var(--pv-d));
    align-content: start;
    padding: calc(28px * var(--pv-d)) 0 calc(56px * var(--pv-d));
    max-width: 760px;
  }
  .crumbs {
    display: flex;
    align-items: center;
    gap: calc(4px * var(--pv-d));
  }
  .crumbs :global(svg) {
    color: var(--c-muted);
  }
  h1 {
    font-family: var(--pv-body);
    font-size: calc(clamp(30px, 3.6cqi, 40px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.8), 1.8));
    font-weight: 700;
    letter-spacing: -0.025em;
  }
  h2 {
    margin-top: calc(12px * var(--pv-d));
    font-family: var(--pv-body);
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    font-weight: 650;
  }
  .lede {
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    color: var(--c-muted);
  }
  .callout {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: calc(12px * var(--pv-d));
    padding: calc(14px * var(--pv-d)) calc(16px * var(--pv-d));
    border-radius: calc(10px * var(--pv-rk));
    font-size: calc(14px * var(--fs-b));
  }
  .callout p {
    color: var(--c-fg);
  }
  .callout.info {
    background: var(--c-info-soft);
    color: var(--c-info);
  }
  .callout.warning {
    background: var(--c-warning-soft);
    color: var(--c-warning);
  }
  .callout code {
    background: var(--c-bg);
  }

  .code {
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
    overflow: hidden;
    background: var(--c-surface);
    box-shadow: var(--pv-shadow);
  }
  .code-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: calc(6px * var(--pv-d)) calc(8px * var(--pv-d)) calc(6px * var(--pv-d)) calc(14px * var(--pv-d));
    border-bottom: 1px solid var(--c-border);
  }
  .copy {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
    height: calc(28px * var(--pv-d));
    padding: 0 calc(8px * var(--pv-d));
    border: 0;
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    cursor: pointer;
  }
  .copy:hover {
    background: var(--c-raised);
    color: var(--c-fg);
  }
  pre {
    margin: 0;
    padding: calc(16px * var(--pv-d));
    overflow-x: auto;
    font-family: var(--pv-mono);
    font-size: calc(13px * var(--fs-b));
    line-height: calc(1.7 + var(--pv-lshift));
  }
  pre code {
    padding: 0;
    background: none;
    font-size: inherit;
  }
  .k {
    color: var(--c-primary-text);
    font-weight: 500;
  }
  .s {
    color: var(--c-success);
  }
  .t {
    color: var(--c-secondary-text);
  }
  .f {
    color: var(--c-accent-text);
  }
  .c {
    color: var(--c-muted);
  }

  .table-wrap {
    overflow-x: auto;
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
  }
  table {
    width: 100%;
    min-width: 560px;
    border-collapse: collapse;
    font-size: calc(14px * var(--fs-b));
  }
  th,
  td {
    padding: calc(10px * var(--pv-d)) calc(14px * var(--pv-d));
    text-align: left;
    border-bottom: 1px solid var(--c-border);
    vertical-align: top;
  }
  thead th {
    background: var(--c-surface);
    font-weight: 600;
    font-size: calc(13px * var(--fs-b));
    color: var(--c-muted);
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  .mono {
    font-family: var(--pv-mono);
    font-size: calc(13px * var(--fs-b));
  }

  .feedback {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d));
    margin-top: calc(16px * var(--pv-d));
    padding-top: calc(20px * var(--pv-d));
    border-top: 1px solid var(--c-border);
  }
  .voted {
    border-color: var(--c-primary-solid);
    color: var(--c-primary-text);
  }
  .pager {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(12px * var(--pv-d));
  }
  .page-link {
    display: grid;
    gap: 2px;
    padding: calc(14px * var(--pv-d)) calc(16px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
    color: var(--c-fg);
    font-weight: 600;
    text-decoration: none;
  }
  .page-link:hover {
    border-color: var(--c-primary-solid);
  }
  .next {
    text-align: right;
  }

  .toc {
    display: grid;
    gap: calc(8px * var(--pv-d));
    align-content: start;
  }
  .toc a {
    color: var(--c-muted);
    text-decoration: none;
    padding-left: calc(10px * var(--pv-d));
    border-left: 2px solid transparent;
  }
  .toc a.current {
    color: var(--c-primary-text);
    border-left-color: var(--c-primary-solid);
  }

  @container (max-width: 1100px) {
    .body {
      grid-template-columns: 200px minmax(0, 1fr);
    }
    .toc {
      display: none;
    }
  }
  @container (max-width: 760px) {
    .body {
      grid-template-columns: minmax(0, 1fr);
    }
    .side {
      display: none;
    }
    .badge {
      display: none;
    }
  }
  @container (max-width: 480px) {
    .search {
      display: none;
    }
    .top .pbtn {
      margin-left: auto;
    }
    .pager {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
