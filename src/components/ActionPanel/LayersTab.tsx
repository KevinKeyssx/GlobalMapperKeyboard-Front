import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import ActionIcon from '../ActionIcon';
import type { ActionIconId, Layer } from '../../core/zmk/types';

interface LayerActionGroup {
	type		: 'mo' | 'to' | 'tog' | 'sl';
	title		: string;
	description	: string;
	icon		: ActionIconId;
	titleClass	: string;
	badgeClass	: string;
}

const GROUPS: LayerActionGroup[] = [
	{
		type		: 'mo',
		title		: 'Momentary (&mo)',
		description	: 'Activa mientras mantienes pulsada.',
		icon		: 'layer-mo',
		titleClass	: 'text-sky-300',
		badgeClass	: 'border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-100',
	},
	{
		type		: 'to',
		title		: 'Switch To (&to)',
		description	: 'Cambia fijo a la capa indicada.',
		icon		: 'layer-to',
		titleClass	: 'text-violet-300',
		badgeClass	: 'border-violet-400/30 bg-violet-500/10 hover:bg-violet-500/20 text-violet-100',
	},
	{
		type		: 'tog',
		title		: 'Toggle (&tog)',
		description	: 'Activa o desactiva al pulsar.',
		icon		: 'layer-tog',
		titleClass	: 'text-emerald-300',
		badgeClass	: 'border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-100',
	},
	{
		type		: 'sl',
		title		: 'Sticky Layer (&sl)',
		description	: 'Activa solo para la siguiente tecla.',
		icon		: 'layer-sl',
		titleClass	: 'text-amber-300',
		badgeClass	: 'border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-100',
	},
];

export default function LayersTab(): JSX.Element {
	return (
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
			<For each={ GROUPS }>
				{ ( group: LayerActionGroup ): JSX.Element => (
					<div class="flex flex-col gap-2">
						<div>
							<h3 class={ `text-xs font-semibold flex items-center gap-1.5 ${ group.titleClass }` }>
								<ActionIcon id={ group.icon } class="w-3.5 h-3.5" />
								<span>{ group.title }</span>
							</h3>
							<p class="text-[11px] text-zinc-500 mt-0.5">{ group.description }</p>
						</div>
						<div class="flex flex-col gap-1.5">
							<For each={ keymapStore.project().layers }>
								{ ( layer: Layer, idx ): JSX.Element => (
									<button
										type="button"
										draggable={ true }
										onDragStart={ ( e: DragEvent ): void => {
											dragStore.startBindingDrag( e, {
												type		: group.type,
												layerIndex	: idx(),
											});
										} }
										onDragEnd={ (): void => dragStore.endDrag() }
										onClick={ (): void => {
											keymapStore.assignBinding({
												type		: group.type,
												layerIndex	: idx(),
											});
										} }
										class={ `flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-medium transition cursor-grab active:cursor-grabbing ${ group.badgeClass }` }
									>
										<span class="flex items-center gap-2 truncate">
											<span
												class="w-2.5 h-2.5 rounded-full shrink-0"
												style={{
													'background-color'	: layer.color,
													'box-shadow'		: `0 0 8px ${ layer.color }88`,
												}}
											/>
											<span class="truncate">{ layer.name }</span>
										</span>
										<code class="text-[10px] font-mono opacity-80 ml-2 shrink-0">
											&{ group.type } { idx() }
										</code>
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
