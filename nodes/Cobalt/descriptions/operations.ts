import type { INodeProperties } from 'n8n-workflow';

import { optionsForOperation } from './common';

export const operationProperty: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	default: 'downloadMedia',
	options: [
		{
			name: 'Download Media',
			value: 'downloadMedia',
			description: 'Request cobalt to process a URL and return the resulting media as binary',
			action: 'Download media from a URL',
		},
		{
			name: 'Get Download URL',
			value: 'getDownloadUrl',
			description:
				'Request cobalt to process a URL and return the tunnel/redirect URL as JSON only',
			action: 'Get the download URL for a media link',
		},
		{
			name: 'Get Instance Info',
			value: 'getInstanceInfo',
			description: 'Fetch metadata of the cobalt instance (version, supported services, limits)',
			action: 'Get cobalt instance info',
		},
	],
};

export const urlProperty: INodeProperties = {
	displayName: 'URL',
	name: 'url',
	type: 'string',
	default: '',
	required: true,
	placeholder: 'https://www.youtube.com/watch?v=...',
	description: 'The URL of the media to process',
	displayOptions: {
		show: {
			operation: ['downloadMedia', 'getDownloadUrl'],
		},
	},
};

export const binaryPropertyNameProperty: INodeProperties = {
	displayName: 'Put Output File in Field',
	name: 'binaryPropertyName',
	type: 'string',
	default: 'data',
	required: true,
	description: 'Name of the binary field to write the downloaded file to',
	displayOptions: {
		show: {
			operation: ['downloadMedia'],
		},
	},
};

export const splitPickerItemsProperty: INodeProperties = {
	displayName: 'Split Picker Items',
	name: 'splitPickerItems',
	type: 'boolean',
	default: true,
	description:
		'Whether to emit one output item per file when cobalt returns a picker (e.g. Instagram carousels). If disabled, files are bundled into a single item as data_0, data_1, ...',
	displayOptions: {
		show: {
			operation: ['downloadMedia'],
		},
	},
};

export const downloadOptions: INodeProperties = optionsForOperation([
	'downloadMedia',
	'getDownloadUrl',
]);

export const nodeProperties: INodeProperties[] = [
	operationProperty,
	urlProperty,
	binaryPropertyNameProperty,
	splitPickerItemsProperty,
	downloadOptions,
];
