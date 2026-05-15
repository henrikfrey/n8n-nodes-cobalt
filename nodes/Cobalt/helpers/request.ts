import { NodeApiError } from 'n8n-workflow';
import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	JsonObject,
} from 'n8n-workflow';

import { throwCobaltError } from './errors';

export interface CobaltCredentials {
	instanceUrl: string;
	authentication: 'apiKey' | 'none';
	apiKey?: string;
}

export type CobaltResponse =
	| {
			status: 'tunnel' | 'redirect';
			url: string;
			filename: string;
	  }
	| {
			status: 'picker';
			audio?: string;
			audioFilename?: string;
			picker: Array<{ type: 'photo' | 'video' | 'gif'; url: string; thumb?: string }>;
	  }
	| {
			status: 'local-processing';
			type: string;
			service: string;
			tunnel: string[];
			output: { type: string; filename: string; metadata?: IDataObject; subtitles?: boolean };
			audio?: IDataObject;
			isHLS?: boolean;
	  }
	| {
			status: 'error';
			error: { code: string; context?: JsonObject };
	  };

function trimTrailingSlash(url: string): string {
	return url.replace(/\/+$/, '');
}

export async function callCobalt(
	context: IExecuteFunctions,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
	itemIndex?: number,
): Promise<IDataObject> {
	const credentials = (await context.getCredentials('cobaltApi')) as unknown as CobaltCredentials;
	const baseUrl = trimTrailingSlash(credentials.instanceUrl);

	const headers: IDataObject = {
		Accept: 'application/json',
	};
	if (method !== 'GET' && body !== undefined) {
		headers['Content-Type'] = 'application/json';
	}
	if (credentials.authentication === 'apiKey' && credentials.apiKey) {
		headers.Authorization = `Api-Key ${credentials.apiKey}`;
	}

	const options: IHttpRequestOptions = {
		method,
		url: `${baseUrl}${path}`,
		headers,
		json: true,
	};
	if (body !== undefined) {
		options.body = body;
	}

	let response: IDataObject;
	try {
		response = (await context.helpers.httpRequest(options)) as IDataObject;
	} catch (error) {
		throw new NodeApiError(context.getNode(), error as JsonObject, { itemIndex });
	}

	if (response && response.status === 'error') {
		const cobaltErr = (response as unknown as { error: { code: string; context?: JsonObject } })
			.error;
		throwCobaltError(context.getNode(), cobaltErr, itemIndex);
	}

	return response;
}
