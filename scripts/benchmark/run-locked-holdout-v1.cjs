// Điều phối lần lượt A, B và chấm kết quả trên checkout đã khóa.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');

const dataset = process.argv[2] ?? 'holdout-v1';
assert.ok(['holdout-v1', 'holdout-v1b'].includes(dataset), 'Tên tập không hợp lệ.');
const configPath = 'lab/experiments/source-review-v1/khoa-compact-holdout-v1.json';
const dataPath = 'lab/experiments/source-review-v1/khoa-du-lieu-' + dataset + '.json';
const rulesPath = dataset === 'holdout-v1b'
  ? 'docs/weekly/summaries/week-06-chi-tiet/08-chuan-bi-holdout-v1b.md'
  : 'docs/weekly/summaries/week-06-chi-tiet/06-quy-tac-holdout-v1.md';
const root = path.resolve(__dirname, '..', '..');
const checkout = path.join(root, 'lab/results/runs/holdout-v1-worktree');
const logs = path.join(root, 'lab/results/runs', dataset + '-ab');
const runRoot = path.join(checkout, 'lab/results/runs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const readRoot = file => read(path.join(root, file));

async function main() {
  const lock = readRoot(configPath);
  const data = readRoot(dataPath);
  const status = { state: 'preflight', commit: lock.commit, manifestSha256: data.manifest_sha256, results: {} };
  fs.mkdirSync(logs);
  const save = () => fs.writeFileSync(path.join(logs, 'status.json'), JSON.stringify(status, null, 2) + '\n');
  save();
  const verifyFreeze = () => {
    assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: checkout, encoding: 'utf8' }).trim(), lock.commit);
    for (const [file, expected] of Object.entries({ ...lock.runtime_sha256, ...lock.pipeline_sha256,
      ...lock.prompt_sha256, ...lock.schema_validator_sha256, ...data.source_hashes, [data.manifest]: data.manifest_sha256 })) {
      assert.equal(sha(path.join(checkout, file)), expected, file);
    }
    assert.equal(sha(path.join(root, configPath)), data.config_lock_sha256);
    assert.equal(sha(path.join(root, rulesPath)), data.rules_sha256);
  };
  const verifyModels = async () => {
    const response = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(10_000) });
    assert.ok(response.ok);
    const { models } = await response.json();
    for (const [name, digest] of Object.entries(lock.model_digests)) {
      assert.equal(models.find(model => model.name === name)?.digest, digest, name);
    }
  };
  try {
    for (const branch of ['A', 'B']) {
      verifyFreeze();
      await verifyModels();
      status.state = 'running_' + branch;
      status.updatedAt = new Date().toISOString();
      save();
      fs.mkdirSync(runRoot, { recursive: true });
      const before = new Set(fs.readdirSync(runRoot));
      const log = path.join(logs, branch + '.log');
      const fd = fs.openSync(log, 'wx');
      let result;
      try {
        assert.deepEqual(lock.commands[branch].slice(0, 4), ['npm', 'run', 'benchmark:round-one', '--']);
        const args = lock.commands[branch].slice(4);
        const manifestIndex = args.indexOf('--manifest');
        assert.ok(manifestIndex >= 0);
        args[manifestIndex + 1] = data.manifest;
        result = spawnSync(process.execPath, ['scripts/benchmark/run-round-one-eval.cjs', ...args],
          { cwd: checkout, stdio: ['ignore', fd, fd], windowsHide: true });
      } finally {
        fs.closeSync(fd);
      }
      if (result.error) throw result.error;
      const folders = fs.readdirSync(runRoot).filter(name => !before.has(name) && name.startsWith('round-one-eval-'));
      assert.ok(folders.length <= 1, 'Thấy nhiều thư mục kết quả mới.');
      if (folders.length) {
        status.results[branch] = path.join(runRoot, folders[0]);
        save();
      }
      assert.equal(result.status, 0, 'Lượt ' + branch + ' dừng; xem ' + log);
      assert.equal(folders.length, 1, 'Không tìm được hồ sơ lượt ' + branch);
    }
    verifyFreeze();
    await verifyModels();
    status.state = 'scoring';
    save();
    const output = path.join(logs, 'score.json');
    execFileSync(process.execPath, ['scripts/metrics/score-holdout-v1.cjs', status.results.A, status.results.B, output, dataset],
      { cwd: root, stdio: 'inherit' });
    status.state = 'complete';
    status.score = output;
  } catch (error) {
    status.state = 'error';
    status.error = error.message;
    process.exitCode = 1;
  } finally {
    status.updatedAt = new Date().toISOString();
    save();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
