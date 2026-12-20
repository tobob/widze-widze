/** Prints Edyta's clips (pl, en) as JSON for the voice pipeline: npx tsx tools/voice/lines.ts > lines.json (same as npm run voice-manifest). */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
process.stdout.write(execFileSync('npx', ['tsx', join(__dirname, '../../scripts/voice-manifest.ts')], { encoding: 'utf8' }));
