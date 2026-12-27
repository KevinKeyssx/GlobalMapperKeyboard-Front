import { For, Show, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import { Copy, LayoutGrid, Pencil, Plus, Square, Trash2 } from 'lucide-solid';
import { keymapStore } from '../store/keymapStore';
import Dialog from './Dialog';
import type { Layer, ValidationIssue } from '../core/zmk/types';

export default function LayerTabs(): JSX.Element {
	const [ editingIndex, setEditingIndex ] = createSignal<number | null>( null );
	const [ draftName, setDraftName ] = createSignal<string>( '' );
	const [ deleteTargetIndex, setDeleteTargetIndex ] = createSignal<number | null>( null );

	const getLayerIssueSeverity = ( layerIdx: number ): 'error' | 'warning' | null => {
		const issues: ValidationIssue[] = keymapStore.validationIssues().filter(
			( i: ValidationIssue ): boolean => i.layerIndex === layerIdx,
		);

		if ( issues.some( ( i: ValidationIssue ): boolean => i.severity === 'error' ) ) {
			return 'error';
		}

		if ( issues.some( ( i: ValidationIssue ): boolean => i.severity === 'warning' ) ) {
			return 'warning';
		}

		return null;
	};

	const targetLayerToDelete = (): Layer | undefined => {
		const idx: number | null = deleteTargetIndex();
		return idx !== null ? keymapStore.project().layers[ idx ] : undefined;
	};

	const startRename = ( idx: number, currentName: string ): void => {
		setEditingIndex( idx );
		setDraftName( currentName );
	};

	const commitRename = ( idx: number ): void => {
		if ( editingIndex() !== idx ) {
			return;
		}

		const trimmed: string = draftName().trim();
		setEditingIndex( null );

		if ( trimmed.length > 0 ) {
			keymapStore.renameLayer( idx, trimmed );
		}
	};

	return (
		<div class="px-4 pt-3 pb-1 flex items-center justify-center gap-2.5 overflow-x-auto shrink-0 z-10">
			{/* Dock segmentado de capas con controles integrados */}
			<div class="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#0e1016]/85 border border-white/[0.08] backdrop-blur-xl shadow-lg max-w-full overflow-x-auto">
				<For each={ keymapStore.project().layers }>
					{ ( layer: Layer, idx ): JSX.Element => {
						const isActive = (): boolean => keymapStore.selectedLayerIndex() === idx();
						const severity = (): 'error' | 'warning' | null => getLayerIssueSeverity( idx() );

						return (
							<div
								onClick={ (): void => {
									keymapStore.setSelectedLayerIndex( idx() );
								} }
								onDblClick={ (): void => startRename( idx(), layer.name ) }
								title="Clic para seleccionar · Doble clic para renombrar"
								style={ isActive() ? {
									'border-color'	: `${ layer.color }77`,
									'box-shadow'	: `0 0 20px -6px ${ layer.color }99, inset 0 1px 0 rgba(255,255,255,0.14)`,
									'background'	: `linear-gradient(180deg, ${ layer.color }26 0%, rgba(255,255,255,0.06) 100%)`,
								} : undefined }
								class={ `group flex items-center gap-2 px-3 py-2 rounded-xl border text-[13px] font-medium transition cursor-pointer select-none shrink-0 ${
									isActive()
										? 'text-white'
										: 'bg-white/[0.02] border-white/[0.05] text-zinc-300 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.12]'
								}` }
							>
								{/* Botón de color integrado */}
								<label
									onClick={ ( e ): void => e.stopPropagation() }
									onDblClick={ ( e ): void => e.stopPropagation() }
									title="Cambiar color de esta capa"
									class="relative flex items-center justify-center cursor-pointer shrink-0 p-0.5 rounded-full hover:bg-white/[0.12] transition"
								>
									<span
										class="w-4 h-4 rounded-full border border-white/25 transition"
										style={{
											'background-color'	: layer.color,
											'box-shadow'		: isActive() ? `0 0 10px ${ layer.color }` : `0 0 4px ${ layer.color }55`,
										}}
									/>
									<input
										type="color"
										value={ layer.color }
										onInput={ ( e ): void => keymapStore.setLayerColor( idx(), e.currentTarget.value ) }
										class="sr-only"
									/>
								</label>

								{/* Nombre o input de renombrado */}
								<Show
									when={ editingIndex() === idx() }
									fallback={
										<span class="whitespace-nowrap tracking-tight px-0.5">{ layer.name }</span>
									}
								>
									<input
										type="text"
										value={ draftName() }
										ref={ ( el: HTMLInputElement ): void => {
											queueMicrotask( (): void => {
												el.focus();
												el.select();
											} );
										} }
										onClick={ ( e ): void => e.stopPropagation() }
										onDblClick={ ( e ): void => e.stopPropagation() }
										onInput={ ( e ): void => {
											setDraftName( e.currentTarget.value );
										} }
										onBlur={ (): void => commitRename( idx() ) }
										onKeyDown={ ( e ): void => {
											if ( e.key === 'Enter' ) {
												e.preventDefault();
												commitRename( idx() );
											} else if ( e.key === 'Escape' ) {
												e.preventDefault();
												setEditingIndex( null );
											}
										} }
										class="bg-black/60 text-zinc-100 border border-sky-400/70 rounded-md px-1.5 py-0.5 text-[13px] w-28 focus:outline-none font-medium"
									/>
								</Show>

								<Show when={ severity() }>
									<span
										class={ `w-2 h-2 rounded-full shrink-0 ${
											severity() === 'error' ? 'bg-rose-400 shadow-[0_0_6px_#fb7185]' : 'bg-amber-400'
										}` }
										title={ severity() === 'error' ? 'Error en esta capa' : 'Advertencia en esta capa' }
									/>
								</Show>

								{/* Controles integrados: renombrar, clonar, eliminar */}
								<div
									class={ `flex items-center gap-0.5 pl-1 ml-0.5 border-l border-white/[0.1] transition ${
										isActive() ? 'opacity-100' : 'opacity-55 group-hover:opacity-100'
									}` }
								>
									<button
										type="button"
										onClick={ ( e ): void => {
											e.stopPropagation();
											startRename( idx(), layer.name );
										} }
										title="Renombrar esta capa"
										class="p-1 rounded-lg text-zinc-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
									>
										<Pencil class="w-3 h-3" />
									</button>
									<button
										type="button"
										onClick={ ( e ): void => {
											e.stopPropagation();
											keymapStore.duplicateLayer( idx() );
										} }
										title="Clonar esta capa"
										class="p-1 rounded-lg text-zinc-300 hover:text-sky-200 hover:bg-sky-500/20 transition cursor-pointer"
									>
										<Copy class="w-3.5 h-3.5" />
									</button>
									<button
										type="button"
										onClick={ ( e ): void => {
											e.stopPropagation();
											setDeleteTargetIndex( idx() );
										} }
										disabled={ keymapStore.project().layers.length <= 1 }
										title="Eliminar esta capa"
										class="p-1 rounded-lg text-zinc-300 hover:text-rose-200 hover:bg-rose-500/25 disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
									>
										<Trash2 class="w-3.5 h-3.5" />
									</button>
								</div>
							</div>
						);
					} }
				</For>

				<div class="w-px h-6 bg-white/[0.08] mx-0.5 shrink-0" />

				<button
					type="button"
					onClick={ (): void => keymapStore.addLayer() }
					title="Añadir nueva capa"
					class="flex items-center gap-1.5 px-3 py-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.08] text-[13px] font-medium transition cursor-pointer shrink-0"
				>
					<Plus class="w-4 h-4" />
					<span class="hidden sm:inline">Capa</span>
				</button>
			</div>

			{/* Button Group: Vista de una capa vs Todas las capas */}
			<div class="flex items-center gap-1 p-1.5 rounded-2xl bg-[#0e1016]/85 border border-white/[0.08] backdrop-blur-xl shadow-lg shrink-0">
				<button
					type="button"
					onClick={ (): void => {
						keymapStore.setViewMode( 'single' );
					} }
					title="Ver una sola capa"
					class={ `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer border ${
						keymapStore.viewMode() === 'single'
							? 'bg-sky-500/20 border-sky-400/45 text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
							: 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.06]'
					}` }
				>
					<Square class="w-3.5 h-3.5" />
					<span class="hidden md:inline">Una capa</span>
				</button>
				<button
					type="button"
					onClick={ (): void => {
						keymapStore.setViewMode( 'grid' );
					} }
					title="Ver todas las capas en cuadrícula"
					class={ `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer border ${
						keymapStore.viewMode() === 'grid'
							? 'bg-sky-500/20 border-sky-400/45 text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
							: 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.06]'
					}` }
				>
					<LayoutGrid class="w-3.5 h-3.5" />
					<span class="hidden md:inline">Todas</span>
				</button>
			</div>

			{/* Confirmación para eliminar la capa seleccionada */}
			<Dialog
				open={ deleteTargetIndex() !== null }
				onClose={ (): void => {
					setDeleteTargetIndex( null );
				} }
				variant="danger"
				icon={ <Trash2 class="w-4 h-4" /> }
				title="¿Eliminar esta capa?"
				description="Esta acción quitará la capa del mapa actual (puedes deshacerlo con Ctrl+Z)."
				footer={
					<>
						<button
							type="button"
							onClick={ (): void => {
								setDeleteTargetIndex( null );
							} }
							class="px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-zinc-200 text-xs font-medium transition cursor-pointer"
						>
							Cancelar
						</button>
						<button
							type="button"
							onClick={ (): void => {
								const idx: number | null = deleteTargetIndex();
								setDeleteTargetIndex( null );
								if ( idx !== null ) {
									keymapStore.removeLayer( idx );
								}
							} }
							class="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold shadow-[0_0_18px_-4px_rgba(244,63,94,0.75)] transition cursor-pointer"
						>
							Eliminar capa
						</button>
					</>
				}
			>
				<div class="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-400/25">
					<span
						class="w-3 h-3 rounded-full shrink-0"
						style={{ 'background-color': targetLayerToDelete()?.color ?? '#f43f5e' }}
					/>
					<div class="min-w-0">
						<div class="font-semibold text-zinc-100 truncate">
							{ targetLayerToDelete()?.name }
						</div>
						<div class="text-[11px] text-rose-200/80">
							{ targetLayerToDelete()?.bindings.length ?? 0 } teclas configuradas en esta capa.
						</div>
					</div>
				</div>
			</Dialog>
		</div>
	);
}
