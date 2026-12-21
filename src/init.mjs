import fs from 'node:fs';
import path from 'node:path';
import {
  renderOsrLicense,
  renderDualTrackAddendum,
  renderStandardMit,
  buildTdmRepJson,
  buildOdrlPolicy
} from './templates.mjs';
import { generateCanary } from './canary.mjs';

export function initProject({
  targetDir = process.cwd(),
  mode = 'full',
  holder = 'The Project Authors',
  year = new Date().getUTCFullYear(),
  siteUrl = '',
  contact = '',
  withCanary = false,
  force = false
} = {}) {
  if (!['full', 'dual'].includes(mode)) {
    throw new Error(`Invalid mode "${mode}". Expected "full" or "dual".`);
  }

  const root = path.resolve(targetDir);
  fs.mkdirSync(root, { recursive: true });

  const createdFiles = [];

  const writeSafe = (relPath, content) => {
    const absPath = path.join(root, relPath);
    if (fs.existsSync(absPath) && !force) {
      throw new Error(`File already exists: ${relPath} (pass --force to overwrite)`);
    }
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
    createdFiles.push(relPath);
  };

  if (mode === 'full') {
    writeSafe('LICENSE', renderOsrLicense({ year, holder }));
  } else {
    const licensePath = path.join(root, 'LICENSE');
    if (!fs.existsSync(licensePath)) {
      writeSafe('LICENSE', renderStandardMit({ year, holder }));
    }
    writeSafe('LICENSE-TDM', renderDualTrackAddendum());
  }

  const tdmRep = buildTdmRepJson({ siteUrl });
  writeSafe(
    path.join('.well-known', 'tdmrep.json'),
    JSON.stringify(tdmRep, null, 2) + '\n'
  );

  const odrlPolicy = buildOdrlPolicy({ siteUrl, holder, contact });
  writeSafe(
    path.join('.policies', 'tdm-policy.json'),
    JSON.stringify(odrlPolicy, null, 2) + '\n'
  );

  let canaryResult = null;
  if (withCanary) {
    canaryResult = generateCanary({
      targetDir: root,
      domain: siteUrl || holder,
      updateRobots: true
    });
    for (const f of canaryResult.files) {
      createdFiles.push(f);
    }
  }

  return {
    root,
    mode,
    createdFiles,
    canary: canaryResult
  };
}
