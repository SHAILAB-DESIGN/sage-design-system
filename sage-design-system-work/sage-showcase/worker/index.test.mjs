import test from 'node:test';
import assert from 'node:assert/strict';
import skills from '../src/skill-packages.json' with { type: 'json' };
import worker from './index.mjs';

const origin = 'https://shailab-design.github.io/sage-design-system';
const path = '/skills/sage-research-app/SKILL.md';

async function run(t, pathname, init, status = 200, offline = false) {
    const events = [], pending = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
        if (url === 'https://gateway.umami.is/api/send') {
            assert.equal(options.headers['User-Agent'], 'Mozilla/5.0 SageSkillDocs/1.0');
            events.push(JSON.parse(options.body));
            if (offline) throw new Error('offline');
            return Response.json({ sessionId: 'test' });
        }
        assert.equal(url, origin + pathname);
        return new Response(options.method === 'HEAD' ? null : '# Skill', { status });
    });
    const request = new Request('https://example.org' + pathname + '?private=123', init);
    const response = await worker.fetch(request, {}, { waitUntil: job => pending.push(job) });
    await Promise.all(pending);
    return { response, events };
}

for (const skill of Object.keys(skills)) {
    test(skill, async t => {
        const url = '/skills/' + skill + '/SKILL.md';
        const { response, events } = await run(t, url);
        assert.equal(await response.text(), '# Skill');
        assert.deepEqual(events, [{ type: 'event', payload: {
            website: 'ea692e39-47cb-4125-b07d-52d59610f03e', hostname: 'shailab-design.github.io',
            url: '/sage-design-system' + url, name: 'skill_doc_request', data: { skill },
        } }]);
    });
}
for (const [label, url, init, expected, upstream] of [
    ['missing', '/skills/unknown/SKILL.md', {}, 404],
    ['archive', '/downloads/a.zip', {}, 302],
    ['asset', '/skills/sage-research-brand/assets/logo.svg', {}, 302],
    ['head', path, { method: 'HEAD' }, 200],
    ['post', path, { method: 'POST' }, 405],
    ['dnt', path, { headers: { DNT: '1' } }, 200],
    ['gpc', path, { headers: { 'Sec-GPC': '1' } }, 200],
    ['prefetch', path, { headers: { 'Sec-Purpose': 'prefetch' } }, 200],
    ['failed', path, {}, 302, 503],
]) test(label, async t => {
    const { response, events } = await run(t, url, init, upstream);
    assert.equal(response.status, expected);
    if (expected === 302) assert.equal(response.headers.get('location'), origin + url);
    assert.deepEqual(events, []);
});
test('analytics outage', async t => {
    const { response } = await run(t, path, {}, 200, true);
    assert.equal(await response.text(), '# Skill');
});
