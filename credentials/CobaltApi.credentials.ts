import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class CobaltApi implements ICredentialType {
	name = 'cobaltApi';

	displayName = 'Cobalt API';

	documentationUrl = 'https://github.com/imputnet/cobalt/blob/main/docs/api.md';

	properties: INodeProperties[] = [
		{
			displayName: 'Instance URL',
			name: 'instanceUrl',
			type: 'string',
			default: '',
			placeholder: 'https://cobalt.example.com',
			required: true,
			description: 'Base URL of your self-hosted cobalt.tools instance (no trailing slash)',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'options',
			default: 'apiKey',
			options: [
				{
					name: 'API Key',
					value: 'apiKey',
					description: 'Send Authorization: Api-Key <uuid> header',
				},
				{
					name: 'None',
					value: 'none',
					description: 'No authentication header (for open self-hosted instances)',
				},
			],
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'API key (UUID) configured on your cobalt instance',
			displayOptions: {
				show: {
					authentication: ['apiKey'],
				},
			},
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Accept: 'application/json',
				Authorization:
					'={{ $credentials.authentication === "apiKey" ? "Api-Key " + $credentials.apiKey : undefined }}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{ $credentials.instanceUrl.replace(/\\/$/, "") }}',
			url: '/',
			method: 'GET',
		},
	};
}
