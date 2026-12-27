import { describe, expect, it } from 'vitest';
import { findLayerActivators } from '../layerActivators';
import type { Layer } from '../types';

function createBaseLayers(): Layer[] {
	return [
		{
			id			: 'l0',
			name		: '0: BASE',
			nodeName	: 'default_layer',
			color		: '#38bdf8',
			bindings	: [
				{ type: 'mo', layerIndex: 1 },
				{ type: 'lt', layerIndex: 2, tap: 'SPACE' },
				{ type: 'sl', layerIndex: 4 },
				{ type: 'tog', layerIndex: 5 },
				{ type: 'to', layerIndex: 6 },
				{ type: 'raw', raw: '&ht_layer_tap 2 4' },
			],
		},
		{ id: 'l1', name: '1: LOWER', nodeName: 'layer_1', color: '#a78bfa', bindings: [ { type: 'trans' } ] },
		{ id: 'l2', name: '2: RAISE', nodeName: 'layer_2', color: '#34d399', bindings: [ { type: 'trans' }, { type: 'trans' } ] },
		{ id: 'l3', name: '3: ADJUST', nodeName: 'layer_3', color: '#fb923c', bindings: [ { type: 'trans' } ] },
		{ id: 'l4', name: '4: NAV', nodeName: 'layer_4', color: '#f472b6', bindings: [ { type: 'trans' } ] },
		{ id: 'l5', name: '5: MEDIA', nodeName: 'layer_5', color: '#facc15', bindings: [ { type: 'trans' } ] },
		{ id: 'l6', name: '6: GAME', nodeName: 'layer_6', color: '#22d3ee', bindings: [ { type: 'trans' } ] },
	];
}

describe( 'findLayerActivators', (): void => {
	it( 'returns empty map for base layer 0', (): void => {
		const layers: Layer[] = createBaseLayers();
		const result = findLayerActivators( layers, 0 );
		expect( result.size ).toBe( 0 );
	} );

	it( 'detects mo, lt, sl, tog and to activators', (): void => {
		const layers: Layer[] = createBaseLayers();

		expect( findLayerActivators( layers, 1 ).get( 0 ) ).toEqual({
			keyIndex	: 0,
			mode		: 'hold',
			label		: 'Mantener',
		});

		expect( findLayerActivators( layers, 2 ).get( 1 ) ).toEqual({
			keyIndex	: 1,
			mode		: 'hold',
			label		: 'Mantener',
		});

		expect( findLayerActivators( layers, 4 ).get( 2 ) ).toEqual({
			keyIndex	: 2,
			mode		: 'tap',
			label		: '1 Toque',
		});

		expect( findLayerActivators( layers, 5 ).get( 3 ) ).toEqual({
			keyIndex	: 3,
			mode		: 'toggle',
			label		: 'Toggle',
		});

		expect( findLayerActivators( layers, 6 ).get( 4 ) ).toEqual({
			keyIndex	: 4,
			mode		: 'to',
			label		: 'Ir a',
		});
	} );

	it( 'detects custom hold-tap behavior targeting two layers', (): void => {
		const layers: Layer[] = createBaseLayers();

		expect( findLayerActivators( layers, 2 ).get( 5 ) ).toEqual({
			keyIndex	: 5,
			mode		: 'hold',
			label		: 'Mantener',
		});

		expect( findLayerActivators( layers, 4 ).get( 5 ) ).toEqual({
			keyIndex	: 5,
			mode		: 'tap',
			label		: '1 Toque',
		});
	} );

	it( 'detects conditional_layers combo activators', (): void => {
		const layers: Layer[] = createBaseLayers();
		const rawKeymap: string = `
			conditional_layers {
				compatible = "zmk,conditional-layers";
				tri_layer {
					if-layers = <LOWER RAISE>;
					then-layer = <ADJUST>;
				};
			};
		`;

		const result = findLayerActivators( layers, 3, rawKeymap );
		expect( result.get( 0 ) ).toEqual({ keyIndex: 0, mode: 'combo', label: 'Combo' });
		expect( result.get( 1 ) ).toEqual({ keyIndex: 1, mode: 'combo', label: 'Combo' });
		expect( result.get( 5 ) ).toEqual({ keyIndex: 5, mode: 'combo', label: 'Combo' });
	} );
} );
