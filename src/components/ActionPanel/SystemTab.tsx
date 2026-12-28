import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import ActionIcon from '../ActionIcon';
import type { ActionIconId, KeyBinding } from '../../core/zmk/types';

interface SystemActionItem {
	label	: string;
	hint	: string;
	icon	: ActionIconId;
	binding	: KeyBinding;
	tone	: string;
	iconBg	: string;
}

interface SystemGroupDef {
	title		: string;
	icon		: ActionIconId;
	titleClass	: string;
	items		: SystemActionItem[];
}

const TEAL_TONE: string = 'border-teal-400/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-100';
const TEAL_ICON: string = 'bg-teal-500/20 text-teal-300';
const SKY_TONE: string = 'border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-100';
const SKY_ICON: string = 'bg-sky-500/20 text-sky-300';
const INDIGO_TONE: string = 'border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-100';
const INDIGO_ICON: string = 'bg-indigo-500/20 text-indigo-300';
const ROSE_TONE: string = 'border-rose-400/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-100';
const ROSE_ICON: string = 'bg-rose-500/20 text-rose-300';
const AMBER_TONE: string = 'border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100';
const AMBER_ICON: string = 'bg-amber-500/20 text-amber-300';

const SYSTEM_GROUPS: SystemGroupDef[] = [
	{
		title		: 'Energía y Firmware',
		icon		: 'power',
		titleClass	: 'text-rose-300',
		items		: [
			{
				label	: 'Suspender / Hib.',
				hint	: 'C_SLEEP',
				icon	: 'sleep',
				binding	: { type: 'kp', code: 'C_SLEEP', modifiers: [] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Apagar PC',
				hint	: 'C_POWER',
				icon	: 'power',
				binding	: { type: 'kp', code: 'C_POWER', modifiers: [] },
				tone	: ROSE_TONE,
				iconBg	: ROSE_ICON,
			},
			{
				label	: 'Reiniciar PC',
				hint	: 'C_RESET',
				icon	: 'reboot',
				binding	: { type: 'kp', code: 'C_RESET', modifiers: [] },
				tone	: AMBER_TONE,
				iconBg	: AMBER_ICON,
			},
			{
				label	: 'Menú Apagado',
				hint	: 'Win+X',
				icon	: 'power-menu',
				binding	: { type: 'kp', code: 'X', modifiers: [ 'LG' ] },
				tone	: AMBER_TONE,
				iconBg	: AMBER_ICON,
			},
			{
				label	: 'Bloquear PC',
				hint	: 'Win+L',
				icon	: 'lock',
				binding	: { type: 'kp', code: 'L', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Bootloader',
				hint	: '&bootloader',
				icon	: 'bootloader',
				binding	: { type: 'system', action: 'bootloader' },
				tone	: ROSE_TONE,
				iconBg	: ROSE_ICON,
			},
			{
				label	: 'Reiniciar Teclado',
				hint	: '&sys_reset',
				icon	: 'reset',
				binding	: { type: 'system', action: 'sys_reset' },
				tone	: AMBER_TONE,
				iconBg	: AMBER_ICON,
			},
		],
	},
	{
		title		: 'Sistema y Accesos SO',
		icon		: 'desktop',
		titleClass	: 'text-teal-300',
		items		: [
			{
				label	: 'Emoji',
				hint	: 'Win+.',
				icon	: 'smile',
				binding	: { type: 'kp', code: 'DOT', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Escritorio',
				hint	: 'Win+D',
				icon	: 'desktop',
				binding	: { type: 'kp', code: 'D', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Pantallas',
				hint	: 'Win+P',
				icon	: 'displays',
				binding	: { type: 'kp', code: 'P', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Archivos',
				hint	: 'Win+E',
				icon	: 'folder',
				binding	: { type: 'kp', code: 'E', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Ajustes',
				hint	: 'Win+I',
				icon	: 'settings',
				binding	: { type: 'kp', code: 'I', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Ejecutar',
				hint	: 'Win+R',
				icon	: 'terminal',
				binding	: { type: 'kp', code: 'R', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Captura',
				hint	: 'W+S+S',
				icon	: 'camera',
				binding	: { type: 'kp', code: 'S', modifiers: [ 'LG', 'LS' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Portapapeles',
				hint	: 'Win+V',
				icon	: 'clipboard',
				binding	: { type: 'kp', code: 'V', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Admin. Tareas',
				hint	: 'C+S+Esc',
				icon	: 'activity',
				binding	: { type: 'kp', code: 'ESC', modifiers: [ 'LC', 'LS' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Barra Tareas',
				hint	: 'Win+T',
				icon	: 'layout-grid',
				binding	: { type: 'kp', code: 'T', modifiers: [ 'LG' ] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Buscar SO',
				hint	: 'C_AC_SEARCH',
				icon	: 'search',
				binding	: { type: 'kp', code: 'C_AC_SEARCH', modifiers: [] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
			{
				label	: 'Calculadora',
				hint	: 'C_AL_CALC',
				icon	: 'calculator',
				binding	: { type: 'kp', code: 'C_AL_CALC', modifiers: [] },
				tone	: TEAL_TONE,
				iconBg	: TEAL_ICON,
			},
		],
	},
	{
		title		: 'Ventanas y Pestañas',
		icon		: 'app-window',
		titleClass	: 'text-sky-300',
		items		: [
			{
				label	: 'Monitor ←',
				hint	: 'W+S+←',
				icon	: 'monitor-left',
				binding	: { type: 'kp', code: 'LEFT', modifiers: [ 'LG', 'LS' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Monitor →',
				hint	: 'W+S+→',
				icon	: 'monitor-right',
				binding	: { type: 'kp', code: 'RIGHT', modifiers: [ 'LG', 'LS' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Maximizar',
				hint	: 'Win+↑',
				icon	: 'maximize',
				binding	: { type: 'kp', code: 'UP', modifiers: [ 'LG' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Minimizar',
				hint	: 'Win+↓',
				icon	: 'minimize',
				binding	: { type: 'kp', code: 'DOWN', modifiers: [ 'LG' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Cambiar App',
				hint	: 'Alt+Tab',
				icon	: 'app-window',
				binding	: { type: 'kp', code: 'TAB', modifiers: [ 'LA' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Vista Tareas',
				hint	: 'Win+Tab',
				icon	: 'task-view',
				binding	: { type: 'kp', code: 'TAB', modifiers: [ 'LG' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Escr. Virt. ←',
				hint	: 'C+W+←',
				icon	: 'desk-left',
				binding	: { type: 'kp', code: 'LEFT', modifiers: [ 'LC', 'LG' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Escr. Virt. →',
				hint	: 'C+W+→',
				icon	: 'desk-right',
				binding	: { type: 'kp', code: 'RIGHT', modifiers: [ 'LC', 'LG' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Pestaña ←',
				hint	: 'C+S+Tab',
				icon	: 'tab-prev',
				binding	: { type: 'kp', code: 'TAB', modifiers: [ 'LC', 'LS' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Pestaña →',
				hint	: 'C+Tab',
				icon	: 'tab-next',
				binding	: { type: 'kp', code: 'TAB', modifiers: [ 'LC' ] },
				tone	: SKY_TONE,
				iconBg	: SKY_ICON,
			},
			{
				label	: 'Cerrar Pest.',
				hint	: 'Ctrl+W',
				icon	: 'tab-close',
				binding	: { type: 'kp', code: 'W', modifiers: [ 'LC' ] },
				tone	: ROSE_TONE,
				iconBg	: ROSE_ICON,
			},
			{
				label	: 'Cerrar Vent.',
				hint	: 'Alt+F4',
				icon	: 'close',
				binding	: { type: 'kp', code: 'F4', modifiers: [ 'LA' ] },
				tone	: ROSE_TONE,
				iconBg	: ROSE_ICON,
			},
		],
	},
	{
		title		: 'Edición Rápida',
		icon		: 'copy',
		titleClass	: 'text-indigo-300',
		items		: [
			{
				label	: 'Copiar',
				hint	: 'Ctrl+C',
				icon	: 'copy',
				binding	: { type: 'kp', code: 'C', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Cortar',
				hint	: 'Ctrl+X',
				icon	: 'cut',
				binding	: { type: 'kp', code: 'X', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Pegar',
				hint	: 'Ctrl+V',
				icon	: 'paste',
				binding	: { type: 'kp', code: 'V', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Deshacer',
				hint	: 'Ctrl+Z',
				icon	: 'undo',
				binding	: { type: 'kp', code: 'Z', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Rehacer',
				hint	: 'Ctrl+Y',
				icon	: 'redo',
				binding	: { type: 'kp', code: 'Y', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Selec. Todo',
				hint	: 'Ctrl+A',
				icon	: 'select-all',
				binding	: { type: 'kp', code: 'A', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Guardar',
				hint	: 'Ctrl+S',
				icon	: 'save',
				binding	: { type: 'kp', code: 'S', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
			{
				label	: 'Buscar App',
				hint	: 'Ctrl+F',
				icon	: 'search',
				binding	: { type: 'kp', code: 'F', modifiers: [ 'LC' ] },
				tone	: INDIGO_TONE,
				iconBg	: INDIGO_ICON,
			},
		],
	},
];

export default function SystemTab(): JSX.Element {
	return (
		<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
			<For each={ SYSTEM_GROUPS }>
				{ ( group: SystemGroupDef ): JSX.Element => (
					<div class="flex flex-col gap-2">
						<h3 class={ `text-xs font-semibold flex items-center gap-1.5 ${ group.titleClass }` }>
							<ActionIcon id={ group.icon } class="w-3.5 h-3.5" />
							<span>{ group.title }</span>
						</h3>
						<div class="grid grid-cols-2 gap-1.5">
							<For each={ group.items }>
								{ ( item: SystemActionItem ): JSX.Element => (
									<button
										type="button"
										draggable={ true }
										onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, item.binding ) }
										onDragEnd={ (): void => dragStore.endDrag() }
										onClick={ (): void => keymapStore.assignBinding( item.binding ) }
										title={ `${ item.label } (${ item.hint })` }
										class={ `px-2 py-1.5 rounded-xl border text-[11px] font-medium transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left min-w-0 ${ item.tone }` }
									>
										<span class={ `p-1 rounded-lg shrink-0 ${ item.iconBg }` }>
											<ActionIcon id={ item.icon } class="w-3.5 h-3.5" />
										</span>
										<div class="min-w-0">
											<div class="truncate leading-tight">{ item.label }</div>
											<code class="text-[9px] font-mono opacity-70 block truncate">{ item.hint }</code>
										</div>
									</button>
								) }
							</For>
						</div>
					</div>
				) }
			</For>
		</div>
	);
}
