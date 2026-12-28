import { For, Show, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import { serializeBinding } from '../../core/zmk/generator';
import ActionIcon from '../ActionIcon';
import type { CustomBehaviorDef } from '../../core/zmk/types';

export default function CustomTab(): JSX.Element {
	const [ rawInput, setRawInput ] = createSignal<string>( '' );

	createEffect( (): void => {
		const binding = keymapStore.currentBinding();
		setRawInput( binding ? serializeBinding( binding ) : '&none' );
	});

	const applyRaw = (): void => {
		const trimmed: string = rawInput().trim();

		if ( !trimmed ) {
			return;
		}

		keymapStore.assignBinding({ type: 'raw', raw: trimmed }, true );
	};

	return (
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
			{/* Behaviors y Macros detectados */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
					<ActionIcon id="custom" class="w-3.5 h-3.5" />
					<span>Behaviors y Macros detectados</span>
				</h3>
				<Show
					when={ keymapStore.project().customBehaviors.length > 0 }
					fallback={
						<div class="p-4 rounded-lg border border-dashed border-zinc-800 text-xs text-zinc-500">
							No se detectaron behaviors ni macros personalizados. Al importar un archivo
							<code class="mx-1 font-mono text-zinc-400">.keymap</code>
							con nodos en <code class="font-mono text-zinc-400">behaviors</code> o
							<code class="mx-1 font-mono text-zinc-400">macros</code>, aparecerán aquí.
						</div>
					}
				>
					<div class="flex flex-wrap gap-2">
						<For each={ keymapStore.project().customBehaviors }>
							{ ( def: CustomBehaviorDef ): JSX.Element => (
								<button
									type="button"
									draggable={ true }
									onDragStart={ ( e: DragEvent ): void => {
										dragStore.startBindingDrag( e, { type: 'raw', raw: def.rawLabel });
									} }
									onDragEnd={ (): void => dragStore.endDrag() }
									onClick={ (): void => {
										setRawInput( def.rawLabel );
									} }
									class="px-3 py-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-100 text-xs transition cursor-grab active:cursor-grabbing flex items-center gap-2 text-left"
								>
									<span class="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 shrink-0">
										<ActionIcon id="custom" class="w-3 h-3" />
									</span>
									<div>
										<div class="font-mono font-semibold">{ def.rawLabel }</div>
										<div class="text-[10px] text-emerald-300/80">
											{ def.description ?? def.kind }
										</div>
									</div>
								</button>
							) }
						</For>
					</div>
				</Show>
			</div>

			{/* Editor raw */}
			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-semibold text-zinc-200">
					Expresión ZMK Raw para Tecla #{ keymapStore.selectedKeyIndex() }
				</h3>
				<p class="text-[11px] text-zinc-500">
					Se guarda literalmente en el <code class="font-mono">.keymap</code> sin perder parámetros.
				</p>
				<div class="flex items-center gap-2">
					<input
						type="text"
						value={ rawInput() }
						onInput={ ( e ): void => {
							setRawInput( e.currentTarget.value );
						} }
						onKeyDown={ ( e ): void => {
							if ( e.key === 'Enter' ) {
								applyRaw();
							}
						} }
						placeholder="Ej: &hm LGUI A  o  &my_macro"
						class="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500"
					/>
					<button
						type="button"
						onClick={ applyRaw }
						class="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition cursor-pointer"
					>
						Asignar
					</button>
				</div>
			</div>
		</div>
	);
}
