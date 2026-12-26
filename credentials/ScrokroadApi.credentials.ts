import type {
	ICredentialDataDecryptedObject,
	ICredentialTestRequest,
	ICredentialType,
	IHttpRequestOptions,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class ScrokroadApi implements ICredentialType {
	name = 'scrokroadApi';

	displayName = 'Scrokroad API';

	documentationUrl = 'https://scrokroad.com/docs/authentication?utm_source=n8n&utm_medium=plugin&utm_campaign=n8n-node&utm_content=credentials';

	icon: Icon = { light: 'file:../icons/scrokroad.svg', dark: 'file:../icons/scrokroad.dark.svg' };

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'A Scrokroad API key, created in the Scrokroad console',
		},
		{
			displayName: 'Base URL',
			name: 'url',
			type: 'string',
			default: 'https://api.scrokroad.com/v1',
			description: 'Leave as is unless Scrokroad support gives you another endpoint',
		},
	];

	// GET /models lists the models the key can call. It runs no inference, so testing the credential costs nothing.
	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.url}}',
			url: '/models',
		},
	};

	async authenticate(
		credentials: ICredentialDataDecryptedObject,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		requestOptions.headers ??= {};
		requestOptions.headers['Authorization'] = `Bearer ${credentials.apiKey}`;
		return requestOptions;
	}
}
