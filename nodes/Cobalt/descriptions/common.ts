import type { INodeProperties } from 'n8n-workflow';

const optionsCollection: INodeProperties = {
	displayName: 'Options',
	name: 'options',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	options: [
		{
			displayName: 'Always Proxy',
			name: 'alwaysProxy',
			type: 'boolean',
			default: false,
			description: 'Whether to tunnel all downloads through the cobalt instance',
		},
		{
			displayName: 'Audio Bitrate',
			name: 'audioBitrate',
			type: 'options',
			default: '128',
			options: [
				{ name: '8 Kbps', value: '8' },
				{ name: '64 Kbps', value: '64' },
				{ name: '96 Kbps', value: '96' },
				{ name: '128 Kbps', value: '128' },
				{ name: '256 Kbps', value: '256' },
				{ name: '320 Kbps', value: '320' },
			],
		},
		{
			displayName: 'Audio Format',
			name: 'audioFormat',
			type: 'options',
			default: 'mp3',
			options: [
				{ name: 'Best', value: 'best' },
				{ name: 'MP3', value: 'mp3' },
				{ name: 'OGG', value: 'ogg' },
				{ name: 'Opus', value: 'opus' },
				{ name: 'WAV', value: 'wav' },
			],
		},
		{
			displayName: 'Convert GIF (Twitter/X)',
			name: 'convertGif',
			type: 'boolean',
			default: true,
			description: 'Whether to convert Twitter/X GIFs to MP4',
		},
		{
			displayName: 'Disable Metadata',
			name: 'disableMetadata',
			type: 'boolean',
			default: false,
			description: 'Whether to strip metadata from the resulting file',
		},
		{
			displayName: 'Download Mode',
			name: 'downloadMode',
			type: 'options',
			default: 'auto',
			options: [
				{ name: 'Audio Only', value: 'audio' },
				{ name: 'Auto', value: 'auto' },
				{ name: 'Mute (Video without Audio)', value: 'mute' },
			],
		},
		{
			displayName: 'Filename Style',
			name: 'filenameStyle',
			type: 'options',
			default: 'basic',
			options: [
				{ name: 'Basic', value: 'basic' },
				{ name: 'Classic', value: 'classic' },
				{ name: 'Nerdy', value: 'nerdy' },
				{ name: 'Pretty', value: 'pretty' },
			],
		},
		{
			displayName: 'Local Processing',
			name: 'localProcessing',
			type: 'options',
			default: 'disabled',
			description:
				'Cobalt client-side stitching mode. Leave disabled — n8n cannot perform local processing.',
			options: [
				{ name: 'Disabled', value: 'disabled' },
				{ name: 'Forced', value: 'forced' },
				{ name: 'Preferred', value: 'preferred' },
			],
		},
		{
			displayName: 'Subtitle Language',
			name: 'subtitleLang',
			type: 'string',
			default: '',
			placeholder: 'en',
			description: 'ISO 639-1 language code (e.g. "en", "de")',
		},
		{
			displayName: 'TikTok Full Audio',
			name: 'tiktokFullAudio',
			type: 'boolean',
			default: false,
			description: 'Whether to download the full original TikTok audio',
		},
		{
			displayName: 'Video Quality',
			name: 'videoQuality',
			type: 'options',
			default: '1080',
			options: [
				{ name: '144p', value: '144' },
				{ name: '240p', value: '240' },
				{ name: '360p', value: '360' },
				{ name: '480p', value: '480' },
				{ name: '720p', value: '720' },
				{ name: '1080p', value: '1080' },
				{ name: '1440p', value: '1440' },
				{ name: '2160p (4K)', value: '2160' },
				{ name: '4320p (8K)', value: '4320' },
				{ name: 'Max', value: 'max' },
			],
		},
		{
			displayName: 'YouTube Allow H.265',
			name: 'allowH265',
			type: 'boolean',
			default: false,
			description: 'Whether to allow H.265/HEVC streams from YouTube',
		},
		{
			displayName: 'YouTube Better Audio',
			name: 'youtubeBetterAudio',
			type: 'boolean',
			default: false,
			description: 'Whether to prefer higher-quality YouTube audio streams when available',
		},
		{
			displayName: 'YouTube Dub Language',
			name: 'youtubeDubLang',
			type: 'string',
			default: '',
			placeholder: 'en',
			description: 'ISO 639-1 code of preferred YouTube audio dub',
		},
		{
			displayName: 'YouTube HLS',
			name: 'youtubeHLS',
			type: 'boolean',
			default: false,
			description: 'Whether to use the HLS variant for YouTube',
		},
		{
			displayName: 'YouTube Video Codec',
			name: 'youtubeVideoCodec',
			type: 'options',
			default: 'h264',
			options: [
				{ name: 'AV1', value: 'av1' },
				{ name: 'H.264', value: 'h264' },
				{ name: 'VP9', value: 'vp9' },
			],
		},
		{
			displayName: 'YouTube Video Container',
			name: 'youtubeVideoContainer',
			type: 'options',
			default: 'auto',
			options: [
				{ name: 'Auto', value: 'auto' },
				{ name: 'MKV', value: 'mkv' },
				{ name: 'MP4', value: 'mp4' },
				{ name: 'WebM', value: 'webm' },
			],
		},
	],
};

export function optionsForOperation(operations: string[]): INodeProperties {
	return {
		...optionsCollection,
		displayOptions: {
			show: {
				operation: operations,
			},
		},
	};
}

export const COBALT_BODY_KEYS = [
	'audioBitrate',
	'audioFormat',
	'alwaysProxy',
	'convertGif',
	'disableMetadata',
	'downloadMode',
	'filenameStyle',
	'localProcessing',
	'subtitleLang',
	'tiktokFullAudio',
	'videoQuality',
	'allowH265',
	'youtubeBetterAudio',
	'youtubeDubLang',
	'youtubeHLS',
	'youtubeVideoCodec',
	'youtubeVideoContainer',
] as const;

export type CobaltOptionKey = (typeof COBALT_BODY_KEYS)[number];
