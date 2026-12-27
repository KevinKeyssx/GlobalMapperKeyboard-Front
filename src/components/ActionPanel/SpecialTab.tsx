import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import ActionIcon from '../ActionIcon';

export default function SpecialTab(): JSX.Element {
	return (
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
			<button
				type="button"
				onClick={ (): void => keymapStore.assignBinding({ type: 'trans' }) }
				class="p-6 rounded-2xl border border-dashed border-sky-400/35 bg-sky-500/5 hover:bg-sky-500/12 hover:border-sky-300/60 transition cursor-pointer flex flex-col items-center justify-center gap-2 text-center"
			>
				<span class="p-3 rounded-2xl bg-sky-500/15 text-sky-300 border border-sky-400/25">
					<ActionIcon id="trans" class="w-7 h-7" />
				</span>
				<span class="text-sm font-semibold text-zinc-100">Transparente (&trans)</span>
				<span class="text-xs text-zinc-400">
					Deja pasar la acción de la capa inferior activa.
				</span>
			</button>

			<button
				type="button"
				onClick={ (): void => keymapStore.assignBinding({ type: 'none' }) }
				class="p-6 rounded-2xl border border-rose-400/25 bg-rose-500/5 hover:bg-rose-500/12 hover:border-rose-400/50 transition cursor-pointer flex flex-col items-center justify-center gap-2 text-center"
			>
				<span class="p-3 rounded-2xl bg-rose-500/15 text-rose-300 border border-rose-400/25">
					<ActionIcon id="none" class="w-7 h-7" />
				</span>
				<span class="text-sm font-semibold text-zinc-100">Bloqueado / Vacío (&none)</span>
				<span class="text-xs text-zinc-400">
					Ignora completamente la pulsación en esta capa.
				</span>
			</button>
		</div>
	);
}
