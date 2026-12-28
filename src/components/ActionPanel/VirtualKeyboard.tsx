import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import { getKeycodeLabel } from '../../core/zmk/keycodes';

interface VirtualKeyItem {
	code	: string;
	label?	: string;
	flex?	: string;
}

const ROW_NUMBERS: VirtualKeyItem[] = [
	{ code: 'GRAVE' },
	{ code: 'N1' },
	{ code: 'N2' },
	{ code: 'N3' },
	{ code: 'N4' },
	{ code: 'N5' },
	{ code: 'N6' },
	{ code: 'N7' },
	{ code: 'N8' },
	{ code: 'N9' },
	{ code: 'N0' },
	{ code: 'MINUS' },
	{ code: 'EQUAL' },
	{ code: 'BSPC', label: '⌫ Bksp', flex: 'min-w-[70px]' },
];

const ROW_TOP: VirtualKeyItem[] = [
	{ code: 'TAB', label: 'Tab', flex: 'min-w-[56px]' },
	{ code: 'Q' },
	{ code: 'W' },
	{ code: 'E' },
	{ code: 'R' },
	{ code: 'T' },
	{ code: 'Y' },
	{ code: 'U' },
	{ code: 'I' },
	{ code: 'O' },
	{ code: 'P' },
	{ code: 'LBKT' },
	{ code: 'RBKT' },
	{ code: 'BSLH', flex: 'min-w-[56px]' },
];

const ROW_HOME: VirtualKeyItem[] = [
	{ code: 'CAPS', label: 'Caps', flex: 'min-w-[66px]' },
	{ code: 'A' },
	{ code: 'S' },
	{ code: 'D' },
	{ code: 'F' },
	{ code: 'G' },
	{ code: 'H' },
	{ code: 'J' },
	{ code: 'K' },
	{ code: 'L' },
	{ code: 'SEMI' },
	{ code: 'SQT' },
	{ code: 'RET', label: '↵ Enter', flex: 'min-w-[82px]' },
];

const ROW_BOTTOM: VirtualKeyItem[] = [
	{ code: 'LSHFT', label: 'LShift', flex: 'min-w-[78px]' },
	{ code: 'NUBS' },
	{ code: 'Z' },
	{ code: 'X' },
	{ code: 'C' },
	{ code: 'V' },
	{ code: 'B' },
	{ code: 'N' },
	{ code: 'M' },
	{ code: 'COMMA' },
	{ code: 'DOT' },
	{ code: 'FSLH' },
	{ code: 'RSHFT', label: 'RShift', flex: 'min-w-[74px]' },
];

const ROW_MODS: VirtualKeyItem[] = [
	{ code: 'ESC', label: 'Esc', flex: 'min-w-[52px]' },
	{ code: 'LCTRL', label: 'LCtrl', flex: 'min-w-[58px]' },
	{ code: 'LGUI', label: 'LGui', flex: 'min-w-[54px]' },
	{ code: 'LALT', label: 'LAlt', flex: 'min-w-[54px]' },
	{ code: 'SPACE', label: 'Espacio', flex: 'flex-1 min-w-[140px]' },
	{ code: 'RALT', label: 'AltGr', flex: 'min-w-[54px]' },
	{ code: 'RGUI', label: 'RGui', flex: 'min-w-[54px]' },
	{ code: 'RCTRL', label: 'RCtrl', flex: 'min-w-[58px]' },
	{ code: 'DEL', label: 'Del', flex: 'min-w-[48px]' },
];

const NAV_CLUSTER: VirtualKeyItem[] = [
	{ code: 'INS', label: 'Ins' },
	{ code: 'HOME', label: 'Home' },
	{ code: 'PG_UP', label: 'PgUp' },
	{ code: 'DEL', label: 'Del' },
	{ code: 'END', label: 'End' },
	{ code: 'PG_DN', label: 'PgDn' },
];

const FN_KEYS_PRIMARY: string[] = Array.from( { length: 12 }, ( _, idx ): string => `F${ idx + 1 }` );
const FN_KEYS_EXTENDED: string[] = Array.from( { length: 12 }, ( _, idx ): string => `F${ idx + 13 }` );

const NUMPAD_KEYS: VirtualKeyItem[] = [
	{ code: 'KP_NUM', label: 'Num' },
	{ code: 'KP_DIVIDE', label: '/' },
	{ code: 'KP_MULTIPLY', label: '*' },
	{ code: 'KP_MINUS', label: '-' },
	{ code: 'KP_N7', label: '7' },
	{ code: 'KP_N8', label: '8' },
	{ code: 'KP_N9', label: '9' },
	{ code: 'KP_PLUS', label: '+' },
	{ code: 'KP_N4', label: '4' },
	{ code: 'KP_N5', label: '5' },
	{ code: 'KP_N6', label: '6' },
	{ code: 'KP_ENTER', label: '↵' },
	{ code: 'KP_N1', label: '1' },
	{ code: 'KP_N2', label: '2' },
	{ code: 'KP_N3', label: '3' },
	{ code: 'KP_N0', label: '0' },
	{ code: 'KP_DOT', label: '.' },
];

export default function VirtualKeyboard(): JSX.Element {
	const locale = (): 'ES' | 'LATAM' | 'US' => keymapStore.project().keymapLocale;

	const startVirtualDrag = ( e: DragEvent, code: string ): void => {
		dragStore.startBindingDrag( e, keymapStore.buildVirtualKeyBinding( code ) );
	};

	const renderRow = ( items: VirtualKeyItem[] ): JSX.Element => (
		<div class="flex items-center gap-1.5">
			<For each={ items }>
				{ ( item: VirtualKeyItem ): JSX.Element => (
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, item.code ) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( item.code ) }
						title={ `Asignar o arrastrar ${ item.code }` }
						class={ `vkey-3d h-9 px-2 rounded-lg text-zinc-200 text-xs font-medium cursor-grab active:cursor-grabbing flex items-center justify-center ${
							item.flex ?? 'min-w-[40px]'
						}` }
					>
						{ item.label ?? getKeycodeLabel( item.code, locale() ) }
					</button>
				) }
			</For>
		</div>
	);

	return (
		<div class="flex flex-col gap-2.5 min-w-[780px]">
			{/* Fila de Funciones (F1-F24) en la parte superior */}
			<div class="flex flex-wrap items-center gap-1.5">
				<For each={ FN_KEYS_PRIMARY }>
					{ ( code: string ): JSX.Element => (
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, code ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( code ) }
							title={ `Asignar o arrastrar ${ code }` }
							class="vkey-3d h-7 min-w-[38px] px-2 rounded-md text-zinc-200 text-[11px] font-mono cursor-grab active:cursor-grabbing"
						>
							{ code }
						</button>
					) }
				</For>
				<div class="w-px h-5 bg-white/[0.1] mx-1" />
				<For each={ FN_KEYS_EXTENDED }>
					{ ( code: string ): JSX.Element => (
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, code ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( code ) }
							title={ `Asignar o arrastrar ${ code }` }
							class="vkey-3d h-7 min-w-[38px] px-2 rounded-md text-zinc-400 text-[11px] font-mono cursor-grab active:cursor-grabbing"
						>
							{ code }
						</button>
					) }
				</For>
			</div>

			<div class="flex items-start gap-5">
				{/* Bloque QWERTY */}
				<div class="flex flex-col gap-1.5">
					{ renderRow( ROW_NUMBERS ) }
					{ renderRow( ROW_TOP ) }
					{ renderRow( ROW_HOME ) }
					{ renderRow( ROW_BOTTOM ) }
					{ renderRow( ROW_MODS ) }
				</div>

				{/* Navegación */}
				<div class="flex flex-col gap-1.5 shrink-0">
					<span class="text-[10px] uppercase tracking-widest text-zinc-500 font-mono">Navegación</span>
					<div class="grid grid-cols-3 gap-1.5">
						<For each={ NAV_CLUSTER }>
							{ ( item: VirtualKeyItem ): JSX.Element => (
								<button
									type="button"
									draggable={ true }
									onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, item.code ) }
									onDragEnd={ (): void => dragStore.endDrag() }
									onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( item.code ) }
									class="vkey-3d h-8 px-2 rounded-lg text-zinc-200 text-[11px] font-medium cursor-grab active:cursor-grabbing"
								>
									{ item.label }
								</button>
							) }
						</For>
					</div>
					<div class="grid grid-cols-3 gap-1.5 mt-1.5">
						<div />
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, 'UP' ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( 'UP' ) }
							class="vkey-3d h-8 rounded-lg text-zinc-200 text-xs cursor-grab active:cursor-grabbing"
						>
							↑
						</button>
						<div />
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, 'LEFT' ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( 'LEFT' ) }
							class="vkey-3d h-8 rounded-lg text-zinc-200 text-xs cursor-grab active:cursor-grabbing"
						>
							←
						</button>
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, 'DOWN' ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( 'DOWN' ) }
							class="vkey-3d h-8 rounded-lg text-zinc-200 text-xs cursor-grab active:cursor-grabbing"
						>
							↓
						</button>
						<button
							type="button"
							draggable={ true }
							onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, 'RIGHT' ) }
							onDragEnd={ (): void => dragStore.endDrag() }
							onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( 'RIGHT' ) }
							class="vkey-3d h-8 rounded-lg text-zinc-200 text-xs cursor-grab active:cursor-grabbing"
						>
							→
						</button>
					</div>
				</div>

				{/* Numpad */}
				<div class="flex flex-col gap-1.5 shrink-0">
					<span class="text-[10px] uppercase tracking-widest text-zinc-500 font-mono">Numpad</span>
					<div class="grid grid-cols-4 gap-1.5">
						<For each={ NUMPAD_KEYS }>
							{ ( item: VirtualKeyItem ): JSX.Element => (
								<button
									type="button"
									draggable={ true }
									onDragStart={ ( e: DragEvent ): void => startVirtualDrag( e, item.code ) }
									onDragEnd={ (): void => dragStore.endDrag() }
									onClick={ (): void => keymapStore.assignKeycodeFromVirtualKeyboard( item.code ) }
									class="vkey-3d h-8 min-w-[38px] px-1.5 rounded-lg text-zinc-200 text-[11px] font-medium cursor-grab active:cursor-grabbing"
								>
									{ item.label }
								</button>
							) }
						</For>
					</div>
				</div>
			</div>
		</div>
	);
}
