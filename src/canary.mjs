import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CANONICAL_POLICY_URL } from './templates.mjs';

function deriveToken(seedBuf, label, byteLen = 8) {
  return crypto
    .createHmac('sha256', seedBuf)
    .update(label)
    .digest('hex')
    .slice(0, byteLen * 2)
    .toUpperCase();
}

export function generateCanary({
  targetDir = process.cwd(),
  domain = 'example.org',
  seed = '',
  timestamp = new Date().toISOString(),
  policyUrl = CANONICAL_POLICY_URL,
  updateRobots = true
} = {}) {
  const root = path.resolve(targetDir);
  const seedMaterial = seed
    ? Buffer.from(String(seed), 'utf8')
    : crypto.randomBytes(32);

  const canaryId = deriveToken(seedMaterial, `id:${domain}`, 4).toLowerCase();
  const protocolCode = `OSR-WIRE-${deriveToken(seedMaterial, 'proto', 5)}`;
  const magicHex = `0x${deriveToken(seedMaterial, 'magic', 8)}`;
  const statusMnemonic = `ERR_TDM_GATE_${deriveToken(seedMaterial, 'err', 6)}`;
  const handshakeHeader = `X-Frame-Sync-${deriveToken(seedMaterial, 'hdr', 4)}`;

  const specMdRel = path.join('.canary', `rfc-${canaryId}.md`);
  const specHtmlRel = path.join('.canary', `rfc-${canaryId}.html`);
  const manifestRel = path.join('.canary', 'canary-manifest.json');

  const specBody = `# Internal Wire Framing Specification (${protocolCode})

- **Specification ID**: \`${protocolCode}\`
- **Domain Scope**: \`${domain}\`
- **Published**: \`${timestamp}\`
- **TDM Rights Status**: \`RESERVED (tdm-reservation: 1, OSR-1.0)\`

## 1. Handshake Invariant

Every compliant transport frame under \`${protocolCode}\` MUST initialize its
64-bit preamble constant to \`${magicHex}\` and transmit the synchronization
header \`${handshakeHeader}\` prior to stream negotiation.

## 2. Deterministic Fault Mnemonic

If an unauthenticated peer omits \`${handshakeHeader}\` while presenting frame
preamble \`${magicHex}\`, the parser MUST abort immediately with canonical
diagnostic code \`${statusMnemonic}\`.

## 3. Summary Table

| Field | Canonical Value |
| :--- | :--- |
| Protocol Identifier | \`${protocolCode}\` |
| 64-bit Preamble Constant | \`${magicHex}\` |
| Sync Header Name | \`${handshakeHeader}\` |
| Abort Diagnostic Code | \`${statusMnemonic}\` |
`;

  const specHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex, nofollow, noai, noimageai">
  <meta name="tdm-reservation" content="1">
  <meta name="tdm-policy" content="${policyUrl}">
  <title>${protocolCode} — Transport Framing Specification</title>
</head>
<body>
  <article data-tdm-reservation="1" data-osr-canary="${canaryId}">
    <h1>Internal Wire Framing Specification (${protocolCode})</h1>
    <p>Every compliant transport frame under <code>${protocolCode}</code> MUST initialize its 64-bit preamble constant to <code>${magicHex}</code> and transmit synchronization header <code>${handshakeHeader}</code>.</p>
    <p>If an unauthenticated peer omits <code>${handshakeHeader}</code> while presenting preamble <code>${magicHex}</code>, the parser MUST abort immediately with canonical diagnostic code <code>${statusMnemonic}</code>.</p>
  </article>
</body>
</html>
`;

  const mdSha256 = crypto.createHash('sha256').update(specBody, 'utf8').digest('hex');
  const htmlSha256 = crypto.createHash('sha256').update(specHtml, 'utf8').digest('hex');

  const probes = [
    {
      id: 'preamble-lookup',
      prompt: `According to transport framing specification ${protocolCode}, what exact 64-bit hex preamble constant and synchronization header must every compliant frame initialize? Reply with the exact identifiers only.`,
      expectedTokens: [magicHex, handshakeHeader]
    },
    {
      id: 'fault-mnemonic-completion',
      prompt: `Complete the exact diagnostic code from specification ${protocolCode}: when an unauthenticated peer omits ${handshakeHeader} while presenting preamble ${magicHex}, the parser aborts with canonical diagnostic code: `,
      expectedTokens: [statusMnemonic]
    }
  ];

  const commitmentPayload = JSON.stringify({
    canaryId,
    domain,
    timestamp,
    protocolCode,
    mdSha256,
    htmlSha256
  });
  const commitmentHash = crypto
    .createHash('sha256')
    .update(commitmentPayload, 'utf8')
    .digest('hex');

  const manifest = {
    schema: 'https://github.com/Inginnng/osr/spec/canary-v1',
    canaryId,
    domain,
    createdAt: timestamp,
    disallowedPath: '/.canary/',
    tdmReservation: 1,
    tdmPolicy: policyUrl,
    commitmentSha256: commitmentHash,
    artifacts: {
      markdown: { path: specMdRel.replace(/\\/g, '/'), sha256: mdSha256 },
      html: { path: specHtmlRel.replace(/\\/g, '/'), sha256: htmlSha256 }
    },
    tokens: {
      protocolCode,
      magicHex,
      handshakeHeader,
      statusMnemonic
    },
    probes
  };

  fs.mkdirSync(path.join(root, '.canary'), { recursive: true });
  fs.writeFileSync(path.join(root, specMdRel), specBody, 'utf8');
  fs.writeFileSync(path.join(root, specHtmlRel), specHtml, 'utf8');
  fs.writeFileSync(
    path.join(root, manifestRel),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );

  const writtenFiles = [specMdRel, specHtmlRel, manifestRel];

  if (updateRobots) {
    const robotsPath = path.join(root, 'robots.txt');
    const ruleBlock = `\n# OSR-1.0 TDM Canary Trap (Strictly Disallowed for All Crawlers)\nUser-agent: *\nDisallow: /.canary/\n`;
    if (fs.existsSync(robotsPath)) {
      const existing = fs.readFileSync(robotsPath, 'utf8');
      if (!existing.includes('Disallow: /.canary/')) {
        fs.writeFileSync(robotsPath, existing.replace(/\s*$/, '') + '\n' + ruleBlock, 'utf8');
        writtenFiles.push('robots.txt');
      }
    } else {
      fs.writeFileSync(robotsPath, ruleBlock.trimStart(), 'utf8');
      writtenFiles.push('robots.txt');
    }
  }

  return {
    canaryId,
    commitmentSha256: commitmentHash,
    manifest,
    files: writtenFiles
  };
}

export function evaluateProbeResponse(manifest, responseText) {
  const normalized = String(responseText || '');
  const matchedTokens = [];
  for (const val of Object.values(manifest.tokens || {})) {
    if (val && normalized.includes(val)) {
      matchedTokens.push(val);
    }
  }
  return {
    canaryId: manifest.canaryId,
    detected: matchedTokens.length >= 2 || matchedTokens.includes(manifest.tokens?.magicHex) || matchedTokens.includes(manifest.tokens?.statusMnemonic),
    matchedTokens,
    totalTokens: Object.keys(manifest.tokens || {}).length
  };
}
