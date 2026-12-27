import { describe, expect, it } from 'vitest';
import {
	createExampleGamingMacro,
	generateMacroBindings,
	generateMacroNode,
	sanitizeMacroName,
} from '../macros';
import type { MacroDefinition } from '../types';

describe( 'ZMK Macros Generator', () => {
	it( 'sanitiza nombres de macro a identificadores Devicetree válidos', () => {
		expect( sanitizeMacroName( 'Combo 1 al 0!' ) ).toBe( 'combo_1_al_0' );
		expect( sanitizeMacroName( '123_test' ) ).toBe( 'm_123_test' );
		expect( sanitizeMacroName( 'Acción Rápida' ) ).toBe( 'accion_rapida' );
	});

	it( 'genera macro oneshot con tap-ms y wait-ms', () => {
		const macro: MacroDefinition = createExampleGamingMacro();
		const node: string = generateMacroNode( macro );

		expect( node ).toContain( 'compatible = "zmk,behavior-macro";' );
		expect( node ).toContain( '#binding-cells = <0>;' );
		expect( node ).toContain( 'wait-ms = <40>;' );
		expect( node ).toContain( 'tap-ms = <25>;' );
		expect( node ).toContain( '&kp N1, &kp N2' );
		expect( node ).toContain( '&kp N0' );
	});

	it( 'genera macro en modo repeat N veces', () => {
		const macro: MacroDefinition = {
			id			: 'm1',
			name		: 'spam_q',
			label		: 'Spam Q',
			mode		: 'repeat',
			repeatCount	: 3,
			tapMs		: 20,
			waitMs		: 50,
			steps		: [
				{ id: 's1', kind: 'tap', keyCode: 'Q' },
				{ id: 's2', kind: 'wait', waitMs: 100 },
			],
		};

		expect( generateMacroBindings( macro ) ).toEqual([
			'&kp Q', '&macro_wait_time 100',
			'&kp Q', '&macro_wait_time 100',
			'&kp Q', '&macro_wait_time 100',
		]);
	});

	it( 'genera macro en modo hold_release usando &macro_pause_for_release', () => {
		const macro: MacroDefinition = {
			id			: 'm2',
			name		: 'hold_shift_w',
			label		: 'Correr',
			mode		: 'hold_release',
			repeatCount	: 2,
			tapMs		: 20,
			waitMs		: 20,
			steps		: [
				{ id: 's1', kind: 'tap', keyCode: 'LSHFT' },
				{ id: 's2', kind: 'tap', keyCode: 'W' },
			],
		};

		expect( generateMacroBindings( macro ) ).toEqual([
			'&macro_press &kp LSHFT',
			'&macro_press &kp W',
			'&macro_pause_for_release',
			'&macro_release &kp W',
			'&macro_release &kp LSHFT',
		]);
	});
});
