const test = require('node:test');
const assert = require('node:assert/strict');
const { effortFor, modelOptions, EFFORT_LEVELS } = require('../dist/nodes/LmChatScrokroad/reasoning.js');

test('model default sends nothing; unknown names are never sent', () => {
	assert.equal(effortFor('deepseek-v4.1-flash', ''), undefined);
	assert.equal(effortFor('deepseek-v4.1-flash', undefined), undefined);
	assert.equal(effortFor('deepseek-v4.1-flash', 'turbo'), undefined);
});

test('qwen4-35b-uncensored: medium (rejected by the API) becomes low', () => {
	assert.equal(effortFor('qwen4-35b-uncensored', 'medium'), 'low');
	assert.equal(effortFor('qwen4-35b-uncensored', 'high'), 'high');
	assert.equal(effortFor('qwen4-35b-uncensored', 'none'), 'none');
});

test('every level goes through unchanged on models with no rejected level', () => {
	for (const level of EFFORT_LEVELS) assert.equal(effortFor('kimi-k3.1-pro', level), level);
});

test('modelOptions keeps available models, labels them, sorts by label', () => {
	const out = modelOptions([
		{ id: 'b', scrokroad: { display_name: 'Beta', status: 'available' } },
		{ id: 'a', scrokroad: { display_name: 'Alpha', status: 'available' } },
		{ id: 'z', scrokroad: { display_name: 'Zed', status: 'coming_soon' } },
		{ id: 'plain' },
	]);
	assert.deepEqual(out, [
		{ name: 'Alpha', value: 'a' },
		{ name: 'Beta', value: 'b' },
		{ name: 'plain', value: 'plain' },
	]);
});
