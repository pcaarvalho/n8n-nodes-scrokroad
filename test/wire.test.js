// Offline: the node's model sends what we expect to a local OpenAI-compatible server.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { chatModel } = require('./harness.js');

function server() {
	const seen = [];
	const srv = http.createServer((req, res) => {
		let body = '';
		req.on('data', (c) => (body += c));
		req.on('end', () => {
			seen.push({ url: req.url, auth: req.headers.authorization, xt: req.headers['x-title'], body: body ? JSON.parse(body) : null });
			res.setHeader('content-type', 'application/json');
			res.end(JSON.stringify({
				id: 'x', object: 'chat.completion', created: 0, model: 'm',
				choices: [{ index: 0, message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }],
				usage: { prompt_tokens: 3, completion_tokens: 1, total_tokens: 4 },
			}));
		});
	});
	return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, seen, url: `http://127.0.0.1:${srv.address().port}/v1` })));
}

test('chat request: path, bearer key, model, clamped reasoning_effort at the top level', async () => {
	const { srv, seen, url } = await server();
	try {
		const { model } = await chatModel({ url, apiKey: 'test-key', model: 'qwen4-35b-uncensored', options: { reasoningEffort: 'medium', maxTokens: 64 } });
		const out = await model.invoke('Say OK');
		assert.equal(out.content, 'OK');
		assert.equal(seen.length, 1);
		assert.equal(seen[0].url, '/v1/chat/completions');
		assert.equal(seen[0].auth, 'Bearer test-key');
		assert.equal(seen[0].body.model, 'qwen4-35b-uncensored');
		assert.equal(seen[0].body.reasoning_effort, 'low');
		assert.equal(seen[0].body.max_tokens, 64);
		const { version } = require('../package.json');
		assert.equal(seen[0].xt, `scrokroad-n8n/${version}`);
	} finally {
		srv.close();
	}
});

test('model default: no reasoning_effort, no max_tokens', async () => {
	const { srv, seen, url } = await server();
	try {
		const { model } = await chatModel({ url, apiKey: 'k', model: 'deepseek-v4.1-flash', options: {} });
		await model.invoke('hi');
		assert.equal('reasoning_effort' in seen[0].body, false);
		assert.equal('max_tokens' in seen[0].body, false);
	} finally {
		srv.close();
	}
});
