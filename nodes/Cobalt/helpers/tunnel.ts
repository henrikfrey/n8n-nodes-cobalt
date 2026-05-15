import type { IBinaryData, IExecuteFunctions } from 'n8n-workflow';

const CONTENT_DISPOSITION_FILENAME = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i;

function extractFilenameFromHeaders(headers: Record<string, unknown>): string | undefined {
	const disposition = headers['content-disposition'] ?? headers['Content-Disposition'];
	if (typeof disposition === 'string') {
		const match = CONTENT_DISPOSITION_FILENAME.exec(disposition);
		if (match) {
			try {
				return decodeURIComponent(match[1]);
			} catch {
				return match[1];
			}
		}
	}
	return undefined;
}

function extractMimeType(headers: Record<string, unknown>): string {
	const contentType = headers['content-type'] ?? headers['Content-Type'];
	if (typeof contentType === 'string') {
		return contentType.split(';')[0].trim();
	}
	return 'application/octet-stream';
}

export async function fetchBinary(
	context: IExecuteFunctions,
	url: string,
	fallbackFilename: string,
): Promise<IBinaryData> {
	const response = (await context.helpers.httpRequest({
		method: 'GET',
		url,
		encoding: 'arraybuffer',
		returnFullResponse: true,
	})) as { body: ArrayBuffer | Buffer; headers: Record<string, unknown> };

	const buffer = Buffer.isBuffer(response.body) ? response.body : Buffer.from(response.body);
	const filename = extractFilenameFromHeaders(response.headers) ?? fallbackFilename;
	const mimeType = extractMimeType(response.headers);

	return context.helpers.prepareBinaryData(buffer, filename, mimeType);
}
