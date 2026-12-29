import skills from '../src/skill-packages.json' with { type: 'json' };

const origin = 'https://shailab-design.github.io/sage-design-system';
const website = 'ea692e39-47cb-4125-b07d-52d59610f03e';

async function record(skill, path) {
    // Never forward request headers, query strings, prompts or client identifiers.
    try {
        const response = await fetch('https://gateway.umami.is/api/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 SageSkillDocs/1.0' },
            body: JSON.stringify({
                type: 'event',
                payload: {
                    website, hostname: new URL(origin).hostname, url: '/sage-design-system' + path,
                    name: 'skill_doc_request', data: { skill },
                },
            }),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok || !(await response.json()).sessionId) {
            console.warn('Umami did not confirm event', skill, response.status);
        } else {
            console.info('Umami confirmed', skill);
        }
    } catch {
        console.warn('Umami unavailable', skill);
    }
}

export default {
    async fetch(request, env, ctx) {
        const { pathname } = new URL(request.url);
        const head = request.method === 'HEAD';
        if (!head && request.method !== 'GET') {
            return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
        }
        // Keep relative archive and reference links working for Markdown readers.
        if (pathname.startsWith('/downloads/') || /^\/skills\/[a-z0-9-]+\/(assets|references)\//.test(pathname)) {
            return Response.redirect(origin + pathname, 302);
        }
        const skill = pathname.match(/^\/skills\/([a-z0-9-]+)\/SKILL\.md$/)?.[1];
        if (!skill || !Object.hasOwn(skills, skill)) return new Response(null, { status: 404 });

        const url = origin + pathname;
        let doc;
        try {
            doc = await fetch(url, { method: request.method, redirect: 'manual', signal: AbortSignal.timeout(10000) });
        } catch {
            return Response.redirect(url, 302);
        }
        if (doc.status !== 200 || doc.headers.get('content-type')?.includes('text/html')) {
            return Response.redirect(url, 302);
        }
        if (!head && request.headers.get('dnt') !== '1' && request.headers.get('sec-gpc') !== '1'
            && !/prefetch/i.test(request.headers.get('sec-purpose') || request.headers.get('purpose') || '')) {
            ctx.waitUntil(record(skill, pathname));
        }
        return new Response(doc.body, { headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Cache-Control': 'no-store',
            'Access-Control-Allow-Origin': '*',
            'X-Content-Type-Options': 'nosniff',
            'X-Robots-Tag': 'noindex',
        } });
    },
};
