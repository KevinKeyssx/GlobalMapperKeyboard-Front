import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import ActionIcon from '../ActionIcon';
import type { ActionIconId, MouseButtonCode, MoveDirection, ScrollDirection } from '../../core/zmk/types';

const MOUSE_BUTTONS: { code: MouseButtonCode; label: string; desc: string; icon: ActionIconId }[] = [
	{ code: 'LCLK', label: 'Clic Izquierdo', desc: '&mkp LCLK', icon: 'mouse-left' },
	{ code: 'RCLK', label: 'Clic Derecho', desc: '&mkp RCLK', icon: 'mouse-right' },
	{ code: 'MCLK', label: 'Clic Central', desc: '&mkp MCLK', icon: 'mouse-mid' },
	{ code: 'MB4', label: 'Atrás (MB4)', desc: '&mkp MB4', icon: 'mouse-back' },
	{ code: 'MB5', label: 'Adelante (MB5)', desc: '&mkp MB5', icon: 'mouse-fwd' },
];

const SCROLL_ACTIONS: { code: ScrollDirection; label: string; icon: ActionIconId }[] = [
	{ code: 'SCRL_UP', label: 'Scroll Arriba', icon: 'scroll-up' },
	{ code: 'SCRL_DOWN', label: 'Scroll Abajo', icon: 'scroll-down' },
	{ code: 'SCRL_LEFT', label: 'Scroll Izquierda', icon: 'scroll-left' },
	{ code: 'SCRL_RIGHT', label: 'Scroll Derecha', icon: 'scroll-right' },
];

const MOVE_ACTIONS: { code: MoveDirection; label: string; icon: ActionIconId }[] = [
	{ code: 'MOVE_UP', label: 'Mover Arriba', icon: 'move-up' },
	{ code: 'MOVE_DOWN', label: 'Mover Abajo', icon: 'move-down' },
	{ code: 'MOVE_LEFT', label: 'Mover Izquierda', icon: 'move-left' },
	{ code: 'MOVE_RIGHT', label: 'Mover Derecha', icon: 'move-right' },
];

const TRACKBALL_MODES: { raw: string; label: string; desc: string; icon: ActionIconId }[] = [
	{ raw: '&mo 3', label: 'Modo Mouse (Capa 3)', desc: 'Activa capa de trackball/clicks', icon: 'layer-mo' },
	{ raw: '&to 3', label: 'Fijar Modo Trackball', desc: 'Cambia fijo a capa 3', icon: 'layer-to' },
	{ raw: '&mkp LCLK', label: 'Trackball Click Izq', desc: 'Botón principal rápido', icon: 'mouse-left' },
];

export default function MouseTab(): JSX.Element {
	return (
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
			{/* Botones de Mouse */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-orange-300 flex items-center gap-1.5">
					<ActionIcon id="mouse-left" class="w-3.5 h-3.5" />
					<span>Botones (&mkp)</span>
				</h3>
				<div class="flex flex-col gap-1.5">
					<For each={ MOUSE_BUTTONS }>
						{ ( btn ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'mkp', button: btn.code }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'mkp', button: btn.code }) }
								class="flex items-center justify-between px-3 py-2 rounded-xl border border-orange-400/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-100 text-xs transition cursor-grab active:cursor-grabbing"
							>
								<span class="flex items-center gap-2 font-medium">
									<span class="p-1 rounded-lg bg-orange-500/20 text-orange-300">
										<ActionIcon id={ btn.icon } class="w-3.5 h-3.5" />
									</span>
									<span>{ btn.label }</span>
								</span>
								<code class="text-[10px] font-mono text-orange-300/80">{ btn.code }</code>
							</button>
						) }
					</For>
				</div>
			</div>

			{/* Scroll */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
					<ActionIcon id="scroll-up" class="w-3.5 h-3.5" />
					<span>Rueda / Scroll (&msc)</span>
				</h3>
				<div class="flex flex-col gap-1.5">
					<For each={ SCROLL_ACTIONS }>
						{ ( act ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'msc', direction: act.code }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'msc', direction: act.code }) }
								class="flex items-center justify-between px-3 py-2 rounded-xl border border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100 text-xs transition cursor-grab active:cursor-grabbing"
							>
								<span class="flex items-center gap-2 font-medium">
									<span class="p-1 rounded-lg bg-amber-500/20 text-amber-300">
										<ActionIcon id={ act.icon } class="w-3.5 h-3.5" />
									</span>
									<span>{ act.label }</span>
								</span>
								<code class="text-[10px] font-mono text-amber-300/80">{ act.code }</code>
							</button>
						) }
					</For>
				</div>
			</div>

			{/* Movimiento */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
					<ActionIcon id="move-up" class="w-3.5 h-3.5" />
					<span>Movimiento (&mmv)</span>
				</h3>
				<div class="flex flex-col gap-1.5">
					<For each={ MOVE_ACTIONS }>
						{ ( act ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'mmv', direction: act.code }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'mmv', direction: act.code }) }
								class="flex items-center justify-between px-3 py-2 rounded-xl border border-cyan-400/25 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-100 text-xs transition cursor-grab active:cursor-grabbing"
							>
								<span class="flex items-center gap-2 font-medium">
									<span class="p-1 rounded-lg bg-cyan-500/20 text-cyan-300">
										<ActionIcon id={ act.icon } class="w-3.5 h-3.5" />
									</span>
									<span>{ act.label }</span>
								</span>
								<code class="text-[10px] font-mono text-cyan-300/80">{ act.code }</code>
							</button>
						) }
					</For>
				</div>
			</div>

			{/* Accesos de Trackball */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
					<ActionIcon id="layer-mo" class="w-3.5 h-3.5" />
					<span>Trackball (pointing.h)</span>
				</h3>
				<div class="flex flex-col gap-1.5">
					<For each={ TRACKBALL_MODES }>
						{ ( item ): JSX.Element => (
							<button
								type="button"
								draggable={ true }
								onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'raw', raw: item.raw }) }
								onDragEnd={ (): void => dragStore.endDrag() }
								onClick={ (): void => keymapStore.assignBinding({ type: 'raw', raw: item.raw }) }
								class="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-violet-400/30 bg-violet-500/10 hover:bg-violet-500/20 text-left transition cursor-grab active:cursor-grabbing"
							>
								<span class="p-1.5 rounded-lg bg-violet-500/20 text-violet-300 shrink-0">
									<ActionIcon id={ item.icon } class="w-3.5 h-3.5" />
								</span>
								<div class="min-w-0">
									<div class="text-xs text-violet-100 font-medium truncate">{ item.label }</div>
									<div class="text-[10px] text-violet-300/75 truncate">
										{ item.desc } · <code class="font-mono">{ item.raw }</code>
									</div>
								</div>
							</button>
						) }
					</For>
				</div>
			</div>
		</div>
	);
}
