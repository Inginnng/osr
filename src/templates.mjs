import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = path.resolve(__dirname, '..');

export const CANONICAL_POLICY_URL =
  'https://raw.githubusercontent.com/Inginnng/osr/main/spec/tdm-policy-osr-1.0.json';
export const CANONICAL_LICENSE_URL =
  'https://raw.githubusercontent.com/Inginnng/osr/main/licenses/OSR-1.0.txt';

export function renderOsrLicense({ year = new Date().getUTCFullYear(), holder = 'The Project Authors' } = {}) {
  const raw = fs.readFileSync(path.join(PKG_ROOT, 'licenses', 'OSR-1.0.txt'), 'utf8');
  return raw
    .replace('<YEAR>', String(year))
    .replace('<COPYRIGHT HOLDERS>', holder);
}

export function renderDualTrackAddendum() {
  return fs.readFileSync(path.join(PKG_ROOT, 'licenses', 'OSR-TDM-1.0.txt'), 'utf8');
}

export function renderStandardMit({ year = new Date().getUTCFullYear(), holder = 'The Project Authors' } = {}) {
  return `MIT License

Copyright (c) ${year} ${holder}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

export function buildTdmRepJson({ siteUrl = '', policyPath = '/.policies/tdm-policy.json' } = {}) {
  const cleanSite = siteUrl ? siteUrl.replace(/\/+$/, '') : '';
  const policyUrl = cleanSite ? `${cleanSite}${policyPath}` : CANONICAL_POLICY_URL;
  return [
    {
      location: '/',
      'tdm-reservation': 1,
      'tdm-policy': policyUrl
    }
  ];
}

export function buildOdrlPolicy({
  siteUrl = '',
  holder = 'Copyright Holder (OSR-1.0 Adopter)',
  contact = '',
  policyPath = '/.policies/tdm-policy.json'
} = {}) {
  const cleanSite = siteUrl ? siteUrl.replace(/\/+$/, '') : '';
  const policyUid = cleanSite ? `${cleanSite}${policyPath}` : CANONICAL_POLICY_URL;
  const assignerUid = cleanSite || 'https://github.com/Inginnng/osr';

  const assigner = {
    uid: assignerUid,
    'vcard:fn': holder
  };
  if (contact) {
    assigner['vcard:hasEmail'] = contact.startsWith('mailto:') ? contact : `mailto:${contact}`;
  }

  return {
    '@context': [
      'http://www.w3.org/ns/odrl.jsonld',
      'http://www.w3.org/ns/tdmrep.jsonld',
      {
        osr: 'https://github.com/Inginnng/osr/ns#',
        dcterms: 'http://purl.org/dc/terms/',
        vcard: 'http://www.w3.org/2006/vcard/ns#'
      }
    ],
    '@type': 'Offer',
    profile: 'http://www.w3.org/ns/tdmrep',
    uid: policyUid,
    'dcterms:title': 'Open Science Reciprocity 1.0 (OSR-1.0) Machine-Readable TDM Policy',
    'dcterms:description':
      'Permits royalty-free Text and Data Mining (TDM) and AI model training if and only if resulting AI systems either release open weights or refrain from imposing asymmetric prohibitions on foundational and pre-training AI research. Enforced under Directive (EU) 2019/790 Art. 4(3) and Regulation (EU) 2024/1689 (EU AI Act) Art. 53(1)(c).',
    'dcterms:license': CANONICAL_LICENSE_URL,
    assigner,
    permission: [
      {
        action: 'tdm:mine',
        constraint: [
          {
            or: [
              {
                leftOperand: 'osr:modelDistribution',
                operator: 'eq',
                rightOperand: 'open-weights'
              },
              {
                leftOperand: 'osr:asymmetricPretrainingResearchBan',
                operator: 'eq',
                rightOperand: 'false'
              }
            ]
          }
        ],
        duty: [
          {
            action: 'attribute',
            'dcterms:description':
              'Preserve OSR-1.0 copyright and TDM reservation notices in dataset provenance manifests.'
          }
        ]
      }
    ],
    prohibition: [
      {
        action: 'tdm:mine',
        constraint: [
          {
            and: [
              {
                leftOperand: 'osr:modelDistribution',
                operator: 'neq',
                rightOperand: 'open-weights'
              },
              {
                leftOperand: 'osr:asymmetricPretrainingResearchBan',
                operator: 'eq',
                rightOperand: 'true'
              }
            ]
          }
        ]
      }
    ]
  };
}

export function buildHtmlMetaTags({ siteUrl = '', policyPath = '/.policies/tdm-policy.json' } = {}) {
  const cleanSite = siteUrl ? siteUrl.replace(/\/+$/, '') : '';
  const policyUrl = cleanSite ? `${cleanSite}${policyPath}` : CANONICAL_POLICY_URL;
  return [
    '<meta name="tdm-reservation" content="1">',
    `<meta name="tdm-policy" content="${policyUrl}">`
  ].join('\n');
}
