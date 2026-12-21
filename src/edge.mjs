import { CANONICAL_POLICY_URL, buildTdmRepJson, buildOdrlPolicy } from './templates.mjs';

export const SUPPORTED_EDGE_TARGETS = ['cloudflare', 'nginx', 'caddy', 'vercel', 'netlify'];

export function generateEdgeConfig({
  target = 'cloudflare',
  siteUrl = '',
  holder = 'Copyright Holder (OSR-1.0 Adopter)',
  contact = '',
  policyPath = '/.policies/tdm-policy.json'
} = {}) {
  const normalizedTarget = String(target).toLowerCase();
  if (!SUPPORTED_EDGE_TARGETS.includes(normalizedTarget)) {
    throw new Error(
      `Unsupported edge target "${target}". Choose one of: ${SUPPORTED_EDGE_TARGETS.join(', ')}`
    );
  }

  const cleanSite = siteUrl ? siteUrl.replace(/\/+$/, '') : '';
  const policyUrl = cleanSite ? `${cleanSite}${policyPath}` : CANONICAL_POLICY_URL;
  const tdmRepJson = JSON.stringify(buildTdmRepJson({ siteUrl, policyPath }), null, 2);
  const odrlJson = JSON.stringify(buildOdrlPolicy({ siteUrl, holder, contact, policyPath }), null, 2);

  switch (normalizedTarget) {
    case 'cloudflare':
      return `// Cloudflare Worker — OSR-1.0 & W3C TDMRep Edge Enforcer (EU AI Act Art. 53)
const TDMREP_JSON = ${tdmRepJson};

const ODRL_POLICY_JSON = ${odrlJson};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/.well-known/tdmrep.json') {
      return new Response(JSON.stringify(TDMREP_JSON, null, 2), {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'tdm-reservation': '1',
          'tdm-policy': '${policyUrl}',
          'cache-control': 'public, max-age=3600'
        }
      });
    }

    if (url.pathname === '${policyPath}') {
      return new Response(JSON.stringify(ODRL_POLICY_JSON, null, 2), {
        status: 200,
        headers: {
          'content-type': 'application/ld+json; charset=utf-8',
          'tdm-reservation': '1',
          'tdm-policy': '${policyUrl}',
          'cache-control': 'public, max-age=3600'
        }
      });
    }

    const upstream = await fetch(request);
    const headers = new Headers(upstream.headers);
    headers.set('tdm-reservation', '1');
    headers.set('tdm-policy', '${policyUrl}');

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers
    });
  }
};
`;

    case 'nginx':
      return `# Nginx — OSR-1.0 & W3C TDMRep statutory reservation headers (EU AI Act Art. 53)
add_header tdm-reservation "1" always;
add_header tdm-policy "${policyUrl}" always;

location = /.well-known/tdmrep.json {
    default_type application/json;
    add_header tdm-reservation "1" always;
    add_header tdm-policy "${policyUrl}" always;
}

location = ${policyPath} {
    default_type application/ld+json;
    add_header tdm-reservation "1" always;
    add_header tdm-policy "${policyUrl}" always;
}
`;

    case 'caddy':
      return `# Caddyfile — OSR-1.0 & W3C TDMRep statutory reservation headers (EU AI Act Art. 53)
header {
    tdm-reservation "1"
    tdm-policy "${policyUrl}"
}

@tdm_policy path ${policyPath}
header @tdm_policy Content-Type "application/ld+json; charset=utf-8"
`;

    case 'vercel':
      return (
        JSON.stringify(
          {
            headers: [
              {
                source: '/(.*)',
                headers: [
                  { key: 'tdm-reservation', value: '1' },
                  { key: 'tdm-policy', value: policyUrl }
                ]
              },
              {
                source: policyPath,
                headers: [{ key: 'Content-Type', value: 'application/ld+json; charset=utf-8' }]
              }
            ]
          },
          null,
          2
        ) + '\n'
      );

    case 'netlify':
      return `# Netlify _headers — OSR-1.0 & W3C TDMRep statutory reservation headers (EU AI Act Art. 53)
/*
  tdm-reservation: 1
  tdm-policy: ${policyUrl}

${policyPath}
  Content-Type: application/ld+json; charset=utf-8
`;
  }
}
