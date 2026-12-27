import type {
	CustomBehaviorDef,
	CustomBehaviorKind,
	KeyBinding,
	KeymapProject,
	Layer,
	MouseButtonCode,
	MoveDirection,
	ScrollDirection,
} from './types';
import { unwrapModifiers } from './keycodes';
import { detectLayoutByKeyCount } from '../../layouts';

export const LAYER_COLOR_PALETTE: string[] = [
	'#38bdf8', // sky
	'#a78bfa', // violet
	'#34d399', // emerald
	'#fb923c', // orange
	'#f472b6', // pink
	'#facc15', // amber
	'#22d3ee', // cyan
	'#f87171', // red
];

const MOUSE_BUTTONS: Set<string> = new Set([ 'LCLK', 'RCLK', 'MCLK', 'MB4', 'MB5' ]);
const SCROLL_DIRS: Set<string> = new Set([ 'SCRL_UP', 'SCRL_DOWN', 'SCRL_LEFT', 'SCRL_RIGHT' ]);
const MOVE_DIRS: Set<string> = new Set([ 'MOVE_UP', 'MOVE_DOWN', 'MOVE_LEFT', 'MOVE_RIGHT' ]);

interface NodeSpan {
	start	: number;
	end		: number;
	bodyStart: number;
	bodyEnd	: number;
}

/**
 * Encuentra el cierre '}' correspondiente a una llave de apertura '{'
 * ignorando comentarios //, /* ... *\/ y cadenas entre comillas.
 */
function findMatchingBrace( source: string, openIndex: number ): number {
	let depth: number = 0;
	let i: number = openIndex;

	while ( i < source.length ) {
		const ch: string = source[ i ];
		const next: string = source[ i + 1 ] ?? '';

		if ( ch === '/' && next === '/' ) {
			const nl: number = source.indexOf( '\n', i + 2 );
			i = nl === -1 ? source.length : nl + 1;
			continue;
		}

		if ( ch === '/' && next === '*' ) {
			const close: number = source.indexOf( '*/', i + 2 );
			i = close === -1 ? source.length : close + 2;
			continue;
		}

		if ( ch === '"' ) {
			i++;

			while ( i < source.length ) {
				if ( source[ i ] === '\\' ) {
					i += 2;
					continue;
				}

				if ( source[ i ] === '"' ) {
					i++;
					break;
				}

				i++;
			}

			continue;
		}

		if ( ch === '{' ) {
			depth++;
		} else if ( ch === '}' ) {
			depth--;

			if ( depth === 0 ) {
				return i;
			}
		}

		i++;
	}

	return -1;
}

/**
 * Elimina comentarios C/Devicetree preservando saltos de línea para escaneo limpio.
 */
function stripComments( input: string ): string {
	let result: string = '';
	let i: number = 0;

	while ( i < input.length ) {
		const ch: string = input[ i ];
		const next: string = input[ i + 1 ] ?? '';

		if ( ch === '/' && next === '/' ) {
			const nl: number = input.indexOf( '\n', i + 2 );
			if ( nl === -1 ) {
				break;
			}
			result += '\n';
			i = nl + 1;
			continue;
		}

		if ( ch === '/' && next === '*' ) {
			const close: number = input.indexOf( '*/', i + 2 );
			if ( close === -1 ) {
				break;
			}
			const chunk: string = input.slice( i, close + 2 );
			result += chunk.replace( /[^\n]/g, ' ' );
			i = close + 2;
			continue;
		}

		result += ch;
		i++;
	}

	return result;
}

function findKeymapNode( source: string ): NodeSpan | null {
	const regex: RegExp = /\bkeymap\s*\{/g;
	let match: RegExpExecArray | null = regex.exec( source );

	while ( match ) {
		const openBrace: number = source.indexOf( '{', match.index );
		const closeBrace: number = findMatchingBrace( source, openBrace );

		if ( closeBrace !== -1 ) {
			const body: string = source.slice( openBrace + 1, closeBrace );

			if ( body.includes( 'zmk,keymap' ) || body.includes( 'bindings' ) ) {
				let end: number = closeBrace + 1;

				while ( end < source.length && /\s/.test( source[ end ] ) ) {
					end++;
				}

				if ( source[ end ] === ';' ) {
					end++;
				}

				return {
					start		: match.index,
					end			: end,
					bodyStart	: openBrace + 1,
					bodyEnd		: closeBrace,
				};
			}
		}

		match = regex.exec( source );
	}

	return null;
}

function extractDefines( preamble: string ): Map<string, number> {
	const map: Map<string, number> = new Map();
	const clean: string = stripComments( preamble );
	const regex: RegExp = /^\s*#define\s+([A-Za-z_][A-Za-z0-9_]*)\s+(\d+)\s*$/gm;
	let match: RegExpExecArray | null = regex.exec( clean );

	while ( match ) {
		map.set( match[ 1 ], Number( match[ 2 ] ) );
		match = regex.exec( clean );
	}

	return map;
}

function extractCustomBehaviors( source: string ): CustomBehaviorDef[] {
	const defs: CustomBehaviorDef[] = [];
	const seen: Set<string> = new Set();
	const clean: string = stripComments( source );

	const scanSection = ( sectionName: string, kind: CustomBehaviorKind ): void => {
		const sectionRegex: RegExp = new RegExp( `\\b${ sectionName }\\s*\\{`, 'g' );
		let sectionMatch: RegExpExecArray | null = sectionRegex.exec( clean );

		while ( sectionMatch ) {
			const openIdx: number = clean.indexOf( '{', sectionMatch.index );
			const closeIdx: number = findMatchingBrace( clean, openIdx );

			if ( closeIdx !== -1 ) {
				const body: string = clean.slice( openIdx + 1, closeIdx );
				const childRegex: RegExp = /([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*([A-Za-z_][A-Za-z0-9_-]*)\s*\{/g;
				let childMatch: RegExpExecArray | null = childRegex.exec( body );

				while ( childMatch ) {
					const label: string = childMatch[ 1 ];
					const childOpen: number = body.indexOf( '{', childMatch.index );
					const childClose: number = findMatchingBrace( body, childOpen );

					if ( !seen.has( label ) && kind !== 'combo' ) {
						seen.add( label );
						defs.push({
							name		: label,
							kind		: kind,
							rawLabel	: `&${ label }`,
							description	: kind === 'macro' ? 'Macro personalizada' : 'Behavior personalizado',
						});
					}

					if ( childClose !== -1 ) {
						childRegex.lastIndex = childClose + 1;
					}

					childMatch = childRegex.exec( body );
				}
			}

			sectionMatch = sectionRegex.exec( clean );
		}
	};

	scanSection( 'behaviors', 'behavior' );
	scanSection( 'macros', 'macro' );

	// También detectar nodos standalone con compatible = "zmk,behavior-..."
	const standaloneRegex: RegExp = /([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*([A-Za-z_][A-Za-z0-9_-]*)\s*\{/g;
	let match: RegExpExecArray | null = standaloneRegex.exec( clean );

	while ( match ) {
		const label: string = match[ 1 ];
		const openIdx: number = clean.indexOf( '{', match.index );
		const closeIdx: number = findMatchingBrace( clean, openIdx );

		if ( closeIdx !== -1 && !seen.has( label ) ) {
			const body: string = clean.slice( openIdx + 1, closeIdx );

			if ( body.includes( 'zmk,behavior-macro' ) ) {
				seen.add( label );
				defs.push({
					name		: label,
					kind		: 'macro',
					rawLabel	: `&${ label }`,
					description	: 'Macro personalizada',
				});
			} else if ( body.includes( 'zmk,behavior-' ) ) {
				seen.add( label );
				defs.push({
					name		: label,
					kind		: 'behavior',
					rawLabel	: `&${ label }`,
					description	: 'Behavior personalizado',
				});
			}
		}

		match = standaloneRegex.exec( clean );
	}

	return defs;
}

function splitBindingTokens( bindingsText: string ): string[] {
	const clean: string = stripComments( bindingsText ).trim();

	if ( !clean ) {
		return [];
	}

	// Cada binding en Devicetree ZMK comienza con '&'
	const rawParts: string[] = clean.split( /(?=&[A-Za-z_])/ );
	const tokens: string[] = [];

	for ( const part of rawParts ) {
		const normalized: string = part.replace( /\s+/g, ' ' ).trim();

		if ( normalized.length > 0 ) {
			tokens.push( normalized );
		}
	}

	return tokens;
}

function resolveLayerRef( token: string, defines: Map<string, number> ): number | null {
	if ( /^\d+$/.test( token ) ) {
		return Number( token );
	}

	const mapped: number | undefined = defines.get( token );
	return mapped !== undefined ? mapped : null;
}

export function parseBindingToken( rawToken: string, defines: Map<string, number> = new Map() ): KeyBinding {
	const clean: string = rawToken.replace( /\s+/g, ' ' ).trim();
	const parts: string[] = clean.split( ' ' );
	const behavior: string = parts[ 0 ] ?? '';

	if ( behavior === '&trans' && parts.length === 1 ) {
		return { type: 'trans' };
	}

	if ( behavior === '&none' && parts.length === 1 ) {
		return { type: 'none' };
	}

	if ( behavior === '&bootloader' && parts.length === 1 ) {
		return { type: 'system', action: 'bootloader' };
	}

	if ( behavior === '&sys_reset' && parts.length === 1 ) {
		return { type: 'system', action: 'sys_reset' };
	}

	if ( behavior === '&kp' && parts.length >= 2 ) {
		const arg: string = parts.slice( 1 ).join( ' ' );
		const unwrapped = unwrapModifiers( arg );
		return {
			type		: 'kp',
			code		: unwrapped.code,
			modifiers	: unwrapped.modifiers,
		};
	}

	if ( behavior === '&mt' && parts.length === 3 ) {
		return {
			type	: 'mt',
			hold	: parts[ 1 ],
			tap		: parts[ 2 ],
		};
	}

	if ( behavior === '&lt' && parts.length === 3 ) {
		const layerIndex: number | null = resolveLayerRef( parts[ 1 ], defines );

		if ( layerIndex !== null ) {
			return {
				type		: 'lt',
				layerIndex	: layerIndex,
				tap			: parts[ 2 ],
			};
		}
	}

	if ( ( behavior === '&mo' || behavior === '&to' || behavior === '&tog' || behavior === '&sl' ) && parts.length === 2 ) {
		const layerIndex: number | null = resolveLayerRef( parts[ 1 ], defines );

		if ( layerIndex !== null ) {
			const type = behavior.slice( 1 ) as 'mo' | 'to' | 'tog' | 'sl';
			return {
				type		: type,
				layerIndex	: layerIndex,
			};
		}
	}

	if ( behavior === '&mkp' && parts.length === 2 && MOUSE_BUTTONS.has( parts[ 1 ] ) ) {
		return {
			type	: 'mkp',
			button	: parts[ 1 ] as MouseButtonCode,
		};
	}

	if ( behavior === '&msc' && parts.length === 2 && SCROLL_DIRS.has( parts[ 1 ] ) ) {
		return {
			type		: 'msc',
			direction	: parts[ 1 ] as ScrollDirection,
		};
	}

	if ( behavior === '&mmv' && parts.length === 2 && MOVE_DIRS.has( parts[ 1 ] ) ) {
		return {
			type		: 'mmv',
			direction	: parts[ 1 ] as MoveDirection,
		};
	}

	if ( behavior === '&bt' && parts.length >= 2 ) {
		const command: string = parts[ 1 ];
		const idx: number | undefined = parts[ 2 ] !== undefined && /^\d+$/.test( parts[ 2 ] )
			? Number( parts[ 2 ] )
			: undefined;

		return {
			type	: 'bt',
			command	: command,
			index	: idx,
		};
	}

	return {
		type	: 'raw',
		raw		: clean,
	};
}

function formatLayerDisplayName( nodeName: string, index: number, explicitLabel?: string ): string {
	if ( explicitLabel && explicitLabel.trim().length > 0 ) {
		return explicitLabel.trim();
	}

	const pretty: string = nodeName
		.replace( /_layer$/i, '' )
		.replace( /[_-]+/g, ' ' )
		.replace( /\b\w/g, ( ch: string ): string => ch.toUpperCase() )
		.trim();

	return pretty || `Capa ${ index }`;
}

function extractLayers( keymapBody: string, defines: Map<string, number> ): Layer[] {
	const layers: Layer[] = [];
	const clean: string = stripComments( keymapBody );
	let cursor: number = 0;

	while ( cursor < clean.length ) {
		const remaining: string = clean.slice( cursor );
		const match: RegExpMatchArray | null = remaining.match( /([A-Za-z_][A-Za-z0-9_-]*)\s*\{/ );

		if ( !match || match.index === undefined ) {
			break;
		}

		const nodeName: string = match[ 1 ];
		const absMatchStart: number = cursor + match.index;
		const openIdx: number = clean.indexOf( '{', absMatchStart );
		const closeIdx: number = findMatchingBrace( clean, openIdx );

		if ( closeIdx === -1 ) {
			break;
		}

		const body: string = keymapBody.slice( openIdx + 1, closeIdx );
		const bindingsMatch: RegExpMatchArray | null = body.match( /\bbindings\s*=\s*<([\s\S]*?)>\s*;/ );

		if ( bindingsMatch ) {
			const labelMatch: RegExpMatchArray | null = body.match( /\blabel\s*=\s*"([^"]+)"\s*;/ );
			const tokens: string[] = splitBindingTokens( bindingsMatch[ 1 ] );
			const index: number = layers.length;

			layers.push({
				id			: `layer-${ index }-${ nodeName }`,
				nodeName	: nodeName,
				name		: formatLayerDisplayName( nodeName, index, labelMatch?.[ 1 ] ),
				color		: LAYER_COLOR_PALETTE[ index % LAYER_COLOR_PALETTE.length ],
				bindings	: tokens.map( ( tok: string ): KeyBinding => parseBindingToken( tok, defines ) ),
			});
		}

		cursor = closeIdx + 1;
	}

	return layers;
}

export interface ParseKeymapResult {
	project		: KeymapProject;
	warnings	: string[];
}

export function parseKeymap( source: string, preferredLayoutId?: string ): ParseKeymapResult {
	const warnings: string[] = [];
	const keymapNode: NodeSpan | null = findKeymapNode( source );

	if ( !keymapNode ) {
		throw new Error( 'No se encontró un bloque válido `keymap { compatible = "zmk,keymap"; ... }` en el archivo.' );
	}

	const preamble: string = source.slice( 0, keymapNode.start ).trimEnd();
	const postamble: string = source.slice( keymapNode.end ).trimStart();
	const keymapBody: string = source.slice( keymapNode.bodyStart, keymapNode.bodyEnd );

	const defines: Map<string, number> = extractDefines( preamble );
	const layers: Layer[] = extractLayers( keymapBody, defines );

	if ( layers.length === 0 ) {
		throw new Error( 'El bloque `keymap` no contiene ninguna capa con `bindings = < ... >;`.' );
	}

	const customBehaviors: CustomBehaviorDef[] = extractCustomBehaviors( `${ preamble }\n${ postamble }` );
	const firstKeyCount: number = layers[ 0 ].bindings.length;
	const layoutId: string = preferredLayoutId ?? detectLayoutByKeyCount( firstKeyCount ).id;

	if ( !preamble.includes( 'pointing.h' ) && !preamble.includes( 'mouse.h' ) ) {
		const usesPointing: boolean = layers.some( ( layer: Layer ): boolean =>
			layer.bindings.some( ( b: KeyBinding ): boolean => b.type === 'mkp' || b.type === 'msc' || b.type === 'mmv' ),
		);

		if ( usesPointing ) {
			warnings.push( 'Se detectaron bindings de mouse/trackball sin `#include <dt-bindings/zmk/pointing.h>`.' );
		}
	}

	return {
		project		: {
			layoutId		: layoutId,
			mirrored		: false,
			keymapLocale	: 'ES',
			preamble		: preamble,
			postamble		: postamble,
			customBehaviors	: customBehaviors,
			layers			: layers,
		},
		warnings	: warnings,
	};
}
