import type { KeyBinding, KeymapProject, Layer, ModifierCode } from '../core/zmk/types';

function kp( code: string, modifiers: ModifierCode[] = [] ): KeyBinding {
	return { type: 'kp', code, modifiers };
}

function mo( layerIndex: number ): KeyBinding {
	return { type: 'mo', layerIndex };
}

function trans(): KeyBinding {
	return { type: 'trans' };
}

function none(): KeyBinding {
	return { type: 'none' };
}

const DEFAULT_PREAMBLE: string = `#include <behaviors.dtsi>
#include <dt-bindings/zmk/keys.h>
#include <dt-bindings/zmk/bt.h>`;

export function createDefaultPreset(): KeymapProject {
	const layers: Layer[] = [
		{
			id			: 'layer-0-base',
			nodeName	: 'base_layer',
			name		: '0: Base',
			color		: '#38bdf8',
			bindings	: [
				// Fila 0 (6 izq + 6 der)
				kp( 'TAB' ), kp( 'Q' ), kp( 'W' ), kp( 'E' ), kp( 'R' ), kp( 'T' ),
				kp( 'Y' ), kp( 'U' ), kp( 'I' ), kp( 'O' ), kp( 'P' ), kp( 'BSPC' ),
				// Fila 1 (6 izq + 6 der)
				kp( 'LCTRL' ), kp( 'A' ), kp( 'S' ), kp( 'D' ), kp( 'F' ), kp( 'G' ),
				kp( 'H' ), kp( 'J' ), kp( 'K' ), kp( 'L' ), kp( 'SEMI' ), kp( 'SQT' ),
				// Fila 2 (6 izq + 6 der)
				kp( 'LSHFT' ), kp( 'Z' ), kp( 'X' ), kp( 'C' ), kp( 'V' ), kp( 'B' ),
				kp( 'N' ), kp( 'M' ), kp( 'COMMA' ), kp( 'DOT' ), kp( 'FSLH' ), kp( 'ESC' ),
				// Pulgares (3 izq + 3 der)
				kp( 'LGUI' ), mo( 1 ), kp( 'SPACE' ),
				kp( 'RET' ), mo( 2 ), kp( 'RALT' ),
			],
		},
		{
			id			: 'layer-1-lower',
			nodeName	: 'lower_layer',
			name		: '1: Lower',
			color		: '#a78bfa',
			bindings	: [
				// Fila 0 (6 izq + 6 der)
				kp( 'TAB' ), kp( 'N1' ), kp( 'N2' ), kp( 'N3' ), kp( 'N4' ), kp( 'N5' ),
				kp( 'N6' ), kp( 'N7' ), kp( 'N8' ), kp( 'N9' ), kp( 'N0' ), kp( 'BSPC' ),
				// Fila 1 (6 izq + 6 der)
				{ type: 'bt', command: 'BT_CLR' },
				{ type: 'bt', command: 'BT_SEL', index: 0 },
				{ type: 'bt', command: 'BT_SEL', index: 1 },
				{ type: 'bt', command: 'BT_SEL', index: 2 },
				{ type: 'bt', command: 'BT_SEL', index: 3 },
				{ type: 'bt', command: 'BT_SEL', index: 4 },
				kp( 'LEFT' ), kp( 'DOWN' ), kp( 'UP' ), kp( 'RIGHT' ), trans(), trans(),
				// Fila 2 (6 izq + 6 der)
				kp( 'LSHFT' ), trans(), trans(), trans(), trans(), trans(),
				kp( 'HOME' ), kp( 'PG_DN' ), kp( 'PG_UP' ), kp( 'END' ), trans(), kp( 'DEL' ),
				// Pulgares (3 izq + 3 der)
				kp( 'LGUI' ), trans(), kp( 'SPACE' ),
				kp( 'RET' ), trans(), kp( 'RALT' ),
			],
		},
		{
			id			: 'layer-2-raise',
			nodeName	: 'raise_layer',
			name		: '2: Raise',
			color		: '#34d399',
			bindings	: [
				// Fila 0 (6 izq + 6 der)
				kp( 'TAB' ), kp( 'EXCL' ), kp( 'AT' ), kp( 'HASH' ), kp( 'DLLR' ), kp( 'PRCNT' ),
				kp( 'CARET' ), kp( 'AMPS' ), kp( 'STAR' ), kp( 'LPAR' ), kp( 'RPAR' ), kp( 'BSPC' ),
				// Fila 1 (6 izq + 6 der)
				kp( 'LCTRL' ), kp( 'F1' ), kp( 'F2' ), kp( 'F3' ), kp( 'F4' ), kp( 'F5' ),
				kp( 'MINUS' ), kp( 'EQUAL' ), kp( 'LBKT' ), kp( 'RBKT' ), kp( 'BSLH' ), kp( 'GRAVE' ),
				// Fila 2 (6 izq + 6 der)
				kp( 'LSHFT' ), kp( 'C_PREV' ), kp( 'C_VOL_DN' ), kp( 'C_VOL_UP' ), kp( 'C_NEXT' ), kp( 'C_MUTE' ),
				kp( 'UNDER' ), kp( 'PLUS' ), kp( 'LBRC' ), kp( 'RBRC' ), kp( 'PIPE' ), kp( 'TILDE' ),
				// Pulgares (3 izq + 3 der)
				kp( 'LGUI' ), trans(), kp( 'SPACE' ),
				kp( 'RET' ), trans(), none(),
			],
		},
	];

	return {
		layoutId		: 'corne-42',
		mirrored		: false,
		keymapLocale	: 'US',
		preamble		: DEFAULT_PREAMBLE,
		postamble		: '',
		customBehaviors	: [],
		layers			: layers,
	};
}
