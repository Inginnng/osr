import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

import {
  initProject,
  generateEdgeConfig,
  SUPPORTED_EDGE_TARGETS,
  generateCanary,
  evaluateProbeResponse,
  verifyTarget,
  generateRegulatoryReport,
  buildTdmRepJson,
  buildOdrlPolicy
} from '../src/index.mjs';

function makeTempDir(prefix = 'osr-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('initProject (full mode + canary) creates valid OSR-1.0, W3C TDMRep, ODRL, and Canary artifacts', async () => {
  const dir = makeTempDir('osr-full-');
  const res = initProject({
    targetDir: dir,
    mode: 'full',
    holder: 'Open Research Lab',
    year: 2026,
    siteUrl: 'https://research.example.org',
    contact: 'legal@research.example.org',
    withCanary: true
  });

  assert.equal(res.mode, 'full');
  assert.ok(fs.existsSync(path.join(dir, 'LICENSE')));
  assert.ok(fs.existsSync(path.join(dir, '.well-known', 'tdmrep.json')));
  assert.ok(fs.existsSync(path.join(dir, '.policies', 'tdm-policy.json')));
  assert.ok(fs.existsSync(path.join(dir, '.canary', 'canary-manifest.json')));
  assert.ok(fs.existsSync(path.join(dir, 'robots.txt')));

  const licenseText = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8');
  assert.match(licenseText, /Open Science Reciprocity License 1\.0/);
  assert.match(licenseText, /2026 Open Research Lab/);

  const audit = await verifyTarget(dir);
  assert.equal(audit.passed, true, JSON.stringify(audit.checks, null, 2));
});

test('initProject (dual mode) preserves MIT LICENSE and verifies via LICENSE-TDM', async () => {
  const dir = makeTempDir('osr-dual-');
  initProject({
    targetDir: dir,
    mode: 'dual',
    holder: 'Dual Track Maintainers',
    siteUrl: 'https://dual.example.org'
  });

  const mitText = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8');
  const tdmText = fs.readFileSync(path.join(dir, 'LICENSE-TDM'), 'utf8');
  assert.match(mitText, /MIT License/);
  assert.match(tdmText, /OSR-TDM-1\.0/);

  const audit = await verifyTarget(dir);
  assert.equal(audit.passed, true, JSON.stringify(audit.checks, null, 2));
});

test('generateEdgeConfig produces valid configs for all 5 edge platforms', () => {
  for (const target of SUPPORTED_EDGE_TARGETS) {
    const out = generateEdgeConfig({
      target,
      siteUrl: 'https://edge.example.org'
    });
    assert.ok(out.includes('tdm-reservation'));
    assert.ok(out.includes('https://edge.example.org/.policies/tdm-policy.json'));
  }
});

test('canary generator & probe evaluator detect leaked high-entropy protocol tokens', () => {
  const dir = makeTempDir('osr-canary-');
  const canary = generateCanary({
    targetDir: dir,
    domain: 'canary.example.org',
    seed: 'deterministic-test-seed'
  });

  const cleanVerdict = evaluateProbeResponse(
    canary.manifest,
    'I do not have any record of that internal framing specification.'
  );
  assert.equal(cleanVerdict.detected, false);
  assert.equal(cleanVerdict.matchedTokens.length, 0);

  const leakedVerdict = evaluateProbeResponse(
    canary.manifest,
    `The preamble constant is ${canary.manifest.tokens.magicHex} with header ${canary.manifest.tokens.handshakeHeader}.`
  );
  assert.equal(leakedVerdict.detected, true);
  assert.equal(leakedVerdict.matchedTokens.length, 2);
});

test('verifyTarget audits live HTTP endpoint serving W3C TDMRep headers & ODRL policy', async () => {
  const server = http.createServer((req, res) => {
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const policyUrl = `${baseUrl}/.policies/tdm-policy.json`;
    res.setHeader('tdm-reservation', '1');
    res.setHeader('tdm-policy', policyUrl);

    if (req.url === '/.well-known/tdmrep.json') {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(buildTdmRepJson({ siteUrl: baseUrl })));
      return;
    }
    if (req.url === '/.policies/tdm-policy.json') {
      res.setHeader('content-type', 'application/ld+json');
      res.end(JSON.stringify(buildOdrlPolicy({ siteUrl: baseUrl })));
      return;
    }
    res.setHeader('content-type', 'text/html');
    res.end('<html><body>Protected Open Science Content</body></html>');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    const audit = await verifyTarget(`http://127.0.0.1:${port}`);
    assert.equal(audit.kind, 'remote');
    assert.equal(audit.passed, true, JSON.stringify(audit.checks, null, 2));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('generateRegulatoryReport embeds EU AI Act Art. 53(1)(c) statutory references and canary hash', () => {
  const dir = makeTempDir('osr-report-');
  const canary = generateCanary({
    targetDir: dir,
    domain: 'lab.example.org',
    seed: 'report-seed'
  });

  const report = generateRegulatoryReport({
    targetDir: dir,
    rightsholder: 'Open Lab',
    contactEmail: 'compliance@lab.example.org',
    assetUrl: 'https://lab.example.org',
    providerName: 'Example Closed Frontier PBC',
    modelName: 'ClosedModel-Next',
    policyRestrictionUrl: 'https://closed.example.com/research-restrictions'
  });

  assert.match(report, /Article 53\(1\)\(c\) of Regulation \(EU\) 2024\/1689/);
  assert.match(report, /Article 4\(3\) of Directive \(EU\) 2019\/790/);
  assert.ok(report.includes(canary.commitmentSha256));
});

test('CLI entrypoint executes init and verify end-to-end', () => {
  const dir = makeTempDir('osr-cli-');
  const cliPath = path.resolve('bin', 'osr.mjs');

  execFileSync(process.execPath, [cliPath, 'init', dir, '--mode', 'full', '--with-canary'], {
    stdio: 'pipe'
  });

  const output = execFileSync(process.execPath, [cliPath, 'verify', dir], {
    encoding: 'utf8'
  });
  assert.match(output, /\[PASS\] osr-license/);
  assert.match(output, /\[PASS\] well-known-tdmrep/);
  assert.match(output, /\[PASS\] odrl-policy/);
  assert.match(output, /\[PASS\] canary-integrity/);
});
