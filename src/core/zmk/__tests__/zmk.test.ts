import { describe, expect, it } from 'vitest';
import fixtureSource from './fixtures/charybdis_mini36.keymap?raw';
import { parseBindingToken, parseKeymap } from '../parser';
import { generateKeymap } from '../generator';
import { validateDevicetreeSyntax, validateProject } from '../validator';
import { CHARYBDIS_MINI_36 } from '../../../layouts/charybdis_mini36';
import { PHYSICAL_LAYOUTS } from '../../../layouts';
import { formatBindingDisplay } from '../keycodes';
import type { KeyBinding } from '../types';

describe( 'ZMK Parser', () => {
	it( 'parsea correctamente el fixture charybdis_mini36.keymap y preserva preamble', () => {
		const { project, warnings } = parseKeymap( fixtureSource );

		expect( warnings ).toHaveLength( 0 );
		expect( project.layoutId ).toBe( 'charybdis-mini-36' );
		expect( project.layers ).toHaveLength( 3 );
		expect( project.layers[ 0 ].bindings ).toHaveLength( 36 );
		expect( project.layers[ 1 ].bindings ).toHaveLength( 36 );
		expect( project.layers[ 2 ].bindings ).toHaveLength( 36 );

		// Preserva includes, behaviors, macros y combos
		expect( project.preamble ).toContain( '#include <dt-bindings/zmk/pointing.h>' );
		expect( project.preamble ).toContain( 'hm: homerow_mods' );
		expect( project.preamble ).toContain( 'sample_macro: sample_macro' );
		expect( project.preamble ).toContain( 'combo_esc' );
	});

	it( 'extrae behaviors y macros custom hacia customBehaviors', () => {
		const { project } = parseKeymap( fixtureSource );
		const names: string[] = project.customBehaviors.map( ( b ): string => b.rawLabel );

		expect( names ).toContain( '&hm' );
		expect( names ).toContain( '&sample_macro' );
	});

	it( 'resuelve #define numéricos en referencias de capa', () => {
		const { project } = parseKeymap( fixtureSource );
		const baseLayer = project.layers[ 0 ];
		const ltNav: KeyBinding = baseLayer.bindings[ 30 ];
		const toSym: KeyBinding = baseLayer.bindings[ 35 ];

		expect( ltNav ).toEqual({ type: 'lt', layerIndex: 2, tap: 'ESC' });
		expect( toSym ).toEqual({ type: 'to', layerIndex: 1 });
	});

	it( 'parsea tokens con modificadores, mouse, bluetooth, sistema y raw', () => {
		expect( parseBindingToken( '&kp LC(LS(C))' ) ).toEqual({
			type		: 'kp',
			code		: 'C',
			modifiers	: [ 'LC', 'LS' ],
		});
		expect( parseBindingToken( '&mkp LCLK' ) ).toEqual({ type: 'mkp', button: 'LCLK' });
		expect( parseBindingToken( '&msc SCRL_UP' ) ).toEqual({ type: 'msc', direction: 'SCRL_UP' });
		expect( parseBindingToken( '&bt BT_SEL 2' ) ).toEqual({ type: 'bt', command: 'BT_SEL', index: 2 });
		expect( parseBindingToken( '&bootloader' ) ).toEqual({ type: 'system', action: 'bootloader' });
		expect( parseBindingToken( '&hm LGUI A' ) ).toEqual({ type: 'raw', raw: '&hm LGUI A' });
	});
});

describe( 'ZMK Generator (Round-Trip)', () => {
	it( 'genera un archivo .keymap re-parseable sin pérdida de teclas ni behaviors', () => {
		const { project } = parseKeymap( fixtureSource );
		const output: string = generateKeymap( project, CHARYBDIS_MINI_36 );

		expect( output ).toContain( 'compatible = "zmk,keymap";' );
		expect( output ).toContain( '&hm LGUI A' );
		expect( output ).toContain( '&sample_macro' );
		expect( output ).toContain( '#include <dt-bindings/zmk/pointing.h>' );

		const reparsed = parseKeymap( output );
		expect( reparsed.project.layers ).toHaveLength( project.layers.length );

		for ( let i: number = 0; i < project.layers.length; i++ ) {
			expect( reparsed.project.layers[ i ].bindings ).toEqual( project.layers[ i ].bindings );
		}

		expect( validateDevicetreeSyntax( output ) ).toHaveLength( 0 );
		expect( validateProject( reparsed.project, CHARYBDIS_MINI_36 ) ).toHaveLength( 0 );
	});
});

describe( 'ZMK Validator', () => {
	it( 'detecta capas con número incorrecto de teclas', () => {
		const { project } = parseKeymap( fixtureSource );
		project.layers[ 0 ].bindings.pop();

		const issues = validateProject( project, CHARYBDIS_MINI_36 );
		expect( issues.some( ( i ): boolean => i.severity === 'error' && i.id === 'count-0' ) ).toBe( true );
	});

	it( 'advierte sobre capas activadas con &to que no tienen salida', () => {
		const { project } = parseKeymap( fixtureSource );
		// Eliminar el &to BASE de la capa 1
		project.layers[ 1 ].bindings[ 33 ] = { type: 'none' };

		const issues = validateProject( project, CHARYBDIS_MINI_36 );
		expect( issues.some( ( i ): boolean => i.severity === 'warning' && i.id === 'trap-1' ) ).toBe( true );
	});

	it( 'detecta llaves desbalanceadas y falta de punto y coma', () => {
		const badSource: string = `keymap { compatible = "zmk,keymap"; base { bindings = < &kp A > }`;
		const issues = validateDevicetreeSyntax( badSource );

		expect( issues.some( ( i ): boolean => i.id === 'unbalanced-braces' ) ).toBe( true );
		expect( issues.some( ( i ): boolean => i.id === 'missing-semicolon' ) ).toBe( true );
	});
});

describe( 'Physical Layouts', () => {
	it( 'todos los layouts tienen índices únicos y secuenciales de 0 a keyCount - 1', () => {
		for ( const layout of PHYSICAL_LAYOUTS ) {
			expect( layout.keys ).toHaveLength( layout.keyCount );
			const indices: number[] = layout.keys.map( ( k ): number => k.index );
			const expected: number[] = Array.from( { length: layout.keyCount }, ( _, idx ): number => idx );
			expect( indices ).toEqual( expected );
		}
	});
});

describe( 'Shortcut Icons Display', () => {
	it( 'reconoce atajos de Windows independientemente del orden de modificadores', () => {
		const emoji = formatBindingDisplay( { type: 'kp', code: 'DOT', modifiers: [ 'LG' ] }, 'ES', [] );
		expect( emoji.primary ).toBe( 'Emoji' );
		expect( emoji.icon ).toBe( 'smile' );

		const monLeft = formatBindingDisplay( { type: 'kp', code: 'LEFT', modifiers: [ 'LG', 'LS' ] }, 'ES', [] );
		expect( monLeft.primary ).toBe( 'Mon ←' );
		expect( monLeft.icon ).toBe( 'monitor-left' );

		const monRight = formatBindingDisplay( { type: 'kp', code: 'RIGHT', modifiers: [ 'LS', 'LG' ] }, 'ES', [] );
		expect( monRight.primary ).toBe( 'Mon →' );
		expect( monRight.icon ).toBe( 'monitor-right' );

		const screenshot = formatBindingDisplay( { type: 'kp', code: 'S', modifiers: [ 'LG', 'LS' ] }, 'ES', [] );
		expect( screenshot.primary ).toBe( 'Captura' );
		expect( screenshot.icon ).toBe( 'camera' );
	});
});
