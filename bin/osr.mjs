#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  initProject,
  generateEdgeConfig,
  SUPPORTED_EDGE_TARGETS,
  generateCanary,
  evaluateProbeResponse,
  verifyTarget,
  generateRegulatoryReport
} from '../src/index.mjs';

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx !== -1) {
        flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (token === '-h') {
      flags.help = true;
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function printHelp() {
  console.log(`OSR — Open Science Reciprocity (OSR-1.0) & W3C TDMRep Toolkit

Usage:
  osr init [dir] [--mode full|dual] [--holder "Name"] [--url "https://..."] [--contact "email"] [--with-canary] [--force]
  osr edge --target <${SUPPORTED_EDGE_TARGETS.join('|')}> [--url "https://..."] [--out <file>]
  osr canary generate [dir] [--domain "example.org"] [--seed "secret"]
  osr canary check --manifest <.canary/canary-manifest.json> --response "<model output>"
  osr verify [dir-or-url]
  osr report [--holder "Name"] [--email "you@domain"] [--url "https://..."] [--provider "Lab"] [--model "Model"] [--out <file>]

Examples:
  osr init . --mode full --holder "Jane Doe" --url "https://janedoe.dev" --with-canary
  osr init . --mode dual --holder "Acme OSS"
  osr edge --target cloudflare --url "https://janedoe.dev" --out worker.js
  osr verify .
  osr verify https://janedoe.dev
  osr report --provider "Anthropic, PBC" --model "Claude Opus" --out art53-notice.md
`);
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const cmd = positionals[0];

  if (!cmd || flags.help) {
    printHelp();
    process.exit(0);
  }

  try {
    if (cmd === 'init') {
      const targetDir = positionals[1] || '.';
      const result = initProject({
        targetDir,
        mode: flags.mode || 'full',
        holder: flags.holder || 'The Project Authors',
        year: flags.year || new Date().getUTCFullYear(),
        siteUrl: flags.url || '',
        contact: flags.contact || '',
        withCanary: Boolean(flags['with-canary']),
        force: Boolean(flags.force)
      });
      console.log(`Initialized OSR-1.0 (${result.mode} mode) in ${result.root}`);
      for (const f of result.createdFiles) {
        console.log(`  + ${f}`);
      }
      if (result.canary) {
        console.log(`  * Canary ID: ${result.canary.canaryId} (SHA-256: ${result.canary.commitmentSha256})`);
      }
      return;
    }

    if (cmd === 'edge') {
      const target = flags.target || positionals[1] || 'cloudflare';
      const config = generateEdgeConfig({
        target,
        siteUrl: flags.url || '',
        holder: flags.holder || 'Copyright Holder (OSR-1.0 Adopter)',
        contact: flags.contact || ''
      });
      if (flags.out) {
        const outPath = path.resolve(String(flags.out));
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, config, 'utf8');
        console.log(`Wrote ${target} edge configuration to ${outPath}`);
      } else {
        process.stdout.write(config);
      }
      return;
    }

    if (cmd === 'canary') {
      const sub = positionals[1] || 'generate';
      if (sub === 'generate') {
        const targetDir = positionals[2] || '.';
        const res = generateCanary({
          targetDir,
          domain: flags.domain || flags.url || 'example.org',
          seed: flags.seed || '',
          updateRobots: flags['no-robots'] ? false : true
        });
        console.log(`Generated OSR-1.0 Canary Trap [${res.canaryId}]`);
        console.log(`  Commitment SHA-256: ${res.commitmentSha256}`);
        for (const f of res.files) {
          console.log(`  + ${f}`);
        }
        return;
      }
      if (sub === 'check') {
        const manifestFile = flags.manifest || path.join('.canary', 'canary-manifest.json');
        const manifest = JSON.parse(fs.readFileSync(path.resolve(String(manifestFile)), 'utf8'));
        const responseText = flags['response-file']
          ? fs.readFileSync(path.resolve(String(flags['response-file'])), 'utf8')
          : String(flags.response || '');
        const verdict = evaluateProbeResponse(manifest, responseText);
        console.log(JSON.stringify(verdict, null, 2));
        process.exit(verdict.detected ? 2 : 0);
      }
      throw new Error(`Unknown canary subcommand "${sub}". Use "generate" or "check".`);
    }

    if (cmd === 'verify') {
      const target = positionals[1] || '.';
      const result = await verifyTarget(target);
      console.log(`OSR-1.0 & W3C TDMRep Audit (${result.kind}): ${result.target}`);
      for (const c of result.checks) {
        const icon = c.passed ? '[PASS]' : '[FAIL]';
        console.log(`  ${icon} ${c.name}: ${c.detail}`);
      }
      if (!result.passed) {
        process.exit(1);
      }
      return;
    }

    if (cmd === 'report') {
      const doc = generateRegulatoryReport({
        targetDir: flags.dir || '.',
        rightsholder: flags.holder,
        contactEmail: flags.email || flags.contact,
        assetUrl: flags.url,
        providerName: flags.provider,
        modelName: flags.model,
        policyRestrictionUrl: flags['policy-url'],
        evidenceNotes: flags.notes || ''
      });
      if (flags.out) {
        const outPath = path.resolve(String(flags.out));
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, doc, 'utf8');
        console.log(`Wrote EU AI Act Art. 53(1)(c) regulatory notice to ${outPath}`);
      } else {
        process.stdout.write(doc);
      }
      return;
    }

    throw new Error(`Unknown command "${cmd}". Run "osr --help" for usage.`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
