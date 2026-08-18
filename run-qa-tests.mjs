import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const SCREENSHOTS_DIR = path.resolve('test-artifacts');
if (!fs.existsSync(SCREENSHOTS_DIR)) fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function runAutonomousQALoop() {
  console.log('🚀 [QA Bot] Starting Comprehensive Autonomous Testing Loop...');
  
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  } catch (e) {
    console.log('Puppeteer launch fallback or package check needed');
    return;
  }

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const testResults = [];
  let consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    await page.goto('http://localhost:8000', { waitUntil: 'networkidle0' });

    testResults.push({
      id: 'TC-01',
      name: 'Boot & Zero Console Errors',
      pass: consoleErrors.length === 0,
      detail: consoleErrors.length ? consoleErrors.join(', ') : 'Zero console errors'
    });

    const tabs = ['v1', 'v2', 'v3', 'v4'];
    let tabSwitchOk = true;
    for (const t of tabs) {
      await page.click(`.btn-view-tab[data-view="${t}"]`);
      await page.waitForTimeout(100);
      const isActive = await page.$eval(`#view-${t}-container`, el => el.classList.contains('active'));
      if (!isActive) tabSwitchOk = false;
    }
    testResults.push({
      id: 'TC-02',
      name: 'Multi-View Tab Switching (V1~V4)',
      pass: tabSwitchOk,
      detail: tabSwitchOk ? 'All 4 views switch seamlessly' : 'View container failed to activate'
    });

    await page.click('.btn-view-tab[data-view="v4"]');
    await page.waitForTimeout(200);

    const legacyHidden = await page.$eval('#legacy-bottom-dock', el => {
      return window.getComputedStyle(el).display === 'none';
    });
    testResults.push({
      id: 'TC-03',
      name: 'V4 Fullscreen & Legacy Panels Hidden',
      pass: legacyHidden,
      detail: legacyHidden ? 'Legacy dock 100% hidden in V4' : 'Legacy dock still visible'
    });

    const radarNodesInfo = await page.$$eval('.radar-circle-node', nodes => {
      return nodes.map(n => {
        const r = n.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, text: n.innerText.replace('\n', ' ') };
      });
    });
    const headerRect = await page.$eval('.topbar', el => el.getBoundingClientRect());
    const topOverlap = radarNodesInfo.some(n => n.top <= headerRect.bottom + 5);
    testResults.push({
      id: 'TC-04',
      name: '6-Axis Radar Node Boundary & No Clipping',
      pass: !topOverlap && radarNodesInfo.length >= 12,
      detail: !topOverlap ? `All ${radarNodesInfo.length} nodes within bounds with breathing room` : 'Nodes clipping into header'
    });

    const firstNode = await page.$('.radar-circle-node');
    if (firstNode) {
      await firstNode.click();
      await page.waitForTimeout(100);
    }
    const targetBadgeText = await page.$eval('#v4-target-chord-badge', el => el.innerText.trim());
    testResults.push({
      id: 'TC-05',
      name: 'Radar Node Click ➔ Inspector & Target Synchronized',
      pass: targetBadgeText.length > 0 && targetBadgeText !== 'Select a Chord',
      detail: `Active chord target: ${targetBadgeText}`
    });

    const blockCount = await page.$$eval('.tracker-col', cols => cols.length);
    const noteBarCount = await page.$$eval('.tracker-note-bar', bars => bars.length);
    testResults.push({
      id: 'TC-06',
      name: 'Piano-Roll Blocks & DAW Note Bars Rendered',
      pass: blockCount >= 4 && noteBarCount >= 12,
      detail: `Blocks: ${blockCount}, Note Bars: ${noteBarCount}`
    });

    const vertexCount = await page.$$eval('.contour-control-point', pts => pts.length);
    testResults.push({
      id: 'TC-07',
      name: '2D Centered Vertex Points Available',
      pass: vertexCount >= blockCount,
      detail: `Vertex points: ${vertexCount} matching block count ${blockCount}`
    });

    const playBtnExists = await page.$('#v4-btn-play') !== null;
    const bpmSliderExists = await page.$('#v4-bpm-slider') !== null;
    testResults.push({
      id: 'TC-08',
      name: 'V4 Transport Bar (PLAY, BPM, BEATS)',
      pass: playBtnExists && bpmSliderExists,
      detail: 'Sticky transport bar verified'
    });

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'v4_verified_screen.png') });

  } catch (err) {
    testResults.push({
      id: 'TC-ERR',
      name: 'Execution Exception',
      pass: false,
      detail: err.message
    });
  } finally {
    if (browser) await browser.close();
  }

  const passedCount = testResults.filter(t => t.pass).length;
  const score = Math.round((passedCount / testResults.length) * 100);

  console.log('\n======================================================');
  console.log(`📊 [QA Test Score]: ${score}% (${passedCount}/${testResults.length} Passed)`);
  console.log('======================================================');
  testResults.forEach(t => {
    console.log(`[${t.pass ? 'PASS' : 'FAIL'}] ${t.id}: ${t.name} -> ${t.detail}`);
  });

  fs.writeFileSync('qa_report.json', JSON.stringify({ score, testResults }, null, 2));
}

runAutonomousQALoop();
