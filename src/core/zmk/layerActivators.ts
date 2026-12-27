import type { KeyBinding, Layer } from './types';

export type LayerActivatorMode = 'hold' | 'tap' | 'toggle' | 'to' | 'combo';

export interface LayerActivatorInfo {
	keyIndex	: number;
	mode		: LayerActivatorMode;
	label		: string;
}

interface RawLayerTarget {
	layerIndex	: number;
	mode		: LayerActivatorMode;
}

const NON_LAYER_RAW_BEHAVIORS: Set<string> = new Set<string>([
	'kp',
	'mt',
	'bt',
	'mkp',
	'msc',
	'mmv',
	'rgb_ug',
	'ext_power',
	'out',
	'studio_unlock',
	'bootloader',
	'sys_reset',
	'trans',
	'none',
]);

const MODE_LABELS: Record<LayerActivatorMode, string> = {
	hold	: 'Mantener',
	tap		: '1 Toque',
	toggle	: 'Toggle',
	to		: 'Ir a',
	combo	: 'Combo',
};

function stripLayerNumberPrefix( name: string ): string {
	return name.replace( /^\d+\s*:\s*/, '' ).trim().toLowerCase();
}

function resolveLayerToken( token: string, layers: Layer[] ): number | null {
	const cleaned: string = token.trim();

	if ( !cleaned ) {
		return null;
	}

	if ( /^\d+$/.test( cleaned ) ) {
		const numeric: number = Number( cleaned );
		return numeric >= 0 && numeric < layers.length ? numeric : null;
	}

	const normalized: string = cleaned.toLowerCase();

	for ( let i: number = 0; i < layers.length; i += 1 ) {
		const fullName: string = layers[ i ].name.trim().toLowerCase();
		const shortName: string = stripLayerNumberPrefix( layers[ i ].name );

		if ( fullName === normalized || shortName === normalized ) {
			return i;
		}
	}

	return null;
}

function extractRawLayerTargets( raw: string, layers: Layer[] ): RawLayerTarget[] {
	const match: RegExpMatchArray | null = raw.trim().match( /^&([a-zA-Z0-9_-]+)\s+([^\s]+)(?:\s+([^\s]+))?/ );

	if ( !match ) {
		return [];
	}

	const behaviorName: string = match[ 1 ].toLowerCase();

	if ( NON_LAYER_RAW_BEHAVIORS.has( behaviorName ) ) {
		return [];
	}

	const targets: RawLayerTarget[] = [];
	const firstLayer: number | null = resolveLayerToken( match[ 2 ], layers );

	if ( firstLayer !== null ) {
		targets.push({
			layerIndex	: firstLayer,
			mode		: 'hold',
		});
	}

	if ( match[ 3 ] ) {
		const secondLayer: number | null = resolveLayerToken( match[ 3 ], layers );

		if ( secondLayer !== null ) {
			targets.push({
				layerIndex	: secondLayer,
				mode		: 'tap',
			});
		}
	}

	return targets;
}

function extractConditionalLayerSources(
	rawKeymapText: string,
	targetLayerIndex: number,
	layers: Layer[],
): number[] {
	if ( !rawKeymapText || !rawKeymapText.includes( 'conditional_layers' ) ) {
		return [];
	}

	const sources: Set<number> = new Set<number>();
	const blockRegex: RegExp = /if-layers\s*=\s*<([^>]+)>\s*;\s*then-layer\s*=\s*<([^>]+)>\s*;/g;
	let match: RegExpExecArray | null = blockRegex.exec( rawKeymapText );

	while ( match !== null ) {
		const thenIndex: number | null = resolveLayerToken( match[ 2 ], layers );

		if ( thenIndex === targetLayerIndex ) {
			const tokens: string[] = match[ 1 ].trim().split( /\s+/ );

			for ( const token of tokens ) {
				const srcIndex: number | null = resolveLayerToken( token, layers );

				if ( srcIndex !== null && srcIndex !== targetLayerIndex ) {
					sources.add( srcIndex );
				}
			}
		}

		match = blockRegex.exec( rawKeymapText );
	}

	return [ ...sources ];
}

function getBindingActivationMode(
	binding: KeyBinding,
	targetLayerIndex: number,
	layers: Layer[],
): LayerActivatorMode | null {
	switch ( binding.type ) {
		case 'mo':
		case 'lt':
			return binding.layerIndex === targetLayerIndex ? 'hold' : null;
		case 'sl':
			return binding.layerIndex === targetLayerIndex ? 'tap' : null;
		case 'tog':
			return binding.layerIndex === targetLayerIndex ? 'toggle' : null;
		case 'to':
			return binding.layerIndex === targetLayerIndex ? 'to' : null;
		case 'raw': {
			const targets: RawLayerTarget[] = extractRawLayerTargets( binding.raw, layers );
			const matched: RawLayerTarget | undefined = targets.find(
				( t: RawLayerTarget ): boolean => t.layerIndex === targetLayerIndex,
			);
			return matched ? matched.mode : null;
		}
		default:
			return null;
	}
}

export function findLayerActivators(
	layers: Layer[],
	targetLayerIndex: number,
	rawKeymapText?: string,
): Map<number, LayerActivatorInfo> {
	const result: Map<number, LayerActivatorInfo> = new Map<number, LayerActivatorInfo>();

	if ( targetLayerIndex <= 0 || targetLayerIndex >= layers.length ) {
		return result;
	}

	// Priorizar capa 0 primero, luego el resto de capas
	const searchOrder: number[] = [];

	if ( layers.length > 0 && targetLayerIndex !== 0 ) {
		searchOrder.push( 0 );
	}

	for ( let i: number = 1; i < layers.length; i += 1 ) {
		if ( i !== targetLayerIndex ) {
			searchOrder.push( i );
		}
	}

	for ( const layerIdx of searchOrder ) {
		const layer: Layer = layers[ layerIdx ];

		for ( let keyIndex: number = 0; keyIndex < layer.bindings.length; keyIndex += 1 ) {
			if ( result.has( keyIndex ) ) {
				continue;
			}

			const mode: LayerActivatorMode | null = getBindingActivationMode(
				layer.bindings[ keyIndex ],
				targetLayerIndex,
				layers,
			);

			if ( mode ) {
				result.set( keyIndex, {
					keyIndex	: keyIndex,
					mode		: mode,
					label		: MODE_LABELS[ mode ],
				} );
			}
		}
	}

	if ( rawKeymapText ) {
		const conditionalSources: number[] = extractConditionalLayerSources(
			rawKeymapText,
			targetLayerIndex,
			layers,
		);

		for ( const srcLayerIndex of conditionalSources ) {
			const srcActivators: Map<number, LayerActivatorInfo> = findLayerActivators(
				layers,
				srcLayerIndex,
			);

			for ( const [ keyIndex ] of srcActivators ) {
				if ( !result.has( keyIndex ) ) {
					result.set( keyIndex, {
						keyIndex	: keyIndex,
						mode		: 'combo',
						label		: MODE_LABELS.combo,
					} );
				}
			}
		}
	}

	return result;
}
