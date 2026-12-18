import type {
	ILoadOptionsFunctions,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	ISupplyDataFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { supplyModel } from '@n8n/ai-node-sdk';

import { effortFor, modelOptions, type ScrokroadModel } from './reasoning';

// Keep in step with package.json. Names this node's traffic so Scrokroad can count calls per integration (a label,
// not tracking).
export const NODE_VERSION = '0.1.1';
export const CLIENT_ID = `scrokroad-n8n/${NODE_VERSION}`;

type ModelOptions = {
	temperature?: number;
	maxTokens?: number;
	reasoningEffort?: string;
	timeout?: number;
	maxRetries?: number;
};

export class LmChatScrokroad implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Scrokroad Chat Model',
		name: 'lmChatScrokroad',
		icon: { light: 'file:../../icons/scrokroad.svg', dark: 'file:../../icons/scrokroad.dark.svg' },
		group: ['transform'],
		version: [1],
		subtitle: '={{$parameter["model"]}}',
		description:
			'Open-weight chat models, including uncensored variants, through the Scrokroad API (prepaid credits)',
		defaults: {
			name: 'Scrokroad Chat Model',
		},
		codex: {
			categories: ['AI'],
			subcategories: {
				AI: ['Language Models', 'Root Nodes'],
				'Language Models': ['Chat Models (Recommended)'],
			},
			resources: {
				primaryDocumentation: [
					{
						url: 'https://github.com/pcaarvalho/n8n-nodes-scrokroad#readme',
					},
				],
			},
		},

		inputs: [],

		outputs: [NodeConnectionTypes.AiLanguageModel],
		outputNames: ['Model'],
		credentials: [
			{
				name: 'scrokroadApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Model Name or ID',
				name: 'model',
				type: 'options',
				required: true,
				typeOptions: {
					loadOptionsMethod: 'getModels',
				},
				default: 'deepseek-v4.1-flash',
				description:
					'The model that generates the completion. The list comes from your key\'s GET /models. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName: 'Options',
				name: 'options',
				placeholder: 'Add Option',
				description: 'Additional options to add',
				type: 'collection',
				default: {},
				options: [
					{
						displayName: 'Max Retries',
						name: 'maxRetries',
						default: 2,
						description: 'Maximum number of retries to attempt',
						type: 'number',
					},
					{
						displayName: 'Maximum Number of Tokens',
						name: 'maxTokens',
						default: -1,
						description:
							'The maximum number of tokens to generate. -1 leaves it to the model. Some models need at least 16.',
						type: 'number',
					},
					{
						displayName: 'Reasoning Effort',
						name: 'reasoningEffort',
						default: '',
						description:
							'How much the model thinks before answering. Model Default sends nothing. A level a model does not accept is replaced by the nearest one it does.',
						type: 'options',
						options: [
							{ name: 'Extra High', value: 'xhigh' },
							{ name: 'High', value: 'high' },
							{ name: 'Low', value: 'low' },
							{ name: 'Max', value: 'max' },
							{ name: 'Medium', value: 'medium' },
							{ name: 'Model Default', value: '' },
							{ name: 'Off', value: 'none' },
						],
					},
					{
						displayName: 'Sampling Temperature',
						name: 'temperature',
						default: 0.7,
						typeOptions: { maxValue: 2, minValue: 0, numberPrecision: 1 },
						description:
							'Controls randomness: Lowering results in less random completions. As the temperature approaches zero, the model will become deterministic and repetitive.',
						type: 'number',
					},
					{
						displayName: 'Timeout',
						name: 'timeout',
						default: 360000,
						description: 'Maximum amount of time a request is allowed to take in milliseconds',
						type: 'number',
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const credentials = await this.getCredentials('scrokroadApi');
				const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'scrokroadApi', {
					method: 'GET',
					url: `${String(credentials.url).replace(/\/+$/, '')}/models`,
					json: true,
				})) as { data?: ScrokroadModel[] };
				return modelOptions(response.data ?? []);
			},
		},
	};

	async supplyData(this: ISupplyDataFunctions, itemIndex: number) {
		const credentials = await this.getCredentials('scrokroadApi');
		const modelName = this.getNodeParameter('model', itemIndex) as string;
		const options = this.getNodeParameter('options', itemIndex, {}) as ModelOptions;
		const effort = effortFor(modelName, options.reasoningEffort);

		return supplyModel(this, {
			type: 'openai',
			baseUrl: credentials.url as string,
			apiKey: credentials.apiKey as string,
			model: modelName,
			temperature: options.temperature,
			maxTokens: options.maxTokens !== undefined && options.maxTokens > 0 ? options.maxTokens : undefined,
			timeout: options.timeout,
			maxRetries: options.maxRetries,
			streamUsage: true,
			// LangChain JS overwrites the User-Agent with its own, so the node names itself in X-Title.
			defaultHeaders: { 'X-Title': CLIENT_ID },
			// Sent at the top level of the Chat Completions body, as the Scrokroad API expects.
			additionalParams: effort ? { reasoning_effort: effort } : undefined,
		});
	}
}
