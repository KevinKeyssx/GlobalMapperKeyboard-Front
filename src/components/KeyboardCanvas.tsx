import { For, Show, createSignal, onCleanup, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { Maximize2 } from 'lucide-solid';
import SplitKeyboardView from './SplitKeyboardView';
import { keymapStore } from '../store/keymapStore';
import { dragStore } from '../store/dragStore';
import { serializeBinding } from '../core/zmk/generator';
import { browserCodeToZmkKeycode, formatBindingDisplay } from '../core/zmk/keycodes';
import type { BindingDisplay, KeyBinding, Layer, PhysicalKey } from '../core/zmk/types';

export default function KeyboardCanvas(): JSX.Element {
	const layout = keymapStore.currentLayout;
	const layerColor = (): string => keymapStore.currentLayer()?.color ?? '#38bdf8';
	const [ testText, setTestText ] = createSignal<string>( '' );
	const [ pressedCodes, setPressedCodes ] = createSignal<Set<string>>( new Set() );

	const handleGlobalKeyDown = ( e: KeyboardEvent ): void => {
		const zmkCode: string | null = browserCodeToZmkKeycode( e.code );

		if ( !zmkCode ) {
			return;
		}

		setPressedCodes( ( prev: Set<string> ): Set<string> => {
			if ( prev.has( zmkCode ) ) {
				return prev;
			}

			const next: Set<string> = new Set( prev );
			next.add( zmkCode );
			return next;
		} );
	};

	const handleGlobalKeyUp = ( e: KeyboardEvent ): void => {
		const zmkCode: string | null = browserCodeToZmkKeycode( e.code );

		if ( !zmkCode ) {
			return;
		}

		setPressedCodes( ( prev: Set<string> ): Set<string> => {
			if ( !prev.has( zmkCode ) ) {
				return prev;
			}

			const next: Set<string> = new Set( prev );
			next.delete( zmkCode );
			return next;
		} );
	};

	const handleWindowBlur = (): void => {
		setPressedCodes( new Set<string>() );
	};

	onMount( (): void => {
		window.addEventListener( 'keydown', handleGlobalKeyDown );
		window.addEventListener( 'keyup', handleGlobalKeyUp );
		window.addEventListener( 'blur', handleWindowBlur );
	} );

	onCleanup( (): void => {
		window.removeEventListener( 'keydown', handleGlobalKeyDown );
		window.removeEventListener( 'keyup', handleGlobalKeyUp );
		window.removeEventListener( 'blur', handleWindowBlur );
	} );

	const selectedKey = (): PhysicalKey | undefined =>
		layout().keys.find( ( k: PhysicalKey ): boolean => k.index === keymapStore.selectedKeyIndex() );

	const selectedBindingRaw = (): string => {
		const b: KeyBinding | null = keymapStore.currentBinding();
		return b ? serializeBinding( b ) : '&none';
	};

	const selectedDisplay = (): BindingDisplay | null => {
		const b: KeyBinding | null = keymapStore.currentBinding();
		if ( !b ) {
			return null;
		}
		return formatBindingDisplay( b, keymapStore.project().keymapLocale, keymapStore.project().layers );
	};

	return (
		<section class="flex-1 min-h-[290px] flex flex-col items-center relative overflow-y-auto overflow-x-hidden px-4 py-3">
			{/* Ambient glow dinámico por capa */}
			<div
				class="pointer-events-none fixed inset-0 transition-all duration-500 z-0"
				style={{
					background	: `radial-gradient(ellipse 55% 48% at 50% 45%, ${ layerColor() }12 0%, transparent 70%)`,
				}}
			/>

			{/* Inspector visual compacto de la tecla seleccionada */}
			<div class="relative z-10 mb-6 flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-2xl glass-surface text-xs shrink-0">
				<Show when={ keymapStore.viewMode() === 'grid' }>
					<span class="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-zinc-200 text-[11px] font-medium">
						<span
							class="w-2 h-2 rounded-full"
							style={{ 'background-color': layerColor() }}
						/>
						<span>{ keymapStore.currentLayer()?.name }</span>
					</span>
				</Show>

				<span
					class="px-2 py-0.5 rounded-lg font-mono text-[11px] font-semibold border"
					style={{
						'color'			: layerColor(),
						'border-color'	: `${ layerColor() }55`,
						'background'	: `${ layerColor() }18`,
					}}
				>
					#{ keymapStore.selectedKeyIndex() } · { selectedKey()?.hand === 'right' ? 'Der' : 'Izq' }
				</span>

				<Show when={ selectedDisplay() }>
					{ ( info ): JSX.Element => (
						<div class="flex items-center gap-1.5">
							<span class="px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-zinc-100 font-medium text-[11px]">
								Tap: { info().primary }
							</span>
							<Show when={ info().badge }>
								<span class="px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 font-mono text-[10px]">
									{ info().badge }
								</span>
							</Show>
						</div>
					) }
				</Show>

				<code class="px-2 py-0.5 rounded-lg bg-black/50 border border-white/[0.08] text-sky-300 font-mono text-[11px]">
					{ selectedBindingRaw() }
				</code>

				<div class="h-4 w-px bg-white/[0.1] hidden sm:block" />

				{/* Acciones rápidas en 1 clic */}
				<div class="flex items-center gap-1.5">
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'trans' }) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignBinding({ type: 'trans' }, false ) }
						title="Marcar o arrastrar como transparente (&trans)"
						class="px-2.5 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-[11px] font-medium transition cursor-grab active:cursor-grabbing"
					>
						▽ Trans
					</button>
					<button
						type="button"
						draggable={ true }
						onDragStart={ ( e: DragEvent ): void => dragStore.startBindingDrag( e, { type: 'none' }) }
						onDragEnd={ (): void => dragStore.endDrag() }
						onClick={ (): void => keymapStore.assignBinding({ type: 'none' }, false ) }
						title="Bloquear o arrastrar tecla (&none)"
						class="px-2.5 py-0.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[11px] font-medium transition cursor-grab active:cursor-grabbing"
					>
						✕ Bloq
					</button>
				</div>
			</div>

			<Show
				when={ keymapStore.viewMode() === 'single' }
				fallback={
					/* Vista Cuadrícula: todas las capas al mismo tiempo */
					<div class="relative z-10 w-full max-w-[1480px] grid grid-cols-1 xl:grid-cols-2 gap-4 pb-4">
						<For each={ keymapStore.project().layers }>
							{ ( layer: Layer, idx ): JSX.Element => {
								const isActiveLayer = (): boolean => keymapStore.selectedLayerIndex() === idx();
								return (
									<div
										onClick={ (): void => {
											keymapStore.setSelectedLayerIndex( idx() );
										} }
										style={ isActiveLayer() ? {
											'border-color'	: `${ layer.color }66`,
											'box-shadow'	: `0 0 28px -12px ${ layer.color }88, inset 0 1px 0 rgba(255,255,255,0.08)`,
										} : undefined }
										class="glass-surface rounded-2xl p-3 flex flex-col items-center gap-2 transition cursor-pointer"
									>
										<div class="w-full flex items-center justify-between px-1">
											<div class="flex items-center gap-2">
												<span
													class="w-2.5 h-2.5 rounded-full"
													style={{
														'background-color'	: layer.color,
														'box-shadow'		: `0 0 8px ${ layer.color }`,
													}}
												/>
												<span class="text-xs font-semibold text-zinc-100">{ layer.name }</span>
												<span class="text-[10px] font-mono text-zinc-500">
													{ layer.bindings.length } teclas
												</span>
											</div>
											<button
												type="button"
												onClick={ ( e ): void => {
													e.stopPropagation();
													keymapStore.setSelectedLayerIndex( idx() );
													keymapStore.setViewMode( 'single' );
												} }
												title="Abrir esta capa en vista grande"
												class="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-400 hover:text-white text-[10px] transition cursor-pointer"
											>
												<Maximize2 class="w-3 h-3" />
												<span>Enfocar</span>
											</button>
										</div>

										<SplitKeyboardView
											layer={ layer }
											layerIndex={ idx() }
											unitSize={ 36 }
											showGlow={ false }
											pressedCodes={ pressedCodes() }
											onSelectKey={ ( keyIdx: number ): void => {
												keymapStore.setSelectedLayerIndex( idx() );
												keymapStore.setSelectedKeyIndex( keyIdx );
											} }
										/>
									</div>
								);
							} }
						</For>
					</div>
				}
			>
				{/* Vista Individual por defecto */}
				<div class="flex-1 flex flex-col items-center justify-center w-full">
					<SplitKeyboardView
						layer={ keymapStore.currentLayer() }
						layerIndex={ keymapStore.selectedLayerIndex() }
						unitSize={ 60 }
						showGlow={ true }
						pressedCodes={ pressedCodes() }
						onSelectKey={ ( keyIdx: number ): void => {
							keymapStore.setSelectedKeyIndex( keyIdx );
						} }
					/>

					{/* Zona de prueba rápida */}
					<div class="relative z-10 w-full max-w-2xl mt-2 px-3 py-2 rounded-2xl glass-surface flex flex-col gap-1.5">
						<div class="flex items-center justify-between gap-2 text-[10px]">
							<span class="uppercase tracking-widest text-zinc-500 font-mono">Zona de prueba</span>
							<Show when={ testText().length > 0 }>
								<button
									type="button"
									onClick={ (): void => {
										setTestText( '' );
									} }
									class="text-zinc-400 hover:text-white transition cursor-pointer font-medium"
								>
									Limpiar
								</button>
							</Show>
						</div>
						<textarea
							rows={ 6 }
							value={ testText() }
							onInput={ ( e ): void => {
								setTestText( e.currentTarget.value );
							} }
							placeholder="Haz clic aquí y escribe para probar tus teclas, acentos, símbolos o atajos al instante..."
							class="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-sky-400/50 resize-none transition"
						/>
					</div>
				</div>
			</Show>
		</section>
	);
}
