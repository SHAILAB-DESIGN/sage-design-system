import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const checker = fileURLToPath(new URL('../../sage-design-system/scripts/check_project_compliance.py', import.meta.url));
const output = new URL('../design/showcase-report.json', import.meta.url);
const args = [checker, root, '--strict', '--exclude', 'packages', '--exclude', 'artifacts', '--json'];
const result = spawnSync('python', args, { encoding: 'utf8' });
let details = null;
try {
    details = JSON.parse(result.stdout);
} catch {
    // The human-readable output below remains the primary diagnostic on parser failure.
}
const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    command: 'python ../sage-design-system/scripts/check_project_compliance.py . --strict --exclude packages --exclude artifacts --json',
    passed: result.status === 0,
    details,
};
await writeFile(output, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (!details) throw new Error('Design checker did not return a JSON report.');
process.exit(result.status ?? 1);
