import type {
	ActionIconId,
	BindingDisplay,
	KeyBinding,
	KeycodeDef,
	KeymapLocale,
	Layer,
	ModifierCode,
	MouseButtonCode,
	MoveDirection,
	ScrollDirection,
} from './types';

export const MODIFIER_OPTIONS: { code: ModifierCode; label: string; zmkKey: string; short: string }[] = [
	{ code: 'LC', label: 'Ctrl', zmkKey: 'LCTRL', short: 'C' },
	{ code: 'LS', label: 'Shift', zmkKey: 'LSHFT', short: 'S' },
	{ code: 'LA', label: 'Alt', zmkKey: 'LALT', short: 'A' },
	{ code: 'LG', label: 'Win / Gui', zmkKey: 'LGUI', short: 'G' },
	{ code: 'RA', label: 'AltGr', zmkKey: 'RALT', short: 'AG' },
];

export const HOLD_MODIFIER_OPTIONS: { code: string; label: string; short: string }[] = [
	{ code: 'LSHFT', label: 'Left Shift', short: 'LSHFT' },
	{ code: 'LCTRL', label: 'Left Ctrl', short: 'LCTRL' },
	{ code: 'LALT', label: 'Left Alt', short: 'LALT' },
	{ code: 'LGUI', label: 'Left Gui', short: 'LGUI' },
	{ code: 'RSHFT', label: 'Right Shift', short: 'RSHFT' },
	{ code: 'RCTRL', label: 'Right Ctrl', short: 'RCTRL' },
	{ code: 'RALT', label: 'AltGr / RAlt', short: 'RALT' },
	{ code: 'RGUI', label: 'Right Gui', short: 'RGUI' },
];

export const KEYCODE_CATALOG: KeycodeDef[] = [
	// Letras
	{ code: 'A', labelUS: 'A', category: 'alpha' },
	{ code: 'B', labelUS: 'B', category: 'alpha' },
	{ code: 'C', labelUS: 'C', category: 'alpha' },
	{ code: 'D', labelUS: 'D', category: 'alpha' },
	{ code: 'E', labelUS: 'E', category: 'alpha' },
	{ code: 'F', labelUS: 'F', category: 'alpha' },
	{ code: 'G', labelUS: 'G', category: 'alpha' },
	{ code: 'H', labelUS: 'H', category: 'alpha' },
	{ code: 'I', labelUS: 'I', category: 'alpha' },
	{ code: 'J', labelUS: 'J', category: 'alpha' },
	{ code: 'K', labelUS: 'K', category: 'alpha' },
	{ code: 'L', labelUS: 'L', category: 'alpha' },
	{ code: 'M', labelUS: 'M', category: 'alpha' },
	{ code: 'N', labelUS: 'N', category: 'alpha' },
	{ code: 'O', labelUS: 'O', category: 'alpha' },
	{ code: 'P', labelUS: 'P', category: 'alpha' },
	{ code: 'Q', labelUS: 'Q', category: 'alpha' },
	{ code: 'R', labelUS: 'R', category: 'alpha' },
	{ code: 'S', labelUS: 'S', category: 'alpha' },
	{ code: 'T', labelUS: 'T', category: 'alpha' },
	{ code: 'U', labelUS: 'U', category: 'alpha' },
	{ code: 'V', labelUS: 'V', category: 'alpha' },
	{ code: 'W', labelUS: 'W', category: 'alpha' },
	{ code: 'X', labelUS: 'X', category: 'alpha' },
	{ code: 'Y', labelUS: 'Y', category: 'alpha' },
	{ code: 'Z', labelUS: 'Z', category: 'alpha' },
	// Números
	{ code: 'N1', labelUS: '1', category: 'number' },
	{ code: 'N2', labelUS: '2', category: 'number' },
	{ code: 'N3', labelUS: '3', category: 'number' },
	{ code: 'N4', labelUS: '4', category: 'number' },
	{ code: 'N5', labelUS: '5', category: 'number' },
	{ code: 'N6', labelUS: '6', category: 'number' },
	{ code: 'N7', labelUS: '7', category: 'number' },
	{ code: 'N8', labelUS: '8', category: 'number' },
	{ code: 'N9', labelUS: '9', category: 'number' },
	{ code: 'N0', labelUS: '0', category: 'number' },
	{ code: 'NUMBER_1', labelUS: '1', category: 'number' },
	{ code: 'NUMBER_2', labelUS: '2', category: 'number' },
	{ code: 'NUMBER_3', labelUS: '3', category: 'number' },
	{ code: 'NUMBER_4', labelUS: '4', category: 'number' },
	{ code: 'NUMBER_5', labelUS: '5', category: 'number' },
	{ code: 'NUMBER_6', labelUS: '6', category: 'number' },
	{ code: 'NUMBER_7', labelUS: '7', category: 'number' },
	{ code: 'NUMBER_8', labelUS: '8', category: 'number' },
	{ code: 'NUMBER_9', labelUS: '9', category: 'number' },
	{ code: 'NUMBER_0', labelUS: '0', category: 'number' },
	// Símbolos (mapeo visual ES / Latam sobre scancodes US)
	{ code: 'GRAVE', labelUS: '` ~', labelES: 'º ª', labelLATAM: '| °', category: 'symbol' },
	{ code: 'MINUS', labelUS: '- _', labelES: '\' ?', labelLATAM: '\' ?', category: 'symbol' },
	{ code: 'EQUAL', labelUS: '= +', labelES: '¡ ¿', labelLATAM: '¿ ¡', category: 'symbol' },
	{ code: 'LBKT', labelUS: '[ {', labelES: '` ^', labelLATAM: '´ ¨', category: 'symbol' },
	{ code: 'RBKT', labelUS: '] }', labelES: '+ *', labelLATAM: '+ *', category: 'symbol' },
	{ code: 'BSLH', labelUS: '\\ |', labelES: 'ç Ç', labelLATAM: '} ]', category: 'symbol' },
	{ code: 'SEMI', labelUS: ';', labelES: 'Ñ', labelLATAM: 'Ñ', category: 'symbol' },
	{ code: 'SQT', labelUS: '\'', labelES: '´ ¨', labelLATAM: '{ [', category: 'symbol' },
	{ code: 'COMMA', labelUS: ',', labelES: ',', labelLATAM: ',', category: 'symbol' },
	{ code: 'DOT', labelUS: '.', labelES: '.', labelLATAM: '.', category: 'symbol' },
	{ code: 'FSLH', labelUS: '/', labelES: '- _', labelLATAM: '- _', category: 'symbol' },
	{ code: 'NUBS', labelUS: '< >', labelES: '< >', labelLATAM: '< >', category: 'symbol' },
	{ code: 'EXCL', labelUS: '!', category: 'symbol' },
	{ code: 'AT', labelUS: '@', category: 'symbol' },
	{ code: 'HASH', labelUS: '#', category: 'symbol' },
	{ code: 'DLLR', labelUS: '$', category: 'symbol' },
	{ code: 'PRCNT', labelUS: '%', category: 'symbol' },
	{ code: 'CARET', labelUS: '^', category: 'symbol' },
	{ code: 'AMPS', labelUS: '&', category: 'symbol' },
	{ code: 'STAR', labelUS: '*', category: 'symbol' },
	{ code: 'LPAR', labelUS: '(', category: 'symbol' },
	{ code: 'RPAR', labelUS: ')', category: 'symbol' },
	{ code: 'UNDER', labelUS: '_', category: 'symbol' },
	{ code: 'PLUS', labelUS: '+', category: 'symbol' },
	{ code: 'LBRC', labelUS: '{', category: 'symbol' },
	{ code: 'RBRC', labelUS: '}', category: 'symbol' },
	{ code: 'PIPE', labelUS: '|', category: 'symbol' },
	{ code: 'COLON', labelUS: ':', category: 'symbol' },
	{ code: 'DQT', labelUS: '"', category: 'symbol' },
	{ code: 'LT', labelUS: '<', category: 'symbol' },
	{ code: 'GT', labelUS: '>', category: 'symbol' },
	{ code: 'QMARK', labelUS: '?', category: 'symbol' },
	{ code: 'TILDE', labelUS: '~', category: 'symbol' },
	// Navegación / Edición
	{ code: 'ESC', labelUS: 'Esc', category: 'nav' },
	{ code: 'TAB', labelUS: 'Tab', category: 'nav' },
	{ code: 'RET', labelUS: 'Enter', shortLabel: '↵', category: 'nav' },
	{ code: 'SPACE', labelUS: 'Space', shortLabel: '␣', category: 'nav' },
	{ code: 'BSPC', labelUS: 'Bksp', shortLabel: '⌫', category: 'nav' },
	{ code: 'DEL', labelUS: 'Del', shortLabel: 'Del', category: 'nav' },
	{ code: 'INS', labelUS: 'Ins', category: 'nav' },
	{ code: 'HOME', labelUS: 'Home', category: 'nav' },
	{ code: 'END', labelUS: 'End', category: 'nav' },
	{ code: 'PG_UP', labelUS: 'PgUp', category: 'nav' },
	{ code: 'PG_DN', labelUS: 'PgDn', category: 'nav' },
	{ code: 'LEFT', labelUS: '←', category: 'nav' },
	{ code: 'DOWN', labelUS: '↓', category: 'nav' },
	{ code: 'UP', labelUS: '↑', category: 'nav' },
	{ code: 'RIGHT', labelUS: '→', category: 'nav' },
	{ code: 'CAPS', labelUS: 'Caps', category: 'nav' },
	{ code: 'PSCRN', labelUS: 'PrtSc', category: 'nav' },
	// Modificadores
	{ code: 'LSHFT', labelUS: 'LShft', category: 'modifier' },
	{ code: 'RSHFT', labelUS: 'RShft', category: 'modifier' },
	{ code: 'LCTRL', labelUS: 'LCtrl', category: 'modifier' },
	{ code: 'RCTRL', labelUS: 'RCtrl', category: 'modifier' },
	{ code: 'LALT', labelUS: 'LAlt', category: 'modifier' },
	{ code: 'RALT', labelUS: 'AltGr', category: 'modifier' },
	{ code: 'LGUI', labelUS: 'LGui', category: 'modifier' },
	{ code: 'RGUI', labelUS: 'RGui', category: 'modifier' },
	// Funciones F1-F24
	...Array.from({ length: 24 }, ( _, idx ): KeycodeDef => ({
		code		: `F${ idx + 1 }`,
		labelUS		: `F${ idx + 1 }`,
		category	: 'fn',
	})),
	// Numpad
	{ code: 'KP_NUM', labelUS: 'Num', category: 'numpad' },
	{ code: 'KP_DIVIDE', labelUS: 'KP /', category: 'numpad' },
	{ code: 'KP_MULTIPLY', labelUS: 'KP *', category: 'numpad' },
	{ code: 'KP_MINUS', labelUS: 'KP -', category: 'numpad' },
	{ code: 'KP_PLUS', labelUS: 'KP +', category: 'numpad' },
	{ code: 'KP_ENTER', labelUS: 'KP ↵', category: 'numpad' },
	{ code: 'KP_DOT', labelUS: 'KP .', category: 'numpad' },
	{ code: 'KP_N0', labelUS: 'KP 0', category: 'numpad' },
	{ code: 'KP_N1', labelUS: 'KP 1', category: 'numpad' },
	{ code: 'KP_N2', labelUS: 'KP 2', category: 'numpad' },
	{ code: 'KP_N3', labelUS: 'KP 3', category: 'numpad' },
	{ code: 'KP_N4', labelUS: 'KP 4', category: 'numpad' },
	{ code: 'KP_N5', labelUS: 'KP 5', category: 'numpad' },
	{ code: 'KP_N6', labelUS: 'KP 6', category: 'numpad' },
	{ code: 'KP_N7', labelUS: 'KP 7', category: 'numpad' },
	{ code: 'KP_N8', labelUS: 'KP 8', category: 'numpad' },
	{ code: 'KP_N9', labelUS: 'KP 9', category: 'numpad' },
	// Media y Brillo
	{ code: 'C_VOL_UP', labelUS: 'Vol +', category: 'media' },
	{ code: 'C_VOL_DN', labelUS: 'Vol -', category: 'media' },
	{ code: 'C_MUTE', labelUS: 'Mute', category: 'media' },
	{ code: 'C_PP', labelUS: 'Play/Pause', shortLabel: '⏯', category: 'media' },
	{ code: 'C_NEXT', labelUS: 'Next', shortLabel: '⏭', category: 'media' },
	{ code: 'C_PREV', labelUS: 'Prev', shortLabel: '⏮', category: 'media' },
	{ code: 'C_BRI_UP', labelUS: 'Bri +', category: 'media' },
	{ code: 'C_BRI_DN', labelUS: 'Bri -', category: 'media' },
	{ code: 'C_STOP', labelUS: 'Stop', shortLabel: '⏹', category: 'media' },
	{ code: 'C_AC_SEARCH', labelUS: 'Search', category: 'media' },
	{ code: 'C_AC_BACK', labelUS: 'Back', category: 'media' },
	{ code: 'C_AC_FORWARD', labelUS: 'Fwd', category: 'media' },
	{ code: 'C_POWER', labelUS: 'Power', category: 'system' },
	{ code: 'C_RESET', labelUS: 'Reboot', category: 'system' },
	{ code: 'C_SLEEP', labelUS: 'Sleep', category: 'system' },
	{ code: 'C_AL_CALC', labelUS: 'Calc', category: 'system' },
	{ code: 'C_AL_LOCK', labelUS: 'Lock', category: 'system' },
];

const KEYCODE_MAP: Map<string, KeycodeDef> = new Map(
	KEYCODE_CATALOG.map( ( def: KeycodeDef ): [ string, KeycodeDef ] => [ def.code, def ] ),
);

const KEYCODE_ALIASES: Record<string, string> = {
	ENTER		: 'RET',
	RETURN		: 'RET',
	BACKSPACE	: 'BSPC',
	DELETE		: 'DEL',
	ESCAPE		: 'ESC',
	SEMICOLON	: 'SEMI',
	APOS		: 'SQT',
	SINGLE_QUOTE: 'SQT',
	DOUBLE_QUOTES: 'DQT',
	LEFT_SHIFT	: 'LSHFT',
	RIGHT_SHIFT	: 'RSHFT',
	LEFT_CONTROL: 'LCTRL',
	RIGHT_CONTROL: 'RCTRL',
	LEFT_ALT	: 'LALT',
	RIGHT_ALT	: 'RALT',
	LEFT_GUI	: 'LGUI',
	RIGHT_GUI	: 'RGUI',
	LEFT_ARROW	: 'LEFT',
	RIGHT_ARROW	: 'RIGHT',
	UP_ARROW	: 'UP',
	DOWN_ARROW	: 'DOWN',
	LSHIFT		: 'LSHFT',
	RSHIFT		: 'RSHFT',
	LCTL		: 'LCTRL',
	RCTL		: 'RCTRL',
	LCMD		: 'LGUI',
	RCMD		: 'RGUI',
	LWIN		: 'LGUI',
	RWIN		: 'RGUI',
	SPC			: 'SPACE',
	BSP			: 'BSPC',
	SLSH		: 'FSLH',
	BACKSLASH	: 'BSLH',
	LEFT_BRACKET: 'LBKT',
	RIGHT_BRACKET: 'RBKT',
	PGUP		: 'PG_UP',
	PGDN		: 'PG_DN',
	C_PLAY_PAUSE: 'C_PP',
	C_VOLUME_UP	: 'C_VOL_UP',
	C_VOLUME_DOWN: 'C_VOL_DN',
	C_BRIGHTNESS_INC: 'C_BRI_UP',
	C_BRIGHTNESS_DEC: 'C_BRI_DN',
	C_PWR			: 'C_POWER',
	K_PWR			: 'C_POWER',
	K_SLEEP			: 'C_SLEEP',
	NON_US_BSLH		: 'NUBS',
	LA_NONE		: 'NONE',
};

const MOUSE_LABELS: Record<MouseButtonCode, string> = {
	LCLK	: 'Clic Izq',
	RCLK	: 'Clic Der',
	MCLK	: 'Clic Med',
	MB4		: 'Atrás',
	MB5		: 'Adel.',
};

const MOUSE_ICONS: Record<MouseButtonCode, ActionIconId> = {
	LCLK	: 'mouse-left',
	RCLK	: 'mouse-right',
	MCLK	: 'mouse-mid',
	MB4		: 'mouse-back',
	MB5		: 'mouse-fwd',
};

const SCROLL_LABELS: Record<ScrollDirection, string> = {
	SCRL_UP		: 'Scr ↑',
	SCRL_DOWN	: 'Scr ↓',
	SCRL_LEFT	: 'Scr ←',
	SCRL_RIGHT	: 'Scr →',
};

const SCROLL_ICONS: Record<ScrollDirection, ActionIconId> = {
	SCRL_UP		: 'scroll-up',
	SCRL_DOWN	: 'scroll-down',
	SCRL_LEFT	: 'scroll-left',
	SCRL_RIGHT	: 'scroll-right',
};

const MOVE_LABELS: Record<MoveDirection, string> = {
	MOVE_UP		: 'Mov ↑',
	MOVE_DOWN	: 'Mov ↓',
	MOVE_LEFT	: 'Mov ←',
	MOVE_RIGHT	: 'Mov →',
};

const MOVE_ICONS: Record<MoveDirection, ActionIconId> = {
	MOVE_UP		: 'move-up',
	MOVE_DOWN	: 'move-down',
	MOVE_LEFT	: 'move-left',
	MOVE_RIGHT	: 'move-right',
};

interface MediaDisplayMeta {
	label	: string;
	icon	: ActionIconId;
}

const MEDIA_DISPLAY_MAP: Record<string, MediaDisplayMeta> = {
	C_VOL_UP		: { label: 'Vol +', icon: 'volume-up' },
	C_VOL_DN		: { label: 'Vol -', icon: 'volume-down' },
	C_MUTE			: { label: 'Mute', icon: 'volume-mute' },
	C_PP			: { label: 'Play', icon: 'play' },
	C_NEXT			: { label: 'Next', icon: 'next' },
	C_PREV			: { label: 'Prev', icon: 'prev' },
	C_STOP			: { label: 'Stop', icon: 'stop' },
	C_BRI_UP		: { label: 'Bri +', icon: 'sun-up' },
	C_BRI_DN		: { label: 'Bri -', icon: 'sun-down' },
	C_AC_SEARCH		: { label: 'Search', icon: 'search' },
	C_AC_BACK		: { label: 'Back', icon: 'back' },
	C_AC_FORWARD	: { label: 'Fwd', icon: 'forward' },
	C_POWER			: { label: 'Apagar', icon: 'power' },
	C_RESET			: { label: 'Reiniciar', icon: 'reboot' },
	C_SLEEP			: { label: 'Suspender', icon: 'sleep' },
	C_AL_CALC		: { label: 'Calc.', icon: 'calculator' },
	C_AL_LOCK		: { label: 'Bloquear', icon: 'lock' },
};

interface ShortcutMeta {
	primary	: string;
	badge	: string;
	icon	: ActionIconId;
}

const KNOWN_SHORTCUTS: Record<string, ShortcutMeta> = {
	'LG+DOT'		: { primary: 'Emoji', badge: 'Win+.', icon: 'smile' },
	'LC+LS+ESC'		: { primary: 'Tareas', badge: 'C+S+Esc', icon: 'activity' },
	'LG+T'			: { primary: 'Barra', badge: 'Win+T', icon: 'layout-grid' },
	'LA+TAB'		: { primary: 'Apps', badge: 'Alt+Tab', icon: 'app-window' },
	'LS+LG+LEFT'	: { primary: 'Mon ←', badge: 'W+S+←', icon: 'monitor-left' },
	'LS+LG+RIGHT'	: { primary: 'Mon →', badge: 'W+S+→', icon: 'monitor-right' },
	'LG+DOWN'		: { primary: 'Minim.', badge: 'Win+↓', icon: 'minimize' },
	'LG+UP'			: { primary: 'Maxim.', badge: 'Win+↑', icon: 'maximize' },
	'LC+LS+TAB'		: { primary: 'Tab ←', badge: 'C+S+Tab', icon: 'tab-prev' },
	'LC+TAB'		: { primary: 'Tab →', badge: 'C+Tab', icon: 'tab-next' },
	'LS+LG+S'		: { primary: 'Captura', badge: 'W+S+S', icon: 'camera' },
	'LG+V'			: { primary: 'Portap.', badge: 'Win+V', icon: 'clipboard' },
	'LA+F4'			: { primary: 'Cerrar', badge: 'Alt+F4', icon: 'close' },
	'LG+L'			: { primary: 'Bloquear', badge: 'Win+L', icon: 'lock' },
	'LG+D'			: { primary: 'Escrit.', badge: 'Win+D', icon: 'desktop' },
	'LG+E'			: { primary: 'Archivos', badge: 'Win+E', icon: 'folder' },
	'LG+R'			: { primary: 'Ejecutar', badge: 'Win+R', icon: 'terminal' },
	'LG+I'			: { primary: 'Ajustes', badge: 'Win+I', icon: 'settings' },
	'LG+P'			: { primary: 'Pantallas', badge: 'Win+P', icon: 'displays' },
	'LC+C'			: { primary: 'Copiar', badge: 'Ctrl+C', icon: 'copy' },
	'LC+V'			: { primary: 'Pegar', badge: 'Ctrl+V', icon: 'paste' },
	'LC+Z'			: { primary: 'Deshac.', badge: 'Ctrl+Z', icon: 'undo' },
	'LC+Y'			: { primary: 'Rehac.', badge: 'Ctrl+Y', icon: 'redo' },
	'LG+X'			: { primary: 'Menú PC', badge: 'Win+X', icon: 'power-menu' },
	'LG+TAB'		: { primary: 'V. Tareas', badge: 'Win+Tab', icon: 'task-view' },
	'LC+LG+LEFT'	: { primary: 'Escr. ←', badge: 'C+W+←', icon: 'desk-left' },
	'LC+LG+RIGHT'	: { primary: 'Escr. →', badge: 'C+W+→', icon: 'desk-right' },
	'LC+W'			: { primary: 'C. Pest.', badge: 'Ctrl+W', icon: 'tab-close' },
	'LC+X'			: { primary: 'Cortar', badge: 'Ctrl+X', icon: 'cut' },
	'LC+A'			: { primary: 'Selec. T.', badge: 'Ctrl+A', icon: 'select-all' },
	'LC+S'			: { primary: 'Guardar', badge: 'Ctrl+S', icon: 'save' },
	'LC+F'			: { primary: 'Buscar', badge: 'Ctrl+F', icon: 'search' },
};

function buildShortcutSignature( modifiers: ModifierCode[], code: string ): string {
	const order: ModifierCode[] = [ 'LC', 'LS', 'LA', 'LG', 'RA' ];
	const sorted: ModifierCode[] = order.filter( ( m: ModifierCode ): boolean => modifiers.includes( m ) );
	return `${ sorted.join( '+' ) }+${ normalizeKeycode( code ) }`;
}

export function normalizeKeycode( rawCode: string ): string {
	const upper: string = rawCode.trim().toUpperCase();
	return KEYCODE_ALIASES[ upper ] ?? upper;
}

export function getKeycodeLabel( code: string, locale: KeymapLocale ): string {
	const normalized: string = normalizeKeycode( code );
	const def: KeycodeDef | undefined = KEYCODE_MAP.get( normalized );

	if ( !def ) {
		return code;
	}

	if ( locale === 'ES' && def.labelES ) {
		return def.labelES;
	}

	if ( locale === 'LATAM' && def.labelLATAM ) {
		return def.labelLATAM;
	}

	return def.shortLabel ?? def.labelUS;
}

export function wrapWithModifiers( code: string, modifiers: ModifierCode[] ): string {
	let result: string = code;

	for ( let i: number = modifiers.length - 1; i >= 0; i-- ) {
		result = `${ modifiers[ i ] }(${ result })`;
	}

	return result;
}

export function unwrapModifiers( rawCode: string ): { code: string; modifiers: ModifierCode[] } {
	const modifiers: ModifierCode[] = [];
	let current: string = rawCode.trim();
	const modSet: Set<string> = new Set([ 'LC', 'LS', 'LA', 'LG', 'RA' ]);

	while ( true ) {
		const match: RegExpMatchArray | null = current.match( /^([A-Z]{2})\((.+)\)$/ );

		if ( !match ) {
			break;
		}

		const prefix: string = match[ 1 ];
		const inner: string = match[ 2 ].trim();

		if ( !modSet.has( prefix ) ) {
			break;
		}

		modifiers.push( prefix as ModifierCode );
		current = inner;
	}

	return {
		code		: current,
		modifiers	: modifiers,
	};
}

function getLayerShortName( layers: Layer[], layerIndex: number ): string {
	const layer: Layer | undefined = layers[ layerIndex ];

	if ( !layer ) {
		return `L${ layerIndex }`;
	}

	const clean: string = layer.name.replace( /^\d+\s*:\s*/, '' ).trim();
	return clean.length > 8 ? clean.slice( 0, 7 ) + '…' : clean || `L${ layerIndex }`;
}

export function formatBindingDisplay(
	binding: KeyBinding,
	locale: KeymapLocale,
	layers: Layer[],
): BindingDisplay {
	switch ( binding.type ) {
		case 'trans':
			return { primary: '▽', icon: 'trans', category: 'trans' };

		case 'none':
			return { primary: '✕', icon: 'none', category: 'none' };

		case 'kp': {
			const normCode: string = normalizeKeycode( binding.code );

			if ( binding.modifiers.length > 0 ) {
				const sig: string = buildShortcutSignature( binding.modifiers, normCode );
				const shortcut: ShortcutMeta | undefined = KNOWN_SHORTCUTS[ sig ];

				if ( shortcut ) {
					return {
						primary		: shortcut.primary,
						badge		: shortcut.badge,
						icon		: shortcut.icon,
						category	: 'shortcut',
					};
				}

				return {
					primary		: getKeycodeLabel( binding.code, locale ),
					badge		: binding.modifiers.join( '+' ),
					category	: 'mod',
				};
			}

			const mediaMeta: MediaDisplayMeta | undefined = MEDIA_DISPLAY_MAP[ normCode ];

			if ( mediaMeta ) {
				return {
					primary		: mediaMeta.label,
					icon		: mediaMeta.icon,
					category	: 'media',
				};
			}

			const label: string = getKeycodeLabel( binding.code, locale );
			const isMod: boolean = [
				'LSHFT', 'RSHFT', 'LCTRL', 'RCTRL', 'LALT', 'RALT', 'LGUI', 'RGUI',
			].includes( normCode );
			const isMedia: boolean = normCode.startsWith( 'C_' );

			return {
				primary		: label,
				category	: isMedia ? 'media' : isMod ? 'mod' : 'normal',
			};
		}

		case 'mt': {
			const tapUnwrapped = unwrapModifiers( binding.tap );
			const tapLabel: string = getKeycodeLabel( tapUnwrapped.code, locale );
			const holdLabel: string = getKeycodeLabel( binding.hold, locale );
			return {
				primary		: tapLabel,
				badge		: holdLabel,
				category	: 'mod',
			};
		}

		case 'lt': {
			const tapUnwrapped = unwrapModifiers( binding.tap );
			const tapLabel: string = getKeycodeLabel( tapUnwrapped.code, locale );
			return {
				primary		: tapLabel,
				badge		: `L${ binding.layerIndex }`,
				secondary	: getLayerShortName( layers, binding.layerIndex ),
				icon		: 'layer-mo',
				category	: 'layer',
			};
		}

		case 'mo':
			return {
				primary		: `MO ${ binding.layerIndex }`,
				secondary	: getLayerShortName( layers, binding.layerIndex ),
				icon		: 'layer-mo',
				category	: 'layer',
			};

		case 'to':
			return {
				primary		: `TO ${ binding.layerIndex }`,
				secondary	: getLayerShortName( layers, binding.layerIndex ),
				icon		: 'layer-to',
				category	: 'layer',
			};

		case 'tog':
			return {
				primary		: `TOG ${ binding.layerIndex }`,
				secondary	: getLayerShortName( layers, binding.layerIndex ),
				icon		: 'layer-tog',
				category	: 'layer',
			};

		case 'sl':
			return {
				primary		: `SL ${ binding.layerIndex }`,
				secondary	: getLayerShortName( layers, binding.layerIndex ),
				icon		: 'layer-sl',
				category	: 'layer',
			};

		case 'mkp':
			return {
				primary		: MOUSE_LABELS[ binding.button ],
				badge		: binding.button,
				icon		: MOUSE_ICONS[ binding.button ],
				category	: 'mouse',
			};

		case 'msc':
			return {
				primary		: SCROLL_LABELS[ binding.direction ],
				icon		: SCROLL_ICONS[ binding.direction ],
				category	: 'mouse',
			};

		case 'mmv':
			return {
				primary		: MOVE_LABELS[ binding.direction ],
				icon		: MOVE_ICONS[ binding.direction ],
				category	: 'mouse',
			};

		case 'bt': {
			const isClear: boolean = binding.command.includes( 'CLR' );
			return {
				primary		: binding.index !== undefined ? `BT ${ binding.index }` : binding.command.replace( 'BT_', 'BT ' ),
				badge		: 'BT',
				icon		: isClear ? 'bt-off' : 'bt',
				category	: isClear ? 'system' : 'bt',
			};
		}

		case 'system':
			return {
				primary		: binding.action === 'bootloader' ? 'BOOT' : 'RESET',
				badge		: 'SYS',
				icon		: binding.action === 'bootloader' ? 'bootloader' : 'reset',
				category	: 'system',
			};

		case 'raw': {
			const clean: string = binding.raw.trim();
			const parts: string[] = clean.split( /\s+/ );
			const head: string = parts[ 0 ]?.replace( /^&/, '' ) ?? 'RAW';

			if ( parts.length >= 3 ) {
				return {
					primary		: getKeycodeLabel( parts[ 2 ], locale ),
					badge		: head,
					secondary	: parts[ 1 ],
					icon		: 'custom',
					category	: 'custom',
				};
			}

			return {
				primary		: head,
				secondary	: parts.slice( 1 ).join( ' ' ) || undefined,
				badge		: 'RAW',
				icon		: 'custom',
				category	: 'custom',
			};
		}
	}
}

const BROWSER_CODE_TO_ZMK: Record<string, string> = {
	Escape				: 'ESC',
	Tab					: 'TAB',
	Enter				: 'RET',
	Space				: 'SPACE',
	Backspace			: 'BSPC',
	Delete				: 'DEL',
	Insert				: 'INS',
	Home				: 'HOME',
	End					: 'END',
	PageUp				: 'PG_UP',
	PageDown			: 'PG_DN',
	ArrowLeft			: 'LEFT',
	ArrowRight			: 'RIGHT',
	ArrowUp				: 'UP',
	ArrowDown			: 'DOWN',
	CapsLock			: 'CAPS',
	PrintScreen			: 'PSCRN',
	ShiftLeft			: 'LSHFT',
	ShiftRight			: 'RSHFT',
	ControlLeft			: 'LCTRL',
	ControlRight		: 'RCTRL',
	AltLeft				: 'LALT',
	AltRight			: 'RALT',
	MetaLeft			: 'LGUI',
	MetaRight			: 'RGUI',
	Semicolon			: 'SEMI',
	Quote				: 'SQT',
	Backquote			: 'GRAVE',
	Minus				: 'MINUS',
	Equal				: 'EQUAL',
	BracketLeft			: 'LBKT',
	BracketRight		: 'RBKT',
	Backslash			: 'BSLH',
	Comma				: 'COMMA',
	Period				: 'DOT',
	Slash				: 'FSLH',
	IntlBackslash		: 'NUBS',
	NumLock				: 'KP_NUM',
	NumpadDivide		: 'KP_DIVIDE',
	NumpadMultiply		: 'KP_MULTIPLY',
	NumpadSubtract		: 'KP_MINUS',
	NumpadAdd			: 'KP_PLUS',
	NumpadEnter			: 'KP_ENTER',
	NumpadDecimal		: 'KP_DOT',
	Numpad0				: 'KP_N0',
	Numpad1				: 'KP_N1',
	Numpad2				: 'KP_N2',
	Numpad3				: 'KP_N3',
	Numpad4				: 'KP_N4',
	Numpad5				: 'KP_N5',
	Numpad6				: 'KP_N6',
	Numpad7				: 'KP_N7',
	Numpad8				: 'KP_N8',
	Numpad9				: 'KP_N9',
	AudioVolumeUp		: 'C_VOL_UP',
	AudioVolumeDown		: 'C_VOL_DN',
	AudioVolumeMute		: 'C_MUTE',
	MediaPlayPause		: 'C_PP',
	MediaTrackNext		: 'C_NEXT',
	MediaTrackPrevious	: 'C_PREV',
	MediaStop			: 'C_STOP',
};

const SHIFTED_TO_BASE: Record<string, string> = {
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

export function browserCodeToZmkKeycode( browserCode: string ): string | null {
	if ( browserCode.startsWith( 'Key' ) && browserCode.length === 4 ) {
		return browserCode[ 3 ].toUpperCase();
	}

	if ( browserCode.startsWith( 'Digit' ) && browserCode.length === 6 ) {
		return `N${ browserCode[ 5 ] }`;
	}

	if ( /^F([1-9]|1\d|2[0-4])$/.test( browserCode ) ) {
		return browserCode;
	}

	return BROWSER_CODE_TO_ZMK[ browserCode ] ?? null;
}

export function doesBindingMatchPressedCodes( binding: KeyBinding, pressedCodes: Set<string> ): boolean {
	if ( pressedCodes.size === 0 ) {
		return false;
	}

	if ( binding.type === 'kp' ) {
		const norm: string = normalizeKeycode( binding.code );
		const base: string = SHIFTED_TO_BASE[ norm ] ?? norm;
		return pressedCodes.has( norm ) || pressedCodes.has( base );
	}

	if ( binding.type === 'mt' ) {
		const tapUnwrapped = unwrapModifiers( binding.tap );
		const tapNorm: string = normalizeKeycode( tapUnwrapped.code );
		const holdNorm: string = normalizeKeycode( binding.hold );
		return pressedCodes.has( tapNorm ) || pressedCodes.has( holdNorm );
	}

	if ( binding.type === 'lt' ) {
		const tapUnwrapped = unwrapModifiers( binding.tap );
		const tapNorm: string = normalizeKeycode( tapUnwrapped.code );
		return pressedCodes.has( tapNorm );
	}

	return false;
}
