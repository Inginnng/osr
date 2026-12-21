import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function validateTdmRepStructure(data) {
  const issues = [];
  if (!Array.isArray(data) || data.length === 0) {
    issues.push('tdmrep.json must be a non-empty JSON array of reservation rules.');
    return { valid: false, issues, rootPolicyUrl: null };
  }

  const rootRule = data.find((r) => r && r.location === '/');
  if (!rootRule) {
    issues.push('tdmrep.json is missing a root rule with "location": "/".');
    return { valid: false, issues, rootPolicyUrl: null };
  }

  if (rootRule['tdm-reservation'] !== 1) {
    issues.push(`Root rule "tdm-reservation" must equal 1 (got ${JSON.stringify(rootRule['tdm-reservation'])}).`);
  }

  if (typeof rootRule['tdm-policy'] !== 'string' || !rootRule['tdm-policy'].trim()) {
    issues.push('Root rule is missing a valid "tdm-policy" URL string.');
  }

  return {
    valid: issues.length === 0,
    issues,
    rootPolicyUrl: rootRule['tdm-policy'] || null
  };
}

function validateOdrlPolicyStructure(policy) {
  const issues = [];
  if (!policy || typeof policy !== 'object') {
    return { valid: false, issues: ['ODRL policy must be a JSON object.'] };
  }

  if (policy.profile !== 'http://www.w3.org/ns/tdmrep') {
    issues.push('ODRL policy "profile" must equal "http://www.w3.org/ns/tdmrep".');
  }

  if (!Array.isArray(policy.permission) || policy.permission.length === 0) {
    issues.push('ODRL policy must contain at least one "permission" entry for "tdm:mine".');
  } else {
    const minePerm = policy.permission.find((p) => p && p.action === 'tdm:mine');
    if (!minePerm) {
      issues.push('ODRL policy is missing permission for action "tdm:mine".');
    }
  }

  const serialized = JSON.stringify(policy);
  if (!serialized.includes('asymmetricPretrainingResearchBan')) {
    issues.push('ODRL policy does not include the OSR-1.0 scientific reciprocity constraint ("osr:asymmetricPretrainingResearchBan").');
  }

  return { valid: issues.length === 0, issues };
}

export async function verifyTarget(target = '.') {
  const checks = [];
  const addCheck = (name, passed, detail) => checks.push({ name, passed, detail });

  if (/^https?:\/\//i.test(target)) {
    const baseUrl = target.replace(/\/+$/, '');

    // 1. Check HTTP headers on root URL
    const rootRes = await fetch(baseUrl, { redirect: 'follow' });
    const headerRes = rootRes.headers.get('tdm-reservation');
    const headerPol = rootRes.headers.get('tdm-policy');
    addCheck(
      'http-header-tdm-reservation',
      headerRes === '1',
      headerRes === '1'
        ? 'HTTP header tdm-reservation: 1 present'
        : `Missing or invalid HTTP header tdm-reservation (got ${JSON.stringify(headerRes)})`
    );
    addCheck(
      'http-header-tdm-policy',
      Boolean(headerPol),
      headerPol ? `HTTP header tdm-policy -> ${headerPol}` : 'Missing HTTP header tdm-policy'
    );

    // 2. Check /.well-known/tdmrep.json
    const tdmUrl = `${baseUrl}/.well-known/tdmrep.json`;
    const tdmRes = await fetch(tdmUrl, { redirect: 'follow' });
    let policyUrlToFetch = headerPol;
    if (!tdmRes.ok) {
      addCheck('well-known-tdmrep', false, `${tdmUrl} returned HTTP ${tdmRes.status}`);
    } else {
      const data = await tdmRes.json();
      const res = validateTdmRepStructure(data);
      addCheck(
        'well-known-tdmrep',
        res.valid,
        res.valid ? 'Valid W3C /.well-known/tdmrep.json' : res.issues.join('; ')
      );
      if (res.rootPolicyUrl) {
        policyUrlToFetch = res.rootPolicyUrl;
      }
    }

    // 3. Check ODRL policy
    if (policyUrlToFetch) {
      const resolvedPolicyUrl = /^https?:\/\//i.test(policyUrlToFetch)
        ? policyUrlToFetch
        : `${baseUrl}${policyUrlToFetch.startsWith('/') ? '' : '/'}${policyUrlToFetch}`;
      const polRes = await fetch(resolvedPolicyUrl, { redirect: 'follow' });
      if (!polRes.ok) {
        addCheck('odrl-policy', false, `${resolvedPolicyUrl} returned HTTP ${polRes.status}`);
      } else {
        const polJson = await polRes.json();
        const odrlCheck = validateOdrlPolicyStructure(polJson);
        addCheck(
          'odrl-policy',
          odrlCheck.valid,
          odrlCheck.valid
            ? `Valid ODRL 2.2 OSR-1.0 policy at ${resolvedPolicyUrl}`
            : odrlCheck.issues.join('; ')
        );
      }
    } else {
      addCheck('odrl-policy', false, 'No tdm-policy URL discovered to verify.');
    }

    return {
      target: baseUrl,
      kind: 'remote',
      passed: checks.every((c) => c.passed),
      checks
    };
  }

  // Local directory verification
  const root = path.resolve(target);
  const fullLicensePath = path.join(root, 'LICENSE');
  const dualLicensePath = path.join(root, 'LICENSE-TDM');

  let licenseFound = false;
  let licenseDetail = 'No OSR-1.0 LICENSE or LICENSE-TDM found.';
  if (fs.existsSync(dualLicensePath)) {
    const txt = fs.readFileSync(dualLicensePath, 'utf8');
    if (txt.includes('OSR-1.0') || txt.includes('Open Science Reciprocity')) {
      licenseFound = true;
      licenseDetail = 'Dual-track OSR-TDM-1.0 addendum verified (LICENSE-TDM).';
    }
  }
  if (!licenseFound && fs.existsSync(fullLicensePath)) {
    const txt = fs.readFileSync(fullLicensePath, 'utf8');
    if (txt.includes('Open Science Reciprocity License 1.0')) {
      licenseFound = true;
      licenseDetail = 'Full OSR-1.0 LICENSE verified.';
    }
  }
  addCheck('osr-license', licenseFound, licenseDetail);

  // Check .well-known/tdmrep.json
  const tdmRepPath = path.join(root, '.well-known', 'tdmrep.json');
  if (!fs.existsSync(tdmRepPath)) {
    addCheck('well-known-tdmrep', false, 'Missing .well-known/tdmrep.json');
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(tdmRepPath, 'utf8'));
      const res = validateTdmRepStructure(parsed);
      addCheck(
        'well-known-tdmrep',
        res.valid,
        res.valid ? 'Valid .well-known/tdmrep.json (tdm-reservation: 1)' : res.issues.join('; ')
      );
    } catch (err) {
      addCheck('well-known-tdmrep', false, `Invalid JSON in .well-known/tdmrep.json: ${err.message}`);
    }
  }

  // Check .policies/tdm-policy.json (or spec/tdm-policy-osr-1.0.json in self-repo)
  const localPolicyCandidates = [
    path.join(root, '.policies', 'tdm-policy.json'),
    path.join(root, 'spec', 'tdm-policy-osr-1.0.json')
  ];
  const policyPath = localPolicyCandidates.find((p) => fs.existsSync(p));
  if (!policyPath) {
    addCheck('odrl-policy', false, 'Missing .policies/tdm-policy.json');
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(policyPath, 'utf8'));
      const res = validateOdrlPolicyStructure(parsed);
      addCheck(
        'odrl-policy',
        res.valid,
        res.valid
          ? `Valid W3C ODRL 2.2 OSR-1.0 policy (${path.relative(root, policyPath)})`
          : res.issues.join('; ')
      );
    } catch (err) {
      addCheck('odrl-policy', false, `Invalid JSON in policy file: ${err.message}`);
    }
  }

  // Optional canary integrity check if present
  const manifestPath = path.join(root, '.canary', 'canary-manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const mdAbs = path.join(root, manifest.artifacts.markdown.path);
      const htmlAbs = path.join(root, manifest.artifacts.html.path);
      const mdHash = crypto.createHash('sha256').update(fs.readFileSync(mdAbs, 'utf8')).digest('hex');
      const htmlHash = crypto.createHash('sha256').update(fs.readFileSync(htmlAbs, 'utf8')).digest('hex');
      const hashesMatch =
        mdHash === manifest.artifacts.markdown.sha256 &&
        htmlHash === manifest.artifacts.html.sha256;

      const robotsPath = path.join(root, 'robots.txt');
      const robotsDisallows =
        fs.existsSync(robotsPath) &&
        fs.readFileSync(robotsPath, 'utf8').includes('Disallow: /.canary/');

      addCheck(
        'canary-integrity',
        hashesMatch && robotsDisallows,
        hashesMatch && robotsDisallows
          ? `Canary ${manifest.canaryId} SHA-256 verified & disallowed in robots.txt`
          : `Canary mismatch (hashesMatch=${hashesMatch}, robotsDisallows=${robotsDisallows})`
      );
    } catch (err) {
      addCheck('canary-integrity', false, `Failed to verify canary manifest: ${err.message}`);
    }
  }

  return {
    target: root,
    kind: 'local',
    passed: checks.every((c) => c.passed),
    checks
  };
}
