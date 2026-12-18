// Minimal ISupplyDataFunctions for driving supplyData outside n8n (tests and the live check).
const { LmChatScrokroad } = require('../dist/nodes/LmChatScrokroad/LmChatScrokroad.node.js');
const { getSuppliedModelOptions } = require('@n8n/ai-utilities');
const { passthroughEgressFilter } = require('@n8n/backend-network');

function fakeContext({ url, apiKey, model, options }) {
	const node = { name: 'Scrokroad Chat Model', type: 'n8n-nodes-scrokroad.lmChatScrokroad', typeVersion: 1, parameters: {} };
	return {
		getCredentials: async () => ({ url, apiKey }),
		getNodeParameter: (name, _i, fallback) => (name === 'model' ? model : name === 'options' ? options ?? fallback : fallback),
		getNode: () => node,
		getWorkflow: () => ({ id: 'wf', name: 'test' }),
		getExecutionId: () => 'exec',
		getNextRunIndex: () => 0,
		getInputData: () => [],
		addInputData: () => ({ index: 0 }),
		addOutputData: () => {},
		logger: { debug() {}, info() {}, warn() {}, error() {} },
		helpers: { getSecureEgressFilter: () => passthroughEgressFilter },
	};
}

async function chatModel(params) {
	const node = new LmChatScrokroad();
	const supplied = await node.supplyData.call(fakeContext(params), 0);
	return { model: supplied.response, options: getSuppliedModelOptions(supplied.response) };
}

module.exports = { chatModel, fakeContext };
