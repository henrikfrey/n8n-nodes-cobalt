import { NodeOperationError } from 'n8n-workflow';
import type { INode, JsonObject } from 'n8n-workflow';

const ERROR_MESSAGES: Record<string, string> = {
	'error.api.rate_exceeded': 'Cobalt rate limit exceeded. Wait and retry.',
	'error.api.capacity': 'Cobalt instance is at capacity. Retry later.',
	'error.api.generic': 'Cobalt returned a generic error.',
	'error.api.unknown_response': 'Cobalt could not parse the upstream response.',
	'error.api.service.unsupported': 'This service is not supported by the cobalt instance.',
	'error.api.service.disabled': 'This service is disabled on the cobalt instance.',
	'error.api.link.invalid': 'The provided URL is invalid or not parseable.',
	'error.api.link.unsupported': 'The provided link is not supported.',
	'error.api.fetch.fail': 'Cobalt failed to fetch the upstream media.',
	'error.api.fetch.empty': 'Cobalt fetched an empty response from the upstream.',
	'error.api.fetch.rate': 'Cobalt was rate-limited by the upstream service.',
	'error.api.fetch.short_link': 'Cobalt could not resolve the short link.',
	'error.api.fetch.critical': 'Cobalt encountered a critical error fetching the media.',
	'error.api.content.too_long': 'The media is too long to be processed.',
	'error.api.content.video.unavailable': 'The requested video is unavailable.',
	'error.api.content.video.live': 'Live streams cannot be downloaded.',
	'error.api.content.video.private': 'The requested video is private.',
	'error.api.content.video.age': 'The requested video is age-restricted.',
	'error.api.content.video.region': 'The requested video is region-locked.',
	'error.api.content.post.unavailable': 'The requested post is unavailable.',
	'error.api.content.post.private': 'The requested post is private.',
	'error.api.content.post.age': 'The requested post is age-restricted.',
	'error.api.auth.jwt.missing': 'Cobalt requires a bearer token, but none was sent.',
	'error.api.auth.jwt.invalid': 'The bearer token is invalid or expired.',
	'error.api.auth.key.missing': 'Cobalt requires an API key, but none was sent.',
	'error.api.auth.key.invalid': 'The configured API key is invalid.',
	'error.api.auth.turnstile.missing': 'Turnstile verification is required by the cobalt instance.',
	'error.api.auth.turnstile.invalid': 'Turnstile verification failed.',
	'error.api.youtube.codec': 'Cobalt could not find a YouTube stream matching the requested codec.',
	'error.api.youtube.decipher': 'Cobalt failed to decipher the YouTube stream.',
	'error.api.youtube.login': 'Cobalt needs YouTube login to access this video.',
	'error.api.youtube.token_expired': 'Cobalt YouTube token expired.',
};

export interface CobaltError {
	code: string;
	context?: JsonObject;
}

export function describeCobaltError(error: CobaltError): {
	message: string;
	description: string;
} {
	const known = ERROR_MESSAGES[error.code];
	const message = known ?? `Cobalt error: ${error.code}`;
	const description = error.context
		? `code=${error.code} context=${JSON.stringify(error.context)}`
		: `code=${error.code}`;
	return { message, description };
}

export function throwCobaltError(node: INode, error: CobaltError, itemIndex?: number): never {
	const { message, description } = describeCobaltError(error);
	throw new NodeOperationError(node, message, {
		description,
		itemIndex,
	});
}
