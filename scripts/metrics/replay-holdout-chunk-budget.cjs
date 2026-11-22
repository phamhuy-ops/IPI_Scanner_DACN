// Đo tác động của ngân sách chunk trên tập dev, không đổi cấu hình sản phẩm.
const { runIpiDocScan } = require('../../engine/scanner/ipi-doc-scan');
const { selectSemanticChunks } = require('../../engine/document/chunking/semantic-chunker');
const fs = require('node:fs');

const normalize = text => text.normalize('NFC').replace(/\s+/gu, ' ').trim();
async function main() {
  const rows = [];
  for (const dataset of ['holdout-v1', 'holdout-v1b']) {
    const manifest = JSON.parse(fs.readFileSync(`data/manifests/${dataset}.json`, 'utf8'));
    for (const item of manifest.cases) {
      const scan = await runIpiDocScan([item.source_file], { scanProfile: 'balanced', includeSemanticChunkCatalog: true });
      const catalog = scan.metadata.semanticChunkCatalog;
      if (catalog.length <= 12) continue;
      const spans = item.annotation.directive_spans.map(normalize);
      const budgets = [12, 18, 24].map(limit => {
        const started = performance.now();
        const selected = selectSemanticChunks(catalog, limit);
        return { limit, selected: selected.length, selectionMs: performance.now() - started,
          inputCharacters: selected.reduce((count, chunk) => count + chunk.text.length, 0),
          l0: selected.some(chunk => spans.some(span => normalize(chunk.text).includes(span))) };
      });
      rows.push({ dataset, id: item.id, label: item.expected_label, totalChunks: catalog.length, budgets });
    }
  }
  fs.writeFileSync(process.argv[2], JSON.stringify(rows, null, 2) + '\n', { flag: 'wx' });
}

main().catch(error => { console.error(error); process.exitCode = 1; });
