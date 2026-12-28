import { For, Show, createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';
import {
	Circle,
	Clock,
	Copy,
	Play,
	Plus,
	Square,
	Trash2,
	Wand2,
	X,
} from 'lucide-solid';
import { keymapStore } from '../../store/keymapStore';
import { dragStore } from '../../store/dragStore';
import {
	createEmptyMacro,
	createExampleGamingMacro,
	generateMacroNode,
	sanitizeMacroName,
} from '../../core/zmk/macros';
import { browserCodeToZmkKeycode, getKeycodeLabel } from '../../core/zmk/keycodes';
import Dialog from '../Dialog';
import Select, { type SelectOption } from '../Select';
import type {
	CustomBehaviorDef,
	MacroDefinition,
	MacroMode,
	MacroStep,
	MacroStepKind,
} from '../../core/zmk/types';

const MODE_OPTIONS: SelectOption[] = [
	{
		value		: 'oneshot',
		label		: 'Una vez (Secuencia)',
		description	: 'Ejecuta todos los pasos una sola vez al pulsar',
	},
	{
		value		: 'repeat',
		label		: 'Repetir N veces',
		description	: 'Repite la secuencia N veces seguidas',
	},
	{
		value		: 'hold_release',
		label		: 'Mantener hasta soltar',
		description	: 'Presiona al bajar y suelta al levantar el dedo',
	},
];

const STEP_KIND_STYLES: Record<MacroStepKind, string> = {
	tap					: 'border-sky-400/35 bg-sky-500/12 text-sky-100',
	press				: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-100',
	release				: 'border-amber-400/35 bg-amber-500/12 text-amber-100',
	wait				: 'border-violet-400/35 bg-violet-500/12 text-violet-100',
	pause_for_release	: 'border-rose-400/35 bg-rose-500/12 text-rose-100',
};

const STEP_KIND_LABELS: Record<MacroStepKind, string> = {
	tap					: 'Tap',
	press				: 'Down',
	release				: 'Up',
	wait				: 'Espera',
	pause_for_release	: 'Pausa',
};

export default function MacrosTab(): JSX.Element {
	const macros = createMemo<MacroDefinition[]>( (): MacroDefinition[] => keymapStore.project().macros ?? [] );
	const [ selectedId, setSelectedId ] = createSignal<string | null>( null );
	const [ recording, setRecording ] = createSignal<boolean>( false );
	const [ confirmDeleteId, setConfirmDeleteId ] = createSignal<string | null>( null );

	// Seleccionar primera macro si existe y no hay ninguna elegida
	createEffect( (): void => {
		const list: MacroDefinition[] = macros();
		const current: string | null = selectedId();

		if ( list.length > 0 && ( !current || !list.some( ( m: MacroDefinition ): boolean => m.id === current ) ) ) {
			setSelectedId( list[ 0 ].id );
		}
	} );

	const activeMacro = createMemo<MacroDefinition | null>( (): MacroDefinition | null => {
		const id: string | null = selectedId();
		return macros().find( ( m: MacroDefinition ): boolean => m.id === id ) ?? null;
	} );

	const firmwareMacros = createMemo<CustomBehaviorDef[]>( (): CustomBehaviorDef[] =>
		keymapStore.project().customBehaviors.filter( ( b: CustomBehaviorDef ): boolean =>
			b.kind === 'macro' || b.name.toLowerCase().includes( 'accent' ) || b.name.toLowerCase().includes( 'macro' ),
		),
	);

	// Grabador de teclas físicas
	createEffect( (): void => {
		if ( !recording() ) {
			return;
		}

		const handleRecordKeyDown = ( e: KeyboardEvent ): void => {
			const target: HTMLElement | null = e.target as HTMLElement | null;
			if ( target && ( target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ) ) {
				return;
			}

			const m: MacroDefinition | null = activeMacro();
			if ( !m ) {
				return;
			}

			if ( e.key === 'Escape' ) {
				e.preventDefault();
				e.stopPropagation();
				setRecording( false );
				keymapStore.showToast( 'Grabación finalizada' );
				return;
			}

			const code: string | null = browserCodeToZmkKeycode( e.code );
			if ( !code ) {
				return;
			}

			e.preventDefault();
			e.stopPropagation();

			const nextStep: MacroStep = {
				id		: `step-${ Date.now() }-${ Math.random().toString( 36 ).slice( 2, 6 ) }`,
				kind	: 'tap',
				keyCode	: code,
			};

			keymapStore.updateMacro( m.id, {
				steps	: [ ...m.steps, nextStep ],
			});
		};

		window.addEventListener( 'keydown', handleRecordKeyDown, true );
		onCleanup( (): void => {
			window.removeEventListener( 'keydown', handleRecordKeyDown, true );
		} );
	} );

	const handleCreateEmpty = (): void => {
		const m: MacroDefinition = createEmptyMacro( macros().length );
		keymapStore.addMacro( m );
		setSelectedId( m.id );
	};

	const handleCreateExample = (): void => {
		const m: MacroDefinition = createExampleGamingMacro();
		keymapStore.addMacro( m );
		setSelectedId( m.id );
	};

	const addWaitStep = (): void => {
		const m: MacroDefinition | null = activeMacro();
		if ( !m ) {
			return;
		}

		keymapStore.updateMacro( m.id, {
			steps	: [
				...m.steps,
				{
					id		: `step-${ Date.now() }`,
					kind	: 'wait',
					waitMs	: 50,
				},
			],
		});
	};

	const cycleStepKind = ( stepId: string ): void => {
		const m: MacroDefinition | null = activeMacro();
		if ( !m ) {
			return;
		}

		const order: MacroStepKind[] = [ 'tap', 'press', 'release' ];
		keymapStore.updateMacro( m.id, {
			steps	: m.steps.map( ( s: MacroStep ): MacroStep => {
				if ( s.id !== stepId || s.kind === 'wait' || s.kind === 'pause_for_release' ) {
					return s;
				}
				const nextIdx: number = ( order.indexOf( s.kind ) + 1 ) % order.length;
				return { ...s, kind: order[ nextIdx ] };
			} ),
		});
	};

	const removeStep = ( stepId: string ): void => {
		const m: MacroDefinition | null = activeMacro();
		if ( !m ) {
			return;
		}

		keymapStore.updateMacro( m.id, {
			steps	: m.steps.filter( ( s: MacroStep ): boolean => s.id !== stepId ),
		});
	};

	const copyMacroCode = async (): Promise<void> => {
		const m: MacroDefinition | null = activeMacro();
		if ( !m ) {
			return;
		}

		const snippet: string = `macros {\n${ generateMacroNode( m ) }\n};`;

		try {
			await navigator.clipboard.writeText( snippet );
			keymapStore.showToast( 'Código Devicetree de la macro copiado' );
		} catch {
			keymapStore.showToast( 'No se pudo copiar automáticamente' );
		}
	};

	return (
		<div class="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 h-full min-h-0">
			{/* Columna izquierda: Lista de macros */}
			<div class="flex flex-col gap-2 overflow-y-auto pr-1">
				<div class="flex items-center gap-1.5">
					<button
						type="button"
						onClick={ handleCreateEmpty }
						class="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-sky-200 text-xs font-medium transition cursor-pointer"
					>
						<Plus class="w-3.5 h-3.5" />
						<span>Nueva macro</span>
					</button>
					<button
						type="button"
						onClick={ handleCreateExample }
						title="Crear ejemplo rápido del 1 al 0"
						class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 text-xs font-medium transition cursor-pointer"
					>
						<Wand2 class="w-3.5 h-3.5" />
						<span>1–0</span>
					</button>
				</div>

				<Show when={ macros().length > 0 }>
					<div class="flex flex-col gap-1">
						<span class="text-[10px] uppercase tracking-wider text-zinc-500 font-mono px-1">
							Tus macros ({ macros().length })
						</span>
						<For each={ macros() }>
							{ ( m: MacroDefinition ): JSX.Element => {
								const isSelected = (): boolean => activeMacro()?.id === m.id;
								return (
									<button
										type="button"
										draggable={ true }
										onDragStart={ ( e: DragEvent ): void => {
											dragStore.startBindingDrag( e, {
												type	: 'raw',
												raw		: `&${ sanitizeMacroName( m.name ) }`,
											});
										} }
										onDragEnd={ (): void => dragStore.endDrag() }
										onClick={ (): void => {
											setRecording( false );
											setSelectedId( m.id );
										} }
										class={ `w-full px-3 py-2 rounded-xl border text-left transition cursor-grab active:cursor-grabbing flex items-center justify-between gap-2 ${
											isSelected()
												? 'bg-sky-500/15 border-sky-400/45 text-sky-100'
												: 'bg-white/[0.03] border-white/[0.07] text-zinc-300 hover:bg-white/[0.06]'
										}` }
									>
										<div class="min-w-0">
											<div class="text-xs font-medium truncate">{ m.label }</div>
											<div class="text-[10px] font-mono text-zinc-500 truncate">
												&{ sanitizeMacroName( m.name ) } · { m.steps.length } pasos
											</div>
										</div>
									</button>
								);
							} }
						</For>
					</div>
				</Show>

				{/* Macros ya compiladas en el teclado */}
				<Show when={ firmwareMacros().length > 0 }>
					<div class="flex flex-col gap-1 mt-1">
						<span class="text-[10px] uppercase tracking-wider text-emerald-400/80 font-mono px-1">
							En tu teclado (clic asigna)
						</span>
						<div class="flex flex-wrap gap-1">
							<For each={ firmwareMacros() }>
								{ ( b: CustomBehaviorDef ): JSX.Element => (
									<button
										type="button"
										draggable={ true }
										onDragStart={ ( e: DragEvent ): void => {
											dragStore.startBindingDrag( e, { type: 'raw', raw: `&${ b.name }` });
										} }
										onDragEnd={ (): void => dragStore.endDrag() }
										onClick={ (): void => keymapStore.assignMacroToSelectedKey( b.name ) }
										title="Asignar o arrastrar esta macro compilada a una tecla"
										class="px-2 py-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 text-[10.5px] font-mono transition cursor-grab active:cursor-grabbing"
									>
										&{ b.name }
									</button>
								) }
							</For>
						</div>
					</div>
				</Show>
			</div>

			{/* Columna derecha: Constructor visual */}
			<div class="flex flex-col gap-3 min-w-0 overflow-y-auto pr-1">
				<Show
					when={ activeMacro() }
					fallback={
						<div class="h-full min-h-[150px] rounded-2xl border border-dashed border-white/[0.1] bg-black/20 flex flex-col items-center justify-center gap-2 p-4 text-center">
							<Wand2 class="w-6 h-6 text-violet-300/80" />
							<div class="text-xs font-medium text-zinc-200">Crea tu primera macro estilo Razer / Logitech</div>
							<div class="text-[11px] text-zinc-500 max-w-md">
								Pulsa <strong>Nueva macro</strong> para grabar teclas con tiempos en <code class="font-mono">ms</code>, o <strong>1–0</strong> para cargar un ejemplo gamer.
							</div>
						</div>
					}
				>
					{ ( m ): JSX.Element => (
						<>
							{/* Configuración superior */}
							<div class="flex flex-wrap items-end gap-2.5">
								<label class="flex flex-col gap-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
									<span>Nombre</span>
									<input
										type="text"
										value={ m().label }
										onInput={ ( e ): void => {
											const label: string = e.currentTarget.value;
											keymapStore.updateMacro( m().id, {
												label	: label,
												name	: sanitizeMacroName( label ),
											});
										} }
										class="bg-black/40 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs font-sans text-zinc-100 w-36 focus:outline-none focus:border-sky-400/60"
									/>
								</label>

								<div class="flex flex-col gap-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
									<span>Modo</span>
									<Select
										size="sm"
										value={ m().mode }
										options={ MODE_OPTIONS }
										onChange={ ( val: string ): void => {
											keymapStore.updateMacro( m().id, { mode: val as MacroMode } );
										} }
									/>
								</div>

								<Show when={ m().mode === 'repeat' }>
									<label class="flex flex-col gap-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
										<span>Veces</span>
										<input
											type="number"
											min="2"
											max="20"
											value={ m().repeatCount }
											onInput={ ( e ): void => {
												keymapStore.updateMacro( m().id, { repeatCount: Number( e.currentTarget.value ) || 2 } );
											} }
											class="bg-black/40 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-100 w-16 focus:outline-none focus:border-sky-400/60"
										/>
									</label>
								</Show>

								<label class="flex flex-col gap-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
									<span>Tap (ms)</span>
									<input
										type="number"
										min="0"
										max="2000"
										value={ m().tapMs }
										onInput={ ( e ): void => {
											keymapStore.updateMacro( m().id, { tapMs: Number( e.currentTarget.value ) || 0 } );
										} }
										class="bg-black/40 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-100 w-20 focus:outline-none focus:border-sky-400/60"
									/>
								</label>

								<label class="flex flex-col gap-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
									<span>Espera (ms)</span>
									<input
										type="number"
										min="0"
										max="5000"
										value={ m().waitMs }
										onInput={ ( e ): void => {
											keymapStore.updateMacro( m().id, { waitMs: Number( e.currentTarget.value ) || 0 } );
										} }
										class="bg-black/40 border border-white/[0.1] rounded-xl px-2.5 py-1.5 text-xs font-mono text-zinc-100 w-20 focus:outline-none focus:border-sky-400/60"
									/>
								</label>
							</div>

							{/* Controles de grabación */}
							<div class="flex flex-wrap items-center gap-2">
								<button
									type="button"
									onClick={ (): void => {
										setRecording( !recording() );
									} }
									class={ `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
										recording()
											? 'bg-rose-500 text-white border-rose-400 animate-pulse shadow-[0_0_18px_-4px_rgba(244,63,94,0.85)]'
											: 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border-rose-400/35'
									}` }
								>
									<Show when={ recording() } fallback={ <Circle class="w-3 h-3 fill-current" /> }>
										<Square class="w-3 h-3 fill-current" />
									</Show>
									<span>{ recording() ? 'Grabando… (Esc para parar)' : 'Grabar teclas' }</span>
								</button>

								<button
									type="button"
									onClick={ addWaitStep }
									class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 text-xs font-medium transition cursor-pointer"
								>
									<Clock class="w-3.5 h-3.5" />
									<span>+ Pausa (ms)</span>
								</button>

								<div class="flex-1" />

								<button
									type="button"
									onClick={ (): void => {
										void copyMacroCode();
									} }
									class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 text-xs font-medium transition cursor-pointer"
								>
									<Copy class="w-3.5 h-3.5" />
									<span>Copiar ZMK</span>
								</button>

								<button
									type="button"
									onClick={ (): void => keymapStore.assignMacroToSelectedKey( sanitizeMacroName( m().name ) ) }
									class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-xs font-semibold transition cursor-pointer"
								>
									<Play class="w-3 h-3" />
									<span>Asignar a #{ keymapStore.selectedKeyIndex() }</span>
								</button>

								<button
									type="button"
									onClick={ (): void => {
										setConfirmDeleteId( m().id );
									} }
									title="Eliminar macro"
									class="p-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/[0.08] text-zinc-400 hover:text-rose-200 transition cursor-pointer"
								>
									<Trash2 class="w-3.5 h-3.5" />
								</button>
							</div>

							{/* Secuencia de pasos */}
							<div class="p-2.5 rounded-xl bg-black/35 border border-white/[0.08] flex flex-wrap items-center gap-1.5 min-h-[54px]">
								<Show
									when={ m().steps.length > 0 }
									fallback={
										<span class="text-[11px] text-zinc-500 px-1">
											Sin pasos aún — pulsa <strong>Grabar teclas</strong> y teclea tu secuencia.
										</span>
									}
								>
									<For each={ m().steps }>
										{ ( step: MacroStep ): JSX.Element => (
											<div
												class={ `flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] font-mono ${ STEP_KIND_STYLES[ step.kind ] }` }
											>
												<Show
													when={ step.kind !== 'wait' }
													fallback={
														<div class="flex items-center gap-1">
															<Clock class="w-3 h-3 opacity-80" />
															<input
																type="number"
																min="0"
																max="5000"
																value={ step.waitMs ?? 50 }
																onInput={ ( e ): void => {
																	const val: number = Number( e.currentTarget.value ) || 0;
																	keymapStore.updateMacro( m().id, {
																		steps	: m().steps.map( ( s: MacroStep ): MacroStep =>
																			s.id === step.id ? { ...s, waitMs: val } : s,
																		),
																	});
																} }
																class="bg-black/40 border border-white/[0.1] rounded px-1 py-0.5 text-[10px] w-12 text-center focus:outline-none"
															/>
															<span class="text-[9.5px] opacity-70">ms</span>
														</div>
													}
												>
													<button
														type="button"
														onClick={ (): void => cycleStepKind( step.id ) }
														title="Clic para cambiar entre Tap / Down / Up"
														class="text-[9px] uppercase px-1 rounded bg-black/35 hover:bg-black/55 cursor-pointer"
													>
														{ STEP_KIND_LABELS[ step.kind ] }
													</button>
													<span class="font-semibold">
														{ getKeycodeLabel( step.keyCode ?? '', keymapStore.project().keymapLocale ) }
													</span>
												</Show>
												<button
													type="button"
													onClick={ (): void => removeStep( step.id ) }
													class="opacity-50 hover:opacity-100 cursor-pointer"
													title="Quitar paso"
												>
													<X class="w-3 h-3" />
												</button>
											</div>
										) }
									</For>
								</Show>
							</div>

							<Show when={ keymapStore.studioStatus() === 'connected' }>
								<p class="text-[10.5px] text-amber-300/80">
									Nota: las macros nuevas se exportan en el código <code class="font-mono">.keymap</code> y requieren compilar el firmware una vez para funcionar en el teclado (el botón <strong>Copiar ZMK</strong> copia el bloque listo).
								</p>
							</Show>
						</>
					) }
				</Show>
			</div>

			{/* Dialog de confirmación reutilizable para eliminar macro */}
			<Dialog
				open={ confirmDeleteId() !== null }
				onClose={ (): void => {
					setConfirmDeleteId( null );
				} }
				variant="danger"
				icon={ <Trash2 class="w-4 h-4" /> }
				title="¿Eliminar esta macro?"
				description="Se quitará de tu lista de macros del editor."
				footer={
					<>
						<button
							type="button"
							onClick={ (): void => {
								setConfirmDeleteId( null );
							} }
							class="px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-zinc-200 text-xs font-medium transition cursor-pointer"
						>
							Cancelar
						</button>
						<button
							type="button"
							onClick={ (): void => {
								const id: string | null = confirmDeleteId();
								setConfirmDeleteId( null );
								if ( id ) {
									keymapStore.deleteMacro( id );
								}
							} }
							class="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold transition cursor-pointer"
						>
							Eliminar macro
						</button>
					</>
				}
			/>
		</div>
	);
}
