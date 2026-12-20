import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const domains = ['prayer', 'novena', 'novenaDay', 'devotion', 'rosary', 'saint', 'reading', 'liturgy', 'catechism', 'document', 'pathway', 'module', 'lesson', 'reflection', 'asset', 'other'] as const;
const states = ['RECOVERED', 'PARTIAL', 'MISSING', 'ACCESS_BLOCKED'] as const;
type Domain = typeof domains[number];
type State = typeof states[number];
interface InventoryItem {
  key: string;
  domain: Domain;
  title: string;
  originalLocator: string;
  state: State;
  missingFields: string[];
  recoveryEvidence: string[];
}
function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(nonempty);
}
function validate(value: unknown): InventoryItem[] {
  if (!Array.isArray(value)) throw new Error('Expected an inventory array.');
  const keys = new Set<string>();
  return value.map((raw: unknown, index): InventoryItem => {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid entry ' + index);
    const r = raw as Record<string, unknown>;
    if (!nonempty(r.key) || !nonempty(r.title) || !nonempty(r.originalLocator) ||
        !domains.includes(r.domain as Domain) || !states.includes(r.state as State) ||
        !strings(r.missingFields) || !strings(r.recoveryEvidence)) {
      throw new Error('Incomplete or invalid inventory entry ' + index);
    }
    if (keys.has(r.key)) throw new Error('Duplicate inventory key: ' + r.key);
    keys.add(r.key);
    if (r.state === 'RECOVERED' && r.missingFields.length) throw new Error('Recovered item has missing fields: ' + r.key);
    if (r.state !== 'RECOVERED' && (!r.missingFields.length || !r.recoveryEvidence.length)) {
      throw new Error('Missing item requires identified gaps and evidence: ' + r.key);
    }
    return r as unknown as InventoryItem;
  });
}
function main() {
  const args = process.argv.slice(2);
  if (args.length !== 4 || args[0] !== '--inventory' || args[2] !== '--output') {
    throw new Error('Usage: pnpm content:queue-reproduction --inventory inventory.json --output new-queue.json');
  }
  const items = validate(JSON.parse(readFileSync(resolve(args[1]), 'utf8')));
  const urgent = new Set<Domain>(['prayer', 'novena', 'novenaDay', 'devotion', 'rosary', 'reading', 'liturgy']);
  const queue = items.filter(item => item.state !== 'RECOVERED').map(item => ({
    ...item,
    priority: urgent.has(item.domain) ? 'P1' : 'P2',
    status: item.state === 'ACCESS_BLOCKED' ? 'RECOVERY_ACCESS_PENDING' : 'QUEUED_FOR_REPRODUCTION',
    sourceRequired: true,
    reproductionMode: ['prayer', 'novena', 'novenaDay', 'devotion', 'rosary', 'reading', 'liturgy', 'catechism', 'document'].includes(item.domain)
      ? 'AUTHORITATIVE_SOURCE_RESTORATION'
      : 'EVIDENCED_RECONSTRUCTION',
    verificationStatus: 'UNVERIFIED',
    publicationAuthorized: false,
  })).sort((a,b) => a.priority.localeCompare(b.priority) || a.key.localeCompare(b.key));
  const report = {
    formatVersion: 1,
    inventoryCount: items.length,
    recoveredCount: items.filter(item => item.state === 'RECOVERED').length,
    queuedCount: queue.filter(item => item.status === 'QUEUED_FOR_REPRODUCTION').length,
    accessPendingCount: queue.filter(item => item.status === 'RECOVERY_ACCESS_PENDING').length,
    inventoryCompletenessCertified: false,
    queue,
  };
  writeFileSync(resolve(args[3]), JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify({ inventoryCount: report.inventoryCount, recoveredCount: report.recoveredCount, queuedCount: report.queuedCount, accessPendingCount: report.accessPendingCount }, null, 2));
}
main();
