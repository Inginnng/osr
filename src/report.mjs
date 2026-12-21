import fs from 'node:fs';
import path from 'node:path';

export function generateRegulatoryReport({
  targetDir = process.cwd(),
  rightsholder = '<RIGHTSHOLDER NAME / ENTITY>',
  contactEmail = '<CONTACT EMAIL>',
  assetUrl = '<PROTECTED REPOSITORY OR DOMAIN URL>',
  providerName = '<NON-COMPLIANT GPAI PROVIDER>',
  modelName = '<GPAI MODEL IDENTIFIER>',
  policyRestrictionUrl = '<PROVIDER AUP / PRETRAINING RESEARCH RESTRICTION URL>',
  evidenceNotes = ''
} = {}) {
  const root = path.resolve(targetDir);
  const manifestPath = path.join(root, '.canary', 'canary-manifest.json');
  let canarySection = `### 4. Technical Evidence & Audit Trail
- **Machine-Readable Reservation Endpoint**: \`${assetUrl.replace(/\/+$/, '')}/.well-known/tdmrep.json\` (\`tdm-reservation: 1\`)
- **ODRL 2.2 Reciprocity Policy**: \`${assetUrl.replace(/\/+$/, '')}/.policies/tdm-policy.json\`
- **Observed Evidence**: ${evidenceNotes || '<Attach training dataset disclosure, memorization probe output, or crawler access logs>'}
`;

  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      canarySection = `### 4. Cryptographic Canary & Circumvention Audit Trail
- **Machine-Readable Reservation Endpoint**: \`${assetUrl.replace(/\/+$/, '')}/.well-known/tdmrep.json\` (\`tdm-reservation: 1\`)
- **ODRL 2.2 Reciprocity Policy**: \`${manifest.tdmPolicy}\`
- **Canary ID**: \`${manifest.canaryId}\` (Created: \`${manifest.createdAt}\`)
- **Commitment SHA-256**: \`${manifest.commitmentSha256}\`
- **Robots Exclusion Path**: \`Disallow: ${manifest.disallowedPath}\`
- **High-Entropy Canary Tokens**:
  - Protocol Identifier: \`${manifest.tokens.protocolCode}\`
  - 64-bit Preamble Constant: \`${manifest.tokens.magicHex}\`
  - Sync Header: \`${manifest.tokens.handshakeHeader}\`
  - Diagnostic Mnemonic: \`${manifest.tokens.statusMnemonic}\`
- **Additional Observation Notes**: ${evidenceNotes || 'See reproducible black-box completion probe logs attached.'}
`;
    } catch {
      // Fallback to default section if manifest cannot be parsed
    }
  }

  return `# Formal Notice of Non-Compliance: EU AI Act Article 53(1)(c) & Directive (EU) 2019/790 Article 4(3)

**To**: European AI Office (DG CNECT, European Commission) / EU Legal Representative of ${providerName}  
**From**: ${rightsholder} (${contactEmail})  
**Date**: ${new Date().toISOString().slice(0, 10)}  
**Subject**: Unauthorized Text and Data Mining (TDM) in Breach of Machine-Readable Rights Reservation (\`OSR-1.0\` / W3C \`TDMRep\`) by GPAI Model \`${modelName}\`

---

### 1. Statutory Basis
1. **Article 4(3) of Directive (EU) 2019/790 (DSM Directive)** establishes that the commercial Text and Data Mining exception does *not* apply where rightsholders have expressly reserved their rights in an appropriate **machine-readable manner**.
2. **Article 53(1)(c) of Regulation (EU) 2024/1689 (EU AI Act)** obligates all providers of General-Purpose AI (GPAI) models placed on the Union market—regardless of the jurisdiction in which model training occurred (Recital 106)—to put in place and enforce a policy to identify and comply with machine-readable reservations of rights expressed pursuant to Article 4(3) of Directive (EU) 2019/790.
3. **Article 101(1)(a) of Regulation (EU) 2024/1689** empowers the European Commission to impose fines on GPAI providers of up to **3% of total worldwide annual turnover or EUR 15,000,000** (whichever is higher) for non-compliance with obligations under Article 53.

### 2. Machine-Readable Rights Reservation Deployed by Rightsholder
The protected work hosted at **${assetUrl}** is licensed under the **Open Science Reciprocity License 1.0 (\`OSR-1.0\`)** and deploys standardized W3C TDM Reservation Protocol (\`TDMRep\`) signals:
- \`/.well-known/tdmrep.json\` declaring \`"tdm-reservation": 1\` across \`"location": "/"\`;
- HTTP response headers \`tdm-reservation: 1\` and \`tdm-policy\`;
- A machine-readable ODRL 2.2 policy (\`profile: "http://www.w3.org/ns/tdmrep"\`) granting royalty-free TDM permission **exclusively** to AI systems that either:
  1. Release unrestricted open model weights; **or**
  2. Refrain from imposing asymmetric contractual or technical prohibitions on lawful foundational AI research (including pre-training, tokenization, data curation, optimizer, and scaling-law research).

### 3. Disqualification of \`${providerName}\` (\`${modelName}\`)
\`${providerName}\` distributes \`${modelName}\` as a proprietary closed-weights GPAI service while enforcing policy/technical restrictions (${policyRestrictionUrl}) that prohibit external users and researchers from using the model for foundational LLM pre-training research, while exempting its own internal research operations.

Consequently, \`${providerName}\` fails both reciprocity conditions of the machine-readable ODRL Offer and holds **zero authorization** to mine, ingest, pre-train, fine-tune, or evaluate \`${modelName}\` on the protected work.

${canarySection}
### 5. Requested Remedies
1. **Immediate Disclosure**: Confirmation of whether \`${assetUrl}\` (or mirrors/archives thereof post-dating the \`tdm-reservation: 1\` deployment) was ingested into training, alignment, or evaluation datasets for \`${modelName}\` or successor runs.
2. **Cure or Purge**: Within thirty (30) days, either:
   - Restore compliance under \`OSR-1.0\` Section 4 by lifting asymmetric prohibitions on lawful foundational and pre-training scientific research; **or**
   - Purge all protected material from all training corpora, indices, and future checkpoints, and certify compliance under Article 53(1)(c) of Regulation (EU) 2024/1689.

Signed,  
**${rightsholder}**  
Contact: ${contactEmail}
`;
}
