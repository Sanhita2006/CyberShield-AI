// SIMULATED inventory / posture / intel datasets used by the secondary pages.
// All names, IPs, hashes and actors are fictional demo values.
import type { Severity } from '../types';
import { mulberry32 } from '../utils/format';

/* ---------------- Endpoints ---------------- */
export type EndpointStatus = 'protected' | 'at-risk' | 'isolated' | 'offline';
export interface Endpoint {
  id: string; host: string; os: string; user: string; ip: string; status: EndpointStatus;
  risk: number; agent: string; lastSeen: string; reason: string;
}

export const ENDPOINT_TOTALS = { protected: 7892, atRisk: 23 };

export function buildEndpoints(): Endpoint[] {
  const r = mulberry32(4242);
  const kinds: [string, string][] = [
    ['LAPTOP', 'Windows 11'], ['DESKTOP', 'Windows 11'], ['WS', 'Ubuntu 24.04'], ['MBP', 'macOS 15'], ['SRV', 'Windows Server 2022'], ['LAPTOP', 'Windows 10'],
  ];
  const depts = ['FIN', 'HR', 'DEV', 'SALES', 'OPS', 'EXEC', 'LEGAL', 'IT'];
  const users = ['j.miller', 'a.khan', 's.rossi', 'm.okafor', 'l.chen', 'p.novak', 'd.silva', 'r.das', 'k.tanaka', 'e.ward'];
  const reasons: Record<EndpointStatus, string[]> = {
    protected: ['Healthy'],
    'at-risk': ['Suspicious process ancestry detected', 'Outdated OS patch level', 'Unsigned binary executed', 'Disk encryption policy drift'],
    isolated: ['Quarantined by EDR containment playbook'],
    offline: ['No heartbeat > 24h'],
  };
  const list: Endpoint[] = [];
  for (let i = 0; i < 26; i++) {
    const [kind, os] = kinds[Math.floor(r() * kinds.length)];
    const dept = depts[Math.floor(r() * depts.length)];
    const roll = r();
    const status: EndpointStatus = i === 0 ? 'at-risk' : roll < 0.78 ? 'protected' : roll < 0.9 ? 'at-risk' : roll < 0.95 ? 'isolated' : 'offline';
    const risk = status === 'protected' ? Math.floor(r() * 18) : status === 'at-risk' ? 55 + Math.floor(r() * 40) : status === 'isolated' ? 80 + Math.floor(r() * 15) : 20 + Math.floor(r() * 15);
    list.push({
      id: `ep-${i}`,
      host: i === 0 ? 'FIN-LAPTOP-32' : `${dept}-${kind}-${String(10 + Math.floor(r() * 90)).padStart(2, '0')}`,
      os,
      user: i === 0 ? 'j.miller' : users[Math.floor(r() * users.length)],
      ip: `10.${Math.floor(r() * 12)}.${Math.floor(r() * 250)}.${Math.floor(r() * 250) + 2}`,
      status,
      risk,
      agent: `v${5 + Math.floor(r() * 2)}.${Math.floor(r() * 9)}.${Math.floor(r() * 20)}`,
      lastSeen: status === 'offline' ? `${1 + Math.floor(r() * 6)}d ago` : `${Math.floor(r() * 50) + 1}s ago`,
      reason: reasons[status][Math.floor(r() * reasons[status].length)],
    });
  }
  return list;
}

/* ---------------- Cloud ---------------- */
export interface CloudProvider { name: string; resources: number; atRisk: number; score: number; regions: number; color: string }
export const CLOUD_PROVIDERS: CloudProvider[] = [
  { name: 'AWS', resources: 612, atRisk: 4, score: 94, regions: 9, color: '#ff9900' },
  { name: 'Azure', resources: 391, atRisk: 3, score: 92, regions: 6, color: '#2ea0ff' },
  { name: 'GCP', resources: 253, atRisk: 1, score: 97, regions: 5, color: '#00d6a0' },
];
export interface CloudFinding { id: string; severity: Severity; resource: string; provider: string; issue: string; region: string }
export const CLOUD_FINDINGS: CloudFinding[] = [
  { id: 'cf-1', severity: 'high', resource: 's3://corp-backups-eu', provider: 'AWS', issue: 'S3 bucket policy permits overly broad read access', region: 'eu-west-1' },
  { id: 'cf-2', severity: 'high', resource: 'vm-analytics-03', provider: 'Azure', issue: 'Management port exposed to public internet', region: 'westeurope' },
  { id: 'cf-3', severity: 'medium', resource: 'iam-role/ci-deployer', provider: 'AWS', issue: 'Over-permissive IAM role (wildcard actions)', region: 'global' },
  { id: 'cf-4', severity: 'medium', resource: 'sql-orders-prod', provider: 'Azure', issue: 'Audit logging disabled on database server', region: 'eastus' },
  { id: 'cf-5', severity: 'medium', resource: 'ec2-batch-17', provider: 'AWS', issue: 'Unencrypted EBS volume attached', region: 'us-east-1' },
  { id: 'cf-6', severity: 'low', resource: 'gke-core-1', provider: 'GCP', issue: 'Legacy node image version in use', region: 'europe-west4' },
  { id: 'cf-7', severity: 'low', resource: 'kv-secrets-prod', provider: 'Azure', issue: 'Secret nearing rotation deadline', region: 'eastus' },
  { id: 'cf-8', severity: 'critical', resource: 'rds-billing-replica', provider: 'AWS', issue: 'Public RDS snapshot sharing enabled', region: 'us-west-2' },
];
export const CLOUD_CATEGORIES = [
  { label: 'Identity & Access', value: 31 }, { label: 'Data Exposure', value: 24 }, { label: 'Network Config', value: 19 },
  { label: 'Encryption', value: 14 }, { label: 'Logging & Audit', value: 9 }, { label: 'Patching', value: 3 },
];

/* ---------------- Network ---------------- */
export const NETWORK_TOTALS = { protected: 4325, atRisk: 17 };
export const TOP_TALKERS = [
  { ip: '10.4.12.88', name: 'SRV-DB-02', mbps: 412, flows: 18432, risk: 'low' as Severity },
  { ip: '10.4.9.14', name: 'SRV-APP-11', mbps: 336, flows: 15120, risk: 'low' as Severity },
  { ip: '10.7.31.206', name: 'DEV-WS-114', mbps: 188, flows: 9210, risk: 'medium' as Severity },
  { ip: '10.2.5.41', name: 'FIN-LAPTOP-32', mbps: 141, flows: 7788, risk: 'critical' as Severity },
  { ip: '10.9.1.7', name: 'GW-EDGE-01', mbps: 127, flows: 6611, risk: 'low' as Severity },
  { ip: '10.3.22.130', name: 'HR-DESKTOP-07', mbps: 64, flows: 3022, risk: 'medium' as Severity },
];
export const SEGMENTS = [
  { name: 'Corporate LAN', devices: 2140, health: 98 },
  { name: 'Data Center', devices: 884, health: 96 },
  { name: 'DMZ', devices: 126, health: 91 },
  { name: 'Guest Wi-Fi', devices: 612, health: 88 },
  { name: 'IoT / OT', devices: 563, health: 84 },
];
export const FIREWALL_RULES = [
  { rule: 'BLOCK inbound 23/tcp (telnet)', hits: 8412, action: 'DENY' },
  { rule: 'BLOCK inbound 3389/tcp from non-corp', hits: 3306, action: 'DENY' },
  { rule: 'ALLOW 443/tcp to DMZ web tier', hits: 912344, action: 'ALLOW' },
  { rule: 'BLOCK outbound to threat-feed IPs', hits: 1187, action: 'DENY' },
  { rule: 'ALLOW 5432/tcp app->db (segment)', hits: 441820, action: 'ALLOW' },
];
export const PORTS = [
  { port: '443/tcp', service: 'HTTPS', share: 61 },
  { port: '53/udp', service: 'DNS', share: 14 },
  { port: '22/tcp', service: 'SSH', share: 8 },
  { port: '5432/tcp', service: 'PostgreSQL', share: 7 },
  { port: '3389/tcp', service: 'RDP', share: 4 },
  { port: 'other', service: 'Misc.', share: 6 },
];

/* ---------------- Intelligence ---------------- */
export interface Ioc { value: string; type: 'IP' | 'Domain' | 'SHA-256' | 'URL'; severity: Severity; confidence: number; tag: string; firstSeen: string }
export const IOCS: Ioc[] = [
  { value: '185.234.216.98', type: 'IP', severity: 'high', confidence: 91, tag: 'C2 infrastructure', firstSeen: '2026-11-28' },
  { value: '91.203.44.17', type: 'IP', severity: 'critical', confidence: 96, tag: 'Ransomware staging', firstSeen: '2026-12-02' },
  { value: '45.77.130.201', type: 'IP', severity: 'medium', confidence: 72, tag: 'Credential stuffing', firstSeen: '2026-11-19' },
  { value: 'secure-login-corp.example', type: 'Domain', severity: 'high', confidence: 88, tag: 'Phishing kit', firstSeen: '2026-12-05' },
  { value: 'update-invoice.example', type: 'Domain', severity: 'medium', confidence: 79, tag: 'Malware delivery', firstSeen: '2026-12-01' },
  { value: 'cdn-assets-sync.example', type: 'Domain', severity: 'low', confidence: 58, tag: 'Suspicious DGA', firstSeen: '2026-11-22' },
  { value: 'hxxp://pay-verify.example/login', type: 'URL', severity: 'high', confidence: 93, tag: 'Phishing page', firstSeen: '2026-12-08' },
  { value: '9f2c1d0a7b44e6c3a18b2f5d9e0c7a4b61d3f8e2a5c9b0d7e4f1a2b3c4d5e6f7', type: 'SHA-256', severity: 'critical', confidence: 98, tag: 'Ransomware loader', firstSeen: '2026-12-03' },
  { value: '3b7e5a91c0d2f84a6e1b9c7d5f3a2e0b8c6d4f1a9e7b5c3d1f0a8e6c4b2d9f7a', type: 'SHA-256', severity: 'medium', confidence: 81, tag: 'Info-stealer', firstSeen: '2026-11-30' },
  { value: '103.88.12.250', type: 'IP', severity: 'low', confidence: 49, tag: 'Scanner', firstSeen: '2026-12-09' },
];
export const ACTORS = [
  { name: 'CRIMSON MANTIS', kind: 'Ransomware crew', targets: 'Finance, Healthcare', ttp: 'Phishing → RDP → Encryption', activity: 87 },
  { name: 'SILENT ORCHID', kind: 'Espionage cluster', targets: 'Government, Energy', ttp: 'Spear-phishing → Living-off-the-land', activity: 64 },
  { name: 'COBALT TIDE', kind: 'Initial-access broker', targets: 'Retail, SaaS', ttp: 'Credential stuffing → VPN abuse', activity: 72 },
];
export const MITRE: { tactic: string; hits: number }[] = [
  { tactic: 'Initial Access', hits: 342 }, { tactic: 'Execution', hits: 281 }, { tactic: 'Persistence', hits: 154 },
  { tactic: 'Privilege Escalation', hits: 119 }, { tactic: 'Defense Evasion', hits: 266 }, { tactic: 'Credential Access', hits: 203 },
  { tactic: 'Discovery', hits: 177 }, { tactic: 'Lateral Movement', hits: 96 }, { tactic: 'Collection', hits: 58 },
  { tactic: 'Command and Control', hits: 187 }, { tactic: 'Exfiltration', hits: 41 }, { tactic: 'Impact', hits: 73 },
];

/* ---------------- Compliance ---------------- */
export const COMPLIANCE = [
  { id: 'iso', name: 'ISO 27001', score: 96, controls: '93/97 controls' },
  { id: 'soc2', name: 'SOC 2', score: 98, controls: '61/62 criteria' },
  { id: 'gdpr', name: 'GDPR', score: 94, controls: '88/94 articles mapped' },
  { id: 'hipaa', name: 'HIPAA', score: 95, controls: '52/55 safeguards' },
];
