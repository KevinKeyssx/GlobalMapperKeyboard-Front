import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import ActionIcon from '../ActionIcon';
import type { ActionIconId } from '../../core/zmk/types';

interface MediaItemDef {
	code	: string;
	label	: string;
	icon	: ActionIconId;
	tone	: string;
	iconBg	: string;
}

const MEDIA_KEYS: MediaItemDef[] = [
	{
		code	: 'C_VOL_UP',
		label	: 'Volumen +',
		icon	: 'volume-up',
		tone	: 'border-pink-400/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-100',
		iconBg	: 'bg-pink-500/20 text-pink-300',
	},
	{
		code	: 'C_VOL_DN',
		label	: 'Volumen -',
		icon	: 'volume-down',
		tone	: 'border-pink-400/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-100',
		iconBg	: 'bg-pink-500/20 text-pink-300',
	},
	{
		code	: 'C_MUTE',
		label	: 'Silenciar',
		icon	: 'volume-mute',
		tone	: 'border-fuchsia-400/30 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-100',
		iconBg	: 'bg-fuchsia-500/20 text-fuchsia-300',
	},
	{
		code	: 'C_PP',
		label	: 'Play / Pause',
		icon	: 'play',
		tone	: 'border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-100',
		iconBg	: 'bg-emerald-500/20 text-emerald-300',
	},
	{
		code	: 'C_NEXT',
		label	: 'Siguiente',
		icon	: 'next',
		tone	: 'border-pink-400/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-100',
		iconBg	: 'bg-pink-500/20 text-pink-300',
	},
	{
		code	: 'C_PREV',
		label	: 'Anterior',
		icon	: 'prev',
		tone	: 'border-pink-400/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-100',
		iconBg	: 'bg-pink-500/20 text-pink-300',
	},
	{
		code	: 'C_STOP',
		label	: 'Detener',
		icon	: 'stop',
		tone	: 'border-rose-400/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-100',
		iconBg	: 'bg-rose-500/20 text-rose-300',
	},
	{
		code	: 'C_BRI_UP',
		label	: 'Brillo +',
		icon	: 'sun-up',
		tone	: 'border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100',
		iconBg	: 'bg-amber-500/20 text-amber-300',
	},
	{
		code	: 'C_BRI_DN',
		label	: 'Brillo -',
		icon	: 'sun-down',
		tone	: 'border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100',
		iconBg	: 'bg-amber-500/20 text-amber-300',
	},
	{
		code	: 'C_AC_BACK',
		label	: 'Nav. Atrás',
		icon	: 'back',
		tone	: 'border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-100',
		iconBg	: 'bg-sky-500/20 text-sky-300',
	},
	{
		code	: 'C_AC_FORWARD',
		label	: 'Nav. Adelante',
		icon	: 'forward',
		tone	: 'border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-100',
		iconBg	: 'bg-sky-500/20 text-sky-300',
	},
];

const BT_PROFILES: number[] = [ 0, 1, 2, 3, 4 ];

export default function MediaSystemTab(): JSX.Element {
	return (
		<div class="grid grid-cols-1 md:grid-cols-2 gap-5">
			{/* Media, Brillo y Navegador */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-pink-300 flex items-center gap-1.5">
					<ActionIcon id="volume-up" class="w-3.5 h-3.5" />
					<span>Media, Brillo y Navegador</span>
				</h3>
				<div class="grid grid-cols-2 lg:grid-cols-3 gap-1.5">
					<For each={ MEDIA_KEYS }>
						{ ( item: MediaItemDef ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'kp', code: item.code, modifiers: [] }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'kp', code: item.code, modifiers: [] }) }
								class={ `px-2.5 py-2 rounded-xl border text-xs font-medium transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left ${ item.tone }` }
							>
								<span class={ `p-1.5 rounded-lg shrink-0 ${ item.iconBg }` }>
									<ActionIcon id={ item.icon } class="w-3.5 h-3.5" />
								</span>
								<div class="min-w-0">
									<div class="truncate">{ item.label }</div>
									<code class="text-[9.5px] font-mono opacity-70 block truncate">{ item.code }</code>
								</div>
							</button>
						) }
					</For>
				</div>
			</div>

			{/* Bluetooth */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
					<ActionIcon id="bt" class="w-3.5 h-3.5" />
					<span>Bluetooth (&bt)</span>
				</h3>
				<div class="grid grid-cols-2 lg:grid-cols-3 gap-1.5">
					<For each={ BT_PROFILES }>
						{ ( idx: number ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'bt', command: 'BT_SEL', index: idx }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'bt', command: 'BT_SEL', index: idx }) }
								class="px-2.5 py-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-100 text-xs font-medium transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left"
							>
								<span class="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 shrink-0">
									<ActionIcon id="bt" class="w-3.5 h-3.5" />
								</span>
								<div class="min-w-0">
									<div>Perfil BT { idx }</div>
									<code class="text-[9.5px] font-mono text-cyan-300/75">BT_SEL { idx }</code>
								</div>
							</button>
						) }
					</For>
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'bt', command: 'BT_NXT' }) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignBinding({ type: 'bt', command: 'BT_NXT' }) }
						class="px-2.5 py-2 rounded-xl border border-cyan-400/25 bg-cyan-500/5 hover:bg-cyan-500/15 text-cyan-200 text-xs transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left"
					>
						<span class="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 shrink-0">
							<ActionIcon id="tab-next" class="w-3.5 h-3.5" />
						</span>
						<div>
							<div>Siguiente</div>
							<code class="text-[9.5px] font-mono text-cyan-300/70">BT_NXT</code>
						</div>
					</button>
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'bt', command: 'BT_PRV' }) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignBinding({ type: 'bt', command: 'BT_PRV' }) }
						class="px-2.5 py-2 rounded-xl border border-cyan-400/25 bg-cyan-500/5 hover:bg-cyan-500/15 text-cyan-200 text-xs transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left"
					>
						<span class="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 shrink-0">
							<ActionIcon id="tab-prev" class="w-3.5 h-3.5" />
						</span>
						<div>
							<div>Anterior</div>
							<code class="text-[9.5px] font-mono text-cyan-300/70">BT_PRV</code>
						</div>
					</button>
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'bt', command: 'BT_CLR' }) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignBinding({ type: 'bt', command: 'BT_CLR' }) }
						class="col-span-2 lg:col-span-3 px-3 py-2 rounded-xl border border-rose-400/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-100 text-xs font-medium transition cursor-grab active:cursor-grabbing flex items-center gap-2.5 text-left"
					>
						<span class="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 shrink-0">
							<ActionIcon id="bt-off" class="w-3.5 h-3.5" />
						</span>
						<div>
							<div>Olvidar Perfil Actual (BT Clear)</div>
							<code class="text-[9.5px] font-mono text-rose-300/80">&bt BT_CLR</code>
						</div>
					</button>
				</div>
			</div>
		</div>
	);
}
