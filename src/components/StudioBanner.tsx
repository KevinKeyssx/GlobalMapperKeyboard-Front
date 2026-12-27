import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { AlertCircle, Lock, Save, X } from 'lucide-solid';
import { keymapStore } from '../store/keymapStore';

export default function StudioBanner(): JSX.Element {
	return (
		<>
			<Show when={ keymapStore.studioStatus() === 'locked' }>
				<div class="px-4 py-1.5 bg-amber-500/12 border-b border-amber-400/25 backdrop-blur text-amber-200 text-xs flex items-center justify-center gap-2 shrink-0">
					<Lock class="w-3.5 h-3.5 shrink-0 text-amber-300" />
					<span>
						Teclado <strong class="font-mono text-amber-100">{ keymapStore.studioDeviceName() }</strong> conectado pero bloqueado — pulsa tu tecla o combo
						<code class="mx-1.5 px-1.5 py-0.5 rounded-md bg-black/40 border border-amber-400/30 font-mono text-amber-100">&studio_unlock</code>
						para habilitar la edición en caliente.
					</span>
				</div>
			</Show>

			<Show when={ keymapStore.studioStatus() === 'connected' && keymapStore.studioUnsavedChanges() }>
				<div class="px-4 py-1.5 bg-emerald-500/10 border-b border-emerald-400/20 backdrop-blur text-emerald-200 text-xs flex items-center justify-center gap-2 shrink-0">
					<Save class="w-3.5 h-3.5 shrink-0 text-emerald-300" />
					<span>
						Cambios activos en caliente — pulsa <strong class="text-emerald-100">Guardar en teclado</strong> para conservarlos al reiniciar.
					</span>
				</div>
			</Show>

			<Show when={ keymapStore.studioError() }>
				<div class="px-4 py-1.5 bg-rose-500/12 border-b border-rose-400/25 backdrop-blur text-rose-200 text-xs flex items-center justify-between gap-2 shrink-0">
					<div class="flex items-center gap-2 mx-auto">
						<AlertCircle class="w-3.5 h-3.5 shrink-0 text-rose-300" />
						<span>{ keymapStore.studioError() }</span>
					</div>
					<button
						type="button"
						onClick={ (): void => {
							keymapStore.setStudioError( null );
						} }
						class="p-0.5 hover:bg-rose-500/20 rounded-md transition cursor-pointer"
						title="Cerrar aviso"
					>
						<X class="w-3.5 h-3.5" />
					</button>
				</div>
			</Show>
		</>
	);
}
