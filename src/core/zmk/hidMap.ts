import type { ModifierCode } from './types';
import { normalizeKeycode } from './keycodes';

const PAGE_KEYBOARD: number = 0x07;
const PAGE_CONSUMER: number = 0x0c;

const MOD_BITS: Record<ModifierCode, number> = {
	LC	: 0x01,
	LS	: 0x02,
	LA	: 0x04,
	LG	: 0x08,
	RA	: 0x40,
};

const MOD_ORDER: ModifierCode[] = [ 'LC', 'LS', 'LA', 'LG', 'RA' ];

interface HidEntry {
	page	: number;
	id		: number;
}

const KEY_TO_HID: Record<string, HidEntry> = {
	// Letras (Keyboard/Keypad page 0x07)
	A: { page: PAGE_KEYBOARD, id: 0x04 },
	B: { page: PAGE_KEYBOARD, id: 0x05 },
	C: { page: PAGE_KEYBOARD, id: 0x06 },
	D: { page: PAGE_KEYBOARD, id: 0x07 },
	E: { page: PAGE_KEYBOARD, id: 0x08 },
	F: { page: PAGE_KEYBOARD, id: 0x09 },
	G: { page: PAGE_KEYBOARD, id: 0x0a },
	H: { page: PAGE_KEYBOARD, id: 0x0b },
	I: { page: PAGE_KEYBOARD, id: 0x0c },
	J: { page: PAGE_KEYBOARD, id: 0x0d },
	K: { page: PAGE_KEYBOARD, id: 0x0e },
	L: { page: PAGE_KEYBOARD, id: 0x0f },
	M: { page: PAGE_KEYBOARD, id: 0x10 },
	N: { page: PAGE_KEYBOARD, id: 0x11 },
	O: { page: PAGE_KEYBOARD, id: 0x12 },
	P: { page: PAGE_KEYBOARD, id: 0x13 },
	Q: { page: PAGE_KEYBOARD, id: 0x14 },
	R: { page: PAGE_KEYBOARD, id: 0x15 },
	S: { page: PAGE_KEYBOARD, id: 0x16 },
	T: { page: PAGE_KEYBOARD, id: 0x17 },
	U: { page: PAGE_KEYBOARD, id: 0x18 },
	V: { page: PAGE_KEYBOARD, id: 0x19 },
	W: { page: PAGE_KEYBOARD, id: 0x1a },
	X: { page: PAGE_KEYBOARD, id: 0x1b },
	Y: { page: PAGE_KEYBOARD, id: 0x1c },
	Z: { page: PAGE_KEYBOARD, id: 0x1d },
	// Números
	N1: { page: PAGE_KEYBOARD, id: 0x1e },
	N2: { page: PAGE_KEYBOARD, id: 0x1f },
	N3: { page: PAGE_KEYBOARD, id: 0x20 },
	N4: { page: PAGE_KEYBOARD, id: 0x21 },
	N5: { page: PAGE_KEYBOARD, id: 0x22 },
	N6: { page: PAGE_KEYBOARD, id: 0x23 },
	N7: { page: PAGE_KEYBOARD, id: 0x24 },
	N8: { page: PAGE_KEYBOARD, id: 0x25 },
	N9: { page: PAGE_KEYBOARD, id: 0x26 },
	N0: { page: PAGE_KEYBOARD, id: 0x27 },
	// Edición / navegación
	RET		: { page: PAGE_KEYBOARD, id: 0x28 },
	ESC		: { page: PAGE_KEYBOARD, id: 0x29 },
	BSPC	: { page: PAGE_KEYBOARD, id: 0x2a },
	TAB		: { page: PAGE_KEYBOARD, id: 0x2b },
	SPACE	: { page: PAGE_KEYBOARD, id: 0x2c },
	MINUS	: { page: PAGE_KEYBOARD, id: 0x2d },
	EQUAL	: { page: PAGE_KEYBOARD, id: 0x2e },
	LBKT	: { page: PAGE_KEYBOARD, id: 0x2f },
	RBKT	: { page: PAGE_KEYBOARD, id: 0x30 },
	BSLH	: { page: PAGE_KEYBOARD, id: 0x31 },
	SEMI	: { page: PAGE_KEYBOARD, id: 0x33 },
	SQT		: { page: PAGE_KEYBOARD, id: 0x34 },
	GRAVE	: { page: PAGE_KEYBOARD, id: 0x35 },
	COMMA	: { page: PAGE_KEYBOARD, id: 0x36 },
	DOT		: { page: PAGE_KEYBOARD, id: 0x37 },
	FSLH	: { page: PAGE_KEYBOARD, id: 0x38 },
	CAPS	: { page: PAGE_KEYBOARD, id: 0x39 },
	// F1-F24
	F1	: { page: PAGE_KEYBOARD, id: 0x3a },
	F2	: { page: PAGE_KEYBOARD, id: 0x3b },
	F3	: { page: PAGE_KEYBOARD, id: 0x3c },
	F4	: { page: PAGE_KEYBOARD, id: 0x3d },
	F5	: { page: PAGE_KEYBOARD, id: 0x3e },
	F6	: { page: PAGE_KEYBOARD, id: 0x3f },
	F7	: { page: PAGE_KEYBOARD, id: 0x40 },
	F8	: { page: PAGE_KEYBOARD, id: 0x41 },
	F9	: { page: PAGE_KEYBOARD, id: 0x42 },
	F10	: { page: PAGE_KEYBOARD, id: 0x43 },
	F11	: { page: PAGE_KEYBOARD, id: 0x44 },
	F12	: { page: PAGE_KEYBOARD, id: 0x45 },
	PSCRN: { page: PAGE_KEYBOARD, id: 0x46 },
	INS	: { page: PAGE_KEYBOARD, id: 0x49 },
	HOME: { page: PAGE_KEYBOARD, id: 0x4a },
	PG_UP: { page: PAGE_KEYBOARD, id: 0x4b },
	DEL	: { page: PAGE_KEYBOARD, id: 0x4c },
	END	: { page: PAGE_KEYBOARD, id: 0x4d },
	PG_DN: { page: PAGE_KEYBOARD, id: 0x4e },
	RIGHT: { page: PAGE_KEYBOARD, id: 0x4f },
	LEFT: { page: PAGE_KEYBOARD, id: 0x50 },
	DOWN: { page: PAGE_KEYBOARD, id: 0x51 },
	UP	: { page: PAGE_KEYBOARD, id: 0x52 },
	// Numpad
	KP_NUM		: { page: PAGE_KEYBOARD, id: 0x53 },
	KP_DIVIDE	: { page: PAGE_KEYBOARD, id: 0x54 },
	KP_MULTIPLY	: { page: PAGE_KEYBOARD, id: 0x55 },
	KP_MINUS	: { page: PAGE_KEYBOARD, id: 0x56 },
	KP_PLUS		: { page: PAGE_KEYBOARD, id: 0x57 },
	KP_ENTER	: { page: PAGE_KEYBOARD, id: 0x58 },
	KP_N1		: { page: PAGE_KEYBOARD, id: 0x59 },
	KP_N2		: { page: PAGE_KEYBOARD, id: 0x5a },
	KP_N3		: { page: PAGE_KEYBOARD, id: 0x5b },
	KP_N4		: { page: PAGE_KEYBOARD, id: 0x5c },
	KP_N5		: { page: PAGE_KEYBOARD, id: 0x5d },
	KP_N6		: { page: PAGE_KEYBOARD, id: 0x5e },
	KP_N7		: { page: PAGE_KEYBOARD, id: 0x5f },
	KP_N8		: { page: PAGE_KEYBOARD, id: 0x60 },
	KP_N9		: { page: PAGE_KEYBOARD, id: 0x61 },
	KP_N0		: { page: PAGE_KEYBOARD, id: 0x62 },
	KP_DOT		: { page: PAGE_KEYBOARD, id: 0x63 },
	NUBS		: { page: PAGE_KEYBOARD, id: 0x64 },
	F13			: { page: PAGE_KEYBOARD, id: 0x68 },
	F14			: { page: PAGE_KEYBOARD, id: 0x69 },
	F15			: { page: PAGE_KEYBOARD, id: 0x6a },
	F16			: { page: PAGE_KEYBOARD, id: 0x6b },
	F17			: { page: PAGE_KEYBOARD, id: 0x6c },
	F18			: { page: PAGE_KEYBOARD, id: 0x6d },
	F19			: { page: PAGE_KEYBOARD, id: 0x6e },
	F20			: { page: PAGE_KEYBOARD, id: 0x6f },
	F21			: { page: PAGE_KEYBOARD, id: 0x70 },
	F22			: { page: PAGE_KEYBOARD, id: 0x71 },
	F23			: { page: PAGE_KEYBOARD, id: 0x72 },
	F24			: { page: PAGE_KEYBOARD, id: 0x73 },
	// Modificadores
	LCTRL	: { page: PAGE_KEYBOARD, id: 0xe0 },
	LSHFT	: { page: PAGE_KEYBOARD, id: 0xe1 },
	LALT	: { page: PAGE_KEYBOARD, id: 0xe2 },
	LGUI	: { page: PAGE_KEYBOARD, id: 0xe3 },
	RCTRL	: { page: PAGE_KEYBOARD, id: 0xe4 },
	RSHFT	: { page: PAGE_KEYBOARD, id: 0xe5 },
	RALT	: { page: PAGE_KEYBOARD, id: 0xe6 },
	RGUI	: { page: PAGE_KEYBOARD, id: 0xe7 },
	// Consumer page (0x0C)
	C_POWER		: { page: PAGE_CONSUMER, id: 0x0030 },
	C_RESET		: { page: PAGE_CONSUMER, id: 0x0031 },
	C_SLEEP		: { page: PAGE_CONSUMER, id: 0x0032 },
	C_BRI_UP	: { page: PAGE_CONSUMER, id: 0x6f },
	C_BRI_DN	: { page: PAGE_CONSUMER, id: 0x70 },
	C_NEXT		: { page: PAGE_CONSUMER, id: 0xb5 },
	C_PREV		: { page: PAGE_CONSUMER, id: 0xb6 },
	C_STOP		: { page: PAGE_CONSUMER, id: 0xb7 },
	C_PP		: { page: PAGE_CONSUMER, id: 0xcd },
	C_MUTE		: { page: PAGE_CONSUMER, id: 0xe2 },
	C_VOL_UP	: { page: PAGE_CONSUMER, id: 0xe9 },
	C_VOL_DN	: { page: PAGE_CONSUMER, id: 0xea },
	C_AL_CALC	: { page: PAGE_CONSUMER, id: 0x0192 },
	C_AL_LOCK	: { page: PAGE_CONSUMER, id: 0x019e },
	C_AC_SEARCH	: { page: PAGE_CONSUMER, id: 0x0221 },
	C_AC_BACK	: { page: PAGE_CONSUMER, id: 0x0224 },
	C_AC_FORWARD: { page: PAGE_CONSUMER, id: 0x0225 },
};

const SHIFTED_SYMBOL_MAP: Record<string, string> = {
	EXCL	: 'N1',
	AT		: 'N2',
	HASH	: 'N3',
	DLLR	: 'N4',
	PRCNT	: 'N5',
	CARET	: 'N6',
	AMPS	: 'N7',
	STAR	: 'N8',
	LPAR	: 'N9',
	RPAR	: 'N0',
	UNDER	: 'MINUS',
	PLUS	: 'EQUAL',
	LBRC	: 'LBKT',
	RBRC	: 'RBKT',
	PIPE	: 'BSLH',
	COLON	: 'SEMI',
	DQT		: 'SQT',
	LT		: 'COMMA',
	GT		: 'DOT',
	QMARK	: 'FSLH',
	TILDE	: 'GRAVE',
};

const HID_TO_KEY: Map<number, string> = new Map(
	Object.entries( KEY_TO_HID ).map( ( [ key, entry ] ): [ number, string ] => [
		( ( entry.page & 0xff ) << 16 ) | ( entry.id & 0xffff ),
		key,
	] ),
);

export function encodeZmkKeycodeToHidParam(
	code: string,
	modifiers: ModifierCode[] = [],
): number | null {
	const normalized: string = normalizeKeycode( code );
	const shiftedBase: string | undefined = SHIFTED_SYMBOL_MAP[ normalized ];
	const baseKey: string = shiftedBase ?? normalized;
	const entry: HidEntry | undefined = KEY_TO_HID[ baseKey ];

	if ( !entry ) {
		return null;
	}

	let modMask: number = shiftedBase ? MOD_BITS.LS : 0;

	for ( const mod of modifiers ) {
		modMask |= MOD_BITS[ mod ];
	}

	return ( ( ( modMask & 0xff ) << 24 ) | ( ( entry.page & 0xff ) << 16 ) | ( entry.id & 0xffff ) ) >>> 0;
}

export function decodeHidParamToZmkKeycode(
	param: number,
): { code: string; modifiers: ModifierCode[] } | null {
	const unsigned: number = param >>> 0;
	const usageKey: number = unsigned & 0x00ffffff;
	const modMask: number = ( unsigned >>> 24 ) & 0xff;
	const code: string | undefined = HID_TO_KEY.get( usageKey );

	if ( !code ) {
		return null;
	}

	const modifiers: ModifierCode[] = [];

	for ( const mod of MOD_ORDER ) {
		if ( ( modMask & MOD_BITS[ mod ] ) !== 0 ) {
			modifiers.push( mod );
		}
	}

	return {
		code		: code,
		modifiers	: modifiers,
	};
}
