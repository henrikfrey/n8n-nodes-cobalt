import { NodeOperationError } from 'n8n-workflow';
import type {
	IBinaryKeyData,
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

import { COBALT_BODY_KEYS } from './descriptions/common';
import { nodeProperties } from './descriptions/operations';
import { callCobalt } from './helpers/request';
import type { CobaltResponse } from './helpers/request';
import { fetchBinary } from './helpers/tunnel';

function buildRequestBody(url: string, options: IDataObject): IDataObject {
	const body: IDataObject = { url };
	for (const key of COBALT_BODY_KEYS) {
		const value = options[key];
		if (value === undefined || value === null) continue;
		if (typeof value === 'string' && value.trim() === '') continue;
		body[key] = value;
	}
	return body;
}

function pickerFilename(pickerItem: { type: string; url: string }, index: number): string {
	const fromUrl = pickerItem.url.split('/').pop()?.split('?')[0];
	if (fromUrl && fromUrl.includes('.')) return fromUrl;
	const ext = pickerItem.type === 'photo' ? 'jpg' : pickerItem.type === 'gif' ? 'gif' : 'mp4';
	return `picker-${index + 1}.${ext}`;
}

export class Cobalt implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Cobalt',
		name: 'cobalt',
		icon: 'file:cobalt.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Download media via a self-hosted cobalt.tools API',
		defaults: {
			name: 'Cobalt',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'cobaltApi',
				required: true,
			},
		],
		properties: nodeProperties,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const operation = this.getNodeParameter('operation', itemIndex) as string;

				if (operation === 'getInstanceInfo') {
					const response = await callCobalt(this, 'GET', '/', undefined, itemIndex);
					returnData.push({ json: response, pairedItem: { item: itemIndex } });
					continue;
				}

				const url = this.getNodeParameter('url', itemIndex) as string;
				const options = this.getNodeParameter('options', itemIndex, {}) as IDataObject;
				const body = buildRequestBody(url, options);

				const response = (await callCobalt(
					this,
					'POST',
					'/',
					body,
					itemIndex,
				)) as unknown as CobaltResponse;

				if (operation === 'getDownloadUrl') {
					returnData.push({
						json: { ...(response as unknown as IDataObject), originalUrl: url },
						pairedItem: { item: itemIndex },
					});
					continue;
				}

				const binaryPropertyName = this.getNodeParameter(
					'binaryPropertyName',
					itemIndex,
					'data',
				) as string;
				const splitPickerItems = this.getNodeParameter(
					'splitPickerItems',
					itemIndex,
					true,
				) as boolean;

				if (response.status === 'tunnel' || response.status === 'redirect') {
					const binary = await fetchBinary(this, response.url, response.filename);
					returnData.push({
						json: {
							status: response.status,
							filename: response.filename,
							originalUrl: url,
						},
						binary: { [binaryPropertyName]: binary },
						pairedItem: { item: itemIndex },
					});
				} else if (response.status === 'picker') {
					if (splitPickerItems) {
						for (let i = 0; i < response.picker.length; i++) {
							const pickerItem = response.picker[i];
							const filename = pickerFilename(pickerItem, i);
							const binary = await fetchBinary(this, pickerItem.url, filename);
							returnData.push({
								json: {
									status: 'picker',
									type: pickerItem.type,
									index: i,
									filename,
									originalUrl: url,
								},
								binary: { [binaryPropertyName]: binary },
								pairedItem: { item: itemIndex },
							});
						}
						if (response.audio) {
							const audioFilename = response.audioFilename ?? 'audio.mp3';
							const audioBinary = await fetchBinary(this, response.audio, audioFilename);
							returnData.push({
								json: {
									status: 'picker',
									type: 'audio',
									filename: audioFilename,
									originalUrl: url,
								},
								binary: { [binaryPropertyName]: audioBinary },
								pairedItem: { item: itemIndex },
							});
						}
					} else {
						const binary: IBinaryKeyData = {};
						for (let i = 0; i < response.picker.length; i++) {
							const pickerItem = response.picker[i];
							const filename = pickerFilename(pickerItem, i);
							binary[`${binaryPropertyName}_${i}`] = await fetchBinary(
								this,
								pickerItem.url,
								filename,
							);
						}
						if (response.audio) {
							const audioFilename = response.audioFilename ?? 'audio.mp3';
							binary[`${binaryPropertyName}_audio`] = await fetchBinary(
								this,
								response.audio,
								audioFilename,
							);
						}
						returnData.push({
							json: {
								status: 'picker',
								count: response.picker.length,
								originalUrl: url,
							},
							binary,
							pairedItem: { item: itemIndex },
						});
					}
				} else if (response.status === 'local-processing') {
					throw new NodeOperationError(
						this.getNode(),
						'Cobalt returned a local-processing response, which n8n cannot perform',
						{
							description:
								'Set the "Local Processing" option to "disabled" or use a different cobalt instance.',
							itemIndex,
						},
					);
				} else {
					throw new NodeOperationError(
						this.getNode(),
						`Unexpected cobalt response status: ${String((response as IDataObject).status)}`,
						{ itemIndex },
					);
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: itemIndex },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
