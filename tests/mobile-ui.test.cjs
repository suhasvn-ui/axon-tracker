const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('mobile project navigation uses accessible icon buttons and names the selected view', () => {
  const nav = html.match(/<nav id="main-nav"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav, 'project navigation should exist');
  const buttons = [...nav.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  const expected = [
    ['transactions', 'Expenses'],
    ['ledger', 'Master ledger'],
    ['dashboard', 'Dashboard'],
    ['cashflow', 'Cashflow'],
    ['gantt', 'Task tracker'],
    ['workbook', 'Workbook']
  ];

  assert.equal(buttons.length, expected.length);
  expected.forEach(([tab, label], index) => {
    const [, attributes, content] = buttons[index];
    assert.match(attributes, new RegExp(`data-tab="${tab}"`));
    assert.match(attributes, new RegExp(`aria-label="${label}"`));
    assert.match(content, /<span class="nav-glyph" aria-hidden="true"><svg class="nav-icon"/);
    assert.equal(content.match(/class="nav-label"/)?.length, 1);
  });

  const mobileStyles = html.slice(html.indexOf('@media (max-width: 680px)'), html.indexOf('@media (max-width: 380px)'));
  assert.match(mobileStyles, /grid-template-columns:\s*52px\s+minmax\(0,\s*1fr\)/);
  assert.match(mobileStyles, /\.project-nav-list \.nav-label\s*\{\s*display:\s*none;/);
  assert.match(mobileStyles, /\.mobile-current-tab-name\s*\{\s*display:\s*block;/);
  assert.match(mobileStyles, /\.project-context-left\s*\{\s*width:\s*100%;\s*flex-wrap:\s*wrap;/);
  assert.match(mobileStyles, /\.project-context-left > div \{\s*min-width:\s*0;\s*flex:\s*1 1 130px;/);
  assert.doesNotMatch(html, /class="app-main[^"]*overflow-x-hidden/);
  const activateTab = html.slice(html.indexOf('function activateTab('), html.indexOf('\n  function toCSV(', html.indexOf('function activateTab(')));
  assert.match(activateTab, /setAttribute\('aria-current', 'page'\)/);
  assert.match(activateTab, /active-tab-name/);
});

test('master ledger provides a keyboard-accessible native touch scroll region', () => {
  const scrollRegion = html.match(/<div id="ledger-scroll"([^>]*)>/)?.[1];
  assert.ok(scrollRegion, 'master ledger scroll region should exist');
  assert.match(scrollRegion, /role="region"/);
  assert.match(scrollRegion, /aria-label="[^"]*scroll horizontally[^"]*"/);
  assert.match(scrollRegion, /tabindex="0"/);

  const scrollStyles = html.match(/#ledger-scroll\s*\{([^}]+)\}/)?.[1];
  assert.ok(scrollStyles, 'master ledger scroll styles should exist');
  assert.match(scrollStyles, /overflow-x:\s*scroll/);
  assert.match(scrollStyles, /-webkit-overflow-scrolling:\s*touch/);
  assert.match(scrollStyles, /touch-action:\s*pan-x\s+pan-y/);
  assert.match(html, /#ledger\s*\{\s*width:\s*max-content;\s*min-width:\s*1100px;/);
  assert.match(html, /Swipe left or right to view all columns/);
});

test('expense form uses compact spacing while retaining mobile touch targets', () => {
  assert.match(html, /<div id="expense-form-card" class="card">[\s\S]*?<form id="expense-form"/);
  assert.match(html, /#expense-form > \* \+ \*\s*\{\s*margin-top:\s*\.45rem/);
  assert.match(html, /#expense-form-card input:not\(\[type="hidden"\]\), #expense-form-card select\s*\{\s*min-height:\s*36px/);
  const mobileStyles = html.slice(html.indexOf('@media (max-width: 680px)'), html.indexOf('@media (max-width: 380px)'));
  assert.match(mobileStyles, /#expense-form-card input:not\(\[type="hidden"\]\), #expense-form-card select \{ min-height: 40px/);
});

test('Axon Projects name and Northstar tagline are consistent in the interface', () => {
  assert.match(html, /<title>Axon Projects - Expense, Task & Workbook Tracker<\/title>/);
  assert.match(html, /<div class="text-sm font-bold tracking-tight text-white leading-none">Axon Projects<\/div>/);
  assert.match(html, /<div class="text-\[0\.62rem\] text-slate-400 leading-none mt-1">Quality is our Northstar<\/div>/);
  assert.doesNotMatch(html, /Axon Builds|Axon Constructions|AXON CONSTRUCTION CONTROL|PROJECT CONTROL STUDIO/);
});

test('master ledger filters remain available in a compact accessible funnel popover', () => {
  const popover = html.match(/<details id="ledger-filter-popover"[\s\S]*?<\/details>/)?.[0];
  assert.ok(popover, 'ledger filter popover should exist');
  assert.match(popover, /aria-label="Open expense filters"/);
  for (const id of ['searchText', 'filterCategory', 'filterStatus', 'filterMode', 'applyFilters', 'clearFilters']) {
    assert.match(popover, new RegExp(`id="${id}"`));
  }
  assert.match(popover, /aria-label="Filter by category"/);
  assert.match(html, /\.ledger-filter-panel\s*\{\s*width:\s*min\(360px,\s*calc\(100vw - 24px\)\);/);
  assert.ok(html.includes("$('applyFilters')?.addEventListener('click', renderLedger);"));
  assert.ok(html.includes("$('searchText')?.addEventListener('input', renderLedger);"));
  assert.ok(html.includes("$('clearFilters')?.addEventListener('click', () => { $('searchText').value = ''; $('filterCategory').value = ''; $('filterStatus').value = ''; $('filterMode').value = ''; renderLedger(); });"));
});

test('dashboard KPI visibility controls stay compact and preserve preference handling', () => {
  const popover = html.match(/<details id="dashboard-customizer-menu"[\s\S]*?<\/details>/)?.[0];
  assert.ok(popover, 'dashboard customizer popover should exist');
  assert.match(popover, /aria-label="Customize dashboard widgets"/);
  assert.match(popover, /id="dashboard-customizer"/);
  assert.match(popover, /id="reset-dashboard-prefs"/);
  assert.match(html, /dashboardPrefs\[key\] = checkbox\.checked/);
  assert.match(html, /dashboardPrefs\[key\] !== false/);
  assert.match(html, /class="dashboard-kpi-grid grid/);
  assert.match(html, /\.dashboard-customizer-panel\s*\{\s*width:\s*min\(420px,\s*calc\(100vw - 24px\)\);/);
});
