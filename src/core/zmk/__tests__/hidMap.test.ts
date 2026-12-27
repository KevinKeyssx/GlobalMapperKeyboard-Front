import { describe, expect, it } from 'vitest';
import { decodeHidParamToZmkKeycode, encodeZmkKeycodeToHidParam } from '../hidMap';

describe( 'ZMK HID Usage Map', () => {
	it( 'codifica y decodifica letras, números y teclas especiales', () => {
		const cases: string[] = [ 'A', 'Z', 'N1', 'N0', 'SEMI', 'SPACE', 'RET', 'BSPC', 'ESC', 'F12' ];

		for ( const code of cases ) {
			const encoded: number | null = encodeZmkKeycodeToHidParam( code );
			expect( encoded ).not.toBeNull();
			expect( decodeHidParamToZmkKeycode( encoded as number ) ).toEqual({
				code		: code,
				modifiers	: [],
			});
		}
	});

	it( 'codifica y decodifica modificadores implícitos LC/LS/LA/LG/RA', () => {
		const encoded: number | null = encodeZmkKeycodeToHidParam( 'C', [ 'LC', 'LS' ] );
		expect( encoded ).not.toBeNull();
		expect( decodeHidParamToZmkKeycode( encoded as number ) ).toEqual({
			code		: 'C',
			modifiers	: [ 'LC', 'LS' ],
		});

		const altGrE: number | null = encodeZmkKeycodeToHidParam( 'E', [ 'RA' ] );
		expect( altGrE ).not.toBeNull();
		expect( decodeHidParamToZmkKeycode( altGrE as number ) ).toEqual({
			code		: 'E',
			modifiers	: [ 'RA' ],
		});
	});

	it( 'codifica y decodifica teclas de media (Consumer Page 0x0C)', () => {
		const mediaCodes: string[] = [ 'C_VOL_UP', 'C_AC_SEARCH', 'C_AC_BACK', 'C_AC_FORWARD' ];

		for ( const code of mediaCodes ) {
			const encoded: number | null = encodeZmkKeycodeToHidParam( code );
			expect( encoded ).not.toBeNull();
			expect( decodeHidParamToZmkKeycode( encoded as number ) ).toEqual({
				code		: code,
				modifiers	: [],
			});
		}
	});

	it( 'codifica símbolos con Shift implícito (ej. LPAR -> LS(N9))', () => {
		const lpar: number | null = encodeZmkKeycodeToHidParam( 'LPAR' );
		expect( lpar ).not.toBeNull();
		expect( decodeHidParamToZmkKeycode( lpar as number ) ).toEqual({
			code		: 'N9',
			modifiers	: [ 'LS' ],
		});
	});
});
