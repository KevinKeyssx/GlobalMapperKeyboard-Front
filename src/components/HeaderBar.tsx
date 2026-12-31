import { For, Show, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import {
	AlertTriangle,
	Bluetooth,
	CheckCircle2,
	Code2,
	FileDown,
	FlipHorizontal2,
	Keyboard,
	Loader2,
	Lock,
	Redo2,
	RotateCcw,
	Save,
	Undo2,
	Unplug,
	Upload,
	Usb,
} from 'lucide-solid';
import { PHYSICAL_LAYOUTS } from '../layouts';
import { keymapStore } from '../store/keymapStore';
import {
	isWebBluetoothSupported,
	isWebSerialSupported,
	type StudioTransportType,
} from '../core/zmk/studioClient';
import { exportLayersToPdf } from '../core/pdf/exportLayersPdf';
import Dialog from './Dialog';
import PdfExportHost from './PdfExportHost';
import Select, { type SelectOption } from './Select';
import type { KeymapLocale, PhysicalLayout, ValidationIssue } from '../core/zmk/types';

export default function HeaderBar(): JSX.Element {
	const [ connectDialogOpen, setConnectDialogOpen ] = createSignal<boolean>( false );
	const [ connectMode, setConnectMode ] = createSignal<StudioTransportType>( 'usb' );
	const [ exportingPdf, setExportingPdf ] = createSignal<boolean>( false );
	let pdfHostEl: HTMLDivElement | undefined;

	const handleExportPdf = async (): Promise<void> => {
		if ( exportingPdf() ) {
			return;
		}

		setExportingPdf( true );

		try {
			await new Promise<void>( ( resolve ): void => {
				requestAnimationFrame( (): void => {
					requestAnimationFrame( (): void => resolve() );
				} );
			} );

			if ( !pdfHostEl ) {
				throw new Error( 'No se pudo preparar la vista de exportación.' );
			}

			const pageElements: HTMLElement[] = [
				...pdfHostEl.querySelectorAll<HTMLElement>( '[data-pdf-layer-page="true"]' ),
			];

			if ( pageElements.length === 0 ) {
				throw new Error( 'No hay capas para exportar.' );
			}

			const rawName: string = keymapStore.studioDeviceName() ?? keymapStore.currentLayout().name;
			const slug: string = rawName
				.toLowerCase()
				.replace( /[^a-z0-9]+/g, '-' )
				.replace( /^-+|-+$/g, '' );
			const fileName: string = `global-mapper-keyboard-${ slug || 'keymap' }.pdf`;

			await exportLayersToPdf({
				pageElements	: pageElements,
				fileName		: fileName,
			});

			keymapStore.showToast( `PDF exportado (${ pageElements.length } ${ pageElements.length === 1 ? 'capa' : 'capas' })` );
		} catch ( error ) {
			const message: string = error instanceof Error ? error.message : 'Error al generar el PDF.';
			keymapStore.showToast( `Error PDF: ${ message }` );
		} finally {
			setExportingPdf( false );
		}
	};
	const errorCount = (): number =>
		keymapStore.validationIssues().filter( ( i: ValidationIssue ): boolean => i.severity === 'error' ).length;

	const warningCount = (): number =>
		keymapStore.validationIssues().filter( ( i: ValidationIssue ): boolean => i.severity === 'warning' ).length;

	const isLive = (): boolean => keymapStore.studioStatus() === 'connected';
	const isLocked = (): boolean => keymapStore.studioStatus() === 'locked';
	const isConnecting = (): boolean => keymapStore.studioStatus() === 'connecting';

	const offlineLayoutOptions = (): SelectOption[] =>
		PHYSICAL_LAYOUTS.map( ( layout: PhysicalLayout ): SelectOption => ({
			value		: layout.id,
			label		: layout.name,
			badge		: `${ layout.keyCount } teclas`,
			description	: layout.description,
		}) );

	const liveLayoutOptions = (): SelectOption[] => {
		const liveKeyCount: number = keymapStore.project().layers[ 0 ]?.bindings.length ?? 0;
		const compatible: PhysicalLayout[] = PHYSICAL_LAYOUTS.filter(
			( layout: PhysicalLayout ): boolean => layout.keyCount === liveKeyCount,
		);

		return [
			{
				value		: 'studio-raw',
				label		: 'Del teclado (Studio)',
				badge		: `${ liveKeyCount }`,
				description	: 'Matriz física tal como la reporta el firmware',
			},
			...compatible.map( ( layout: PhysicalLayout ): SelectOption => ({
				value		: layout.id,
				label		: layout.name,
				badge		: `${ layout.keyCount }`,
				description	: layout.description,
			}) ),
		];
	};

	return (
		<header class="h-14 border-b border-white/[0.07] bg-[#0b0d12]/80 backdrop-blur-xl px-4 flex items-center justify-between gap-3 shrink-0 z-20">
			{/* Branding + Layout */}
			<div class="flex items-center gap-3 min-w-0">
				<div class="flex items-center gap-2.5 shrink-0">
					<div class="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400/25 via-sky-500/15 to-indigo-500/20 border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center text-sky-300">
						<Keyboard class="w-4 h-4" />
					</div>
					<div class="hidden sm:block leading-tight">
						<div class="text-[13px] font-semibold tracking-tight text-zinc-100">Global Mapper Keyboard</div>
						<div class="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
							<Show when={ isLive() }>
								<span
									class={ `w-1.5 h-1.5 rounded-full ${
										keymapStore.studioTransport() === 'ble'
											? 'bg-sky-400 shadow-[0_0_8px_#38bdf8]'
											: 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
									}` }
								/>
							</Show>
							<span>
								{ isLive()
									? ( keymapStore.studioTransport() === 'ble' ? 'Live BLE · ZMK' : 'Live USB · ZMK' )
									: 'ZMK · Hardware Studio' }
							</span>
						</div>
					</div>
				</div>

				<div class="h-5 w-px bg-white/[0.08] hidden sm:block" />

				<Show
					when={ !isLive() }
					fallback={
						<div class="flex items-center gap-2">
							<div
								class={ `flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${
									keymapStore.studioTransport() === 'ble'
										? 'bg-sky-500/10 border-sky-400/25 text-sky-200'
										: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200'
								}` }
							>
								<Show
									when={ keymapStore.studioTransport() === 'ble' }
									fallback={ <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" /> }
								>
									<Bluetooth class="w-3.5 h-3.5 text-sky-300" />
								</Show>
								<span class="font-mono font-medium truncate max-w-[140px]">{ keymapStore.studioDeviceName() }</span>
							</div>
							<Select
								value={ keymapStore.studioVisualLayoutId() }
								options={ liveLayoutOptions() }
								onChange={ ( val: string ): void => keymapStore.setStudioVisualLayoutId( val ) }
								title="Vista visual compatible con el número de teclas de tu teclado"
							/>
						</div>
					}
				>
					<Select
						value={ keymapStore.project().layoutId }
						options={ offlineLayoutOptions() }
						onChange={ ( val: string ): void => keymapStore.setLayoutId( val ) }
						title="Selecciona el layout físico del teclado"
					/>
				</Show>

				<Show when={ keymapStore.currentLayout().trackball }>
					{ ( tb ): JSX.Element => {
						const effectiveSide = (): 'left' | 'right' => {
							const base = tb().side;
							return keymapStore.project().mirrored
								? ( base === 'left' ? 'right' : 'left' )
								: base;
						};

						return (
							<button
								type="button"
								onClick={ (): void => keymapStore.toggleMirrored() }
								title="Espejar posición visual del trackball (Izquierda / Derecha)"
								class={ `flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
									effectiveSide() === 'left'
										? 'bg-amber-500/15 border-amber-400/40 text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
										: 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.08]'
								}` }
							>
								<FlipHorizontal2 class="w-3.5 h-3.5" />
								<span class="hidden lg:inline font-medium">
									Trackball: { effectiveSide() === 'left' ? 'Izq' : 'Der' }
								</span>
							</button>
						);
					} }
				</Show>

				{/* Selector de idioma visual */}
				<div class="hidden md:flex items-center bg-black/40 border border-white/[0.07] rounded-xl p-0.5 text-[11px]">
					<For each={ [ 'ES', 'LATAM', 'US' ] as KeymapLocale[] }>
						{ ( loc: KeymapLocale ): JSX.Element => (
							<button
								type="button"
								onClick={ (): void => keymapStore.setLocale( loc ) }
								class={ `px-2.5 py-1 rounded-[9px] transition font-medium cursor-pointer ${
									keymapStore.project().keymapLocale === loc
										? 'bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
										: 'text-zinc-500 hover:text-zinc-200'
								}` }
							>
								{ loc }
							</button>
						) }
					</For>
				</div>
			</div>

			{/* Acciones derechas */}
			<div class="flex items-center gap-2 shrink-0">
				{/* Controles Live USB */}
				<Show
					when={ isLive() || isLocked() }
					fallback={
						<button
							type="button"
							disabled={ isConnecting() }
							onClick={ (): void => {
								setConnectDialogOpen( true );
							} }
							title="Conectar teclado ZMK por USB o Bluetooth (BLE) para editar en caliente"
							class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 text-xs font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition cursor-pointer disabled:opacity-50"
						>
							<Usb class="w-3.5 h-3.5" />
							<Bluetooth class="w-3 h-3 text-sky-300" />
							<span class="hidden sm:inline">
								{ isConnecting() ? 'Conectando…' : 'Conectar' }
							</span>
						</button>
					}
				>
					<Show when={ isLocked() }>
						<span class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs">
							<Lock class="w-3.5 h-3.5" />
							<span class="hidden sm:inline">Bloqueado</span>
						</span>
					</Show>

					<Show when={ isLive() && keymapStore.studioUnsavedChanges() }>
						<button
							type="button"
							onClick={ (): void => {
								void keymapStore.discardStudioChanges();
							} }
							class="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-zinc-300 text-xs transition cursor-pointer"
						>
							Descartar
						</button>
					</Show>

					<Show when={ isLive() }>
						<button
							type="button"
							onClick={ (): void => {
								void keymapStore.saveStudioChanges();
							} }
							class={ `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
								keymapStore.studioUnsavedChanges()
									? 'bg-emerald-400 hover:bg-emerald-300 text-zinc-950 border-emerald-300 shadow-[0_0_20px_-4px_rgba(52,211,153,0.75)]'
									: 'bg-white/[0.04] border-white/[0.09] text-zinc-400 hover:text-zinc-200'
							}` }
						>
							<Save class="w-3.5 h-3.5" />
							<span class="hidden sm:inline">Guardar en teclado</span>
						</button>
					</Show>

					<button
						type="button"
						onClick={ (): void => {
							void keymapStore.disconnectStudioUsb();
						} }
						title="Desconectar teclado USB"
						class="p-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/30 transition cursor-pointer"
					>
						<Unplug class="w-4 h-4" />
					</button>
				</Show>

				{/* Estado de validación */}
				<button
					type="button"
					onClick={ (): void => {
						keymapStore.setDrawerOpen( true );
					} }
					title="Ver alertas y código Devicetree"
					class={ `hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
						errorCount() > 0
							? 'bg-rose-500/15 border-rose-400/35 text-rose-200'
							: warningCount() > 0
								? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
								: 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300'
					}` }
				>
					<Show
						when={ errorCount() === 0 && warningCount() === 0 }
						fallback={ <AlertTriangle class="w-3.5 h-3.5" /> }
					>
						<CheckCircle2 class="w-3.5 h-3.5" />
					</Show>
					<span class="font-medium">
						{ errorCount() > 0
							? `${ errorCount() } error${ errorCount() > 1 ? 'es' : '' }`
							: warningCount() > 0
								? `${ warningCount() } alerta${ warningCount() > 1 ? 's' : '' }`
								: 'Válido' }
					</span>
				</button>

				{/* Undo / Redo */}
				<div class="flex items-center bg-black/40 border border-white/[0.08] rounded-xl overflow-hidden">
					<button
						type="button"
						onClick={ (): void => keymapStore.undo() }
						disabled={ !keymapStore.canUndo() }
						title="Deshacer (Ctrl+Z)"
						class="p-1.5 text-zinc-300 hover:bg-white/[0.08] disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
					>
						<Undo2 class="w-4 h-4" />
					</button>
					<div class="w-px h-4 bg-white/[0.08]" />
					<button
						type="button"
						onClick={ (): void => keymapStore.redo() }
						disabled={ !keymapStore.canRedo() }
						title="Rehacer (Ctrl+Y)"
						class="p-1.5 text-zinc-300 hover:bg-white/[0.08] disabled:opacity-25 disabled:cursor-not-allowed transition cursor-pointer"
					>
						<Redo2 class="w-4 h-4" />
					</button>
				</div>

				<Show when={ !isLive() }>
					<button
						type="button"
						onClick={ (): void => keymapStore.resetToDefaultPreset() }
						title="Restaurar preset estándar"
						class="p-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.09] transition cursor-pointer"
					>
						<RotateCcw class="w-4 h-4" />
					</button>

					<button
						type="button"
						onClick={ (): void => {
							keymapStore.setImportModalOpen( true );
						} }
						class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-zinc-200 text-xs font-medium transition cursor-pointer"
					>
						<Upload class="w-3.5 h-3.5" />
						<span class="hidden sm:inline">Importar</span>
					</button>
				</Show>

				<button
					type="button"
					onClick={ (): void => {
						keymapStore.setDrawerOpen( !keymapStore.drawerOpen() );
					} }
					class={ `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
						keymapStore.drawerOpen()
							? 'bg-sky-400 text-zinc-950 border-sky-300 shadow-[0_0_20px_-4px_rgba(56,189,248,0.75)]'
							: 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
					}` }
				>
					<Code2 class="w-3.5 h-3.5" />
					<span class="hidden sm:inline">Código</span>
				</button>

				<button
					type="button"
					disabled={ exportingPdf() }
					onClick={ (): void => {
						void handleExportPdf();
					} }
					title="Exportar todas las capas a un PDF (1 capa por página)"
					class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border-violet-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] disabled:opacity-60 disabled:cursor-wait"
				>
					<Show
						when={ exportingPdf() }
						fallback={ <FileDown class="w-3.5 h-3.5" /> }
					>
						<Loader2 class="w-3.5 h-3.5 animate-spin" />
					</Show>
					<span class="hidden sm:inline">{ exportingPdf() ? 'Exportando…' : 'PDF' }</span>
				</button>
			</div>

			{/* Renderizador oculto de hojas PDF (1 capa por página) */}
			<Show when={ exportingPdf() }>
				<PdfExportHost
					containerRef={ ( el: HTMLDivElement ): void => {
						pdfHostEl = el;
					} }
				/>
			</Show>

			{/* Dialog reutilizable para emparejar teclado por USB o Bluetooth BLE */}
			<Dialog
				open={ connectDialogOpen() }
				onClose={ (): void => {
					setConnectDialogOpen( false );
				} }
				variant={ connectMode() === 'ble' ? 'default' : 'emerald' }
				icon={ connectMode() === 'ble' ? <Bluetooth class="w-4 h-4" /> : <Usb class="w-4 h-4" /> }
				title="Conectar teclado ZMK"
				description="Edita teclas y capas en caliente usando el protocolo oficial ZMK Studio por USB o Bluetooth (BLE)."
				footer={
					<>
						<button
							type="button"
							onClick={ (): void => {
								setConnectDialogOpen( false );
							} }
							class="px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-zinc-200 text-xs font-medium transition cursor-pointer"
						>
							Cancelar
						</button>
						<Show
							when={ connectMode() === 'ble' }
							fallback={
								<button
									type="button"
									disabled={ !isWebSerialSupported() }
									onClick={ (): void => {
										setConnectDialogOpen( false );
										void keymapStore.connectStudioUsb();
									} }
									class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 text-xs font-semibold shadow-[0_0_18px_-4px_rgba(52,211,153,0.75)] transition cursor-pointer"
								>
									<Usb class="w-3.5 h-3.5" />
									<span>Seleccionar puerto USB</span>
								</button>
							}
						>
							<button
								type="button"
								disabled={ !isWebBluetoothSupported() }
								onClick={ (): void => {
									setConnectDialogOpen( false );
									void keymapStore.connectStudioBle();
								} }
								class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 text-xs font-semibold shadow-[0_0_18px_-4px_rgba(56,189,248,0.75)] transition cursor-pointer"
							>
								<Bluetooth class="w-3.5 h-3.5" />
								<span>Buscar por Bluetooth</span>
							</button>
						</Show>
					</>
				}
			>
				<div class="flex flex-col gap-4">
					{/* Selector de transporte USB / Bluetooth */}
					<div class="grid grid-cols-2 gap-2">
						<button
							type="button"
							onClick={ (): void => {
								setConnectMode( 'usb' );
							} }
							class={ `flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
								connectMode() === 'usb'
									? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
									: 'bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
							}` }
						>
							<Usb class="w-4 h-4 shrink-0" />
							<div class="min-w-0">
								<div class="text-xs font-semibold">Cable USB</div>
								<div class="text-[10px] font-mono opacity-75">Web Serial</div>
							</div>
						</button>
						<button
							type="button"
							onClick={ (): void => {
								setConnectMode( 'ble' );
							} }
							class={ `flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
								connectMode() === 'ble'
									? 'bg-sky-500/15 border-sky-400/50 text-sky-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
									: 'bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
							}` }
						>
							<Bluetooth class="w-4 h-4 shrink-0" />
							<div class="min-w-0">
								<div class="text-xs font-semibold">Bluetooth (BLE)</div>
								<div class="text-[10px] font-mono opacity-75">Web Bluetooth</div>
							</div>
						</button>
					</div>

					<Show
						when={ connectMode() === 'ble' }
						fallback={
							<Show
								when={ isWebSerialSupported() }
								fallback={
									<div class="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-200">
										Tu navegador no soporta <strong>Web Serial API</strong>. Abre esta app en
										<strong> Google Chrome</strong> o <strong>Microsoft Edge</strong> para conectarte por USB.
									</div>
								}
							>
								<ol class="flex flex-col gap-2.5 text-zinc-300">
									<li class="flex items-start gap-2.5">
										<span class="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
											1
										</span>
										<span>Conecta el lado principal de tu teclado ZMK al PC mediante cable USB (y cierra otras pestañas como <code class="font-mono text-zinc-100">zmk.studio</code>).</span>
									</li>
									<li class="flex items-start gap-2.5">
										<span class="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
											2
										</span>
										<span>Pulsa <strong>Seleccionar puerto USB</strong> y elige tu teclado en la ventana del navegador.</span>
									</li>
									<li class="flex items-start gap-2.5">
										<span class="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
											3
										</span>
										<span>Si aparece bloqueado, pulsa tu tecla o combo <code class="px-1 py-0.5 rounded bg-black/40 border border-white/[0.1] font-mono text-amber-200">&studio_unlock</code> para editar en vivo.</span>
									</li>
								</ol>
							</Show>
						}
					>
						<Show
							when={ isWebBluetoothSupported() }
							fallback={
								<div class="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-200">
									Tu navegador no soporta <strong>Web Bluetooth API</strong>. Abre esta app en
									<strong> Google Chrome</strong> o <strong>Microsoft Edge</strong> (en HTTPS o localhost) para conectarte por Bluetooth.
								</div>
							}
						>
							<ol class="flex flex-col gap-2.5 text-zinc-300">
								<li class="flex items-start gap-2.5">
									<span class="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
										1
									</span>
									<span>Asegúrate de que tu teclado esté encendido, emparejado por Bluetooth y compilado con <code class="font-mono text-zinc-100">CONFIG_ZMK_STUDIO=y</code> y transporte BLE habilitado.</span>
								</li>
								<li class="flex items-start gap-2.5">
									<span class="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
										2
									</span>
									<span>Pulsa <strong>Buscar por Bluetooth</strong> y elige tu teclado en la ventana del navegador.</span>
								</li>
								<li class="flex items-start gap-2.5">
									<span class="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
										3
									</span>
									<span>Si aparece bloqueado, pulsa tu tecla o combo <code class="px-1 py-0.5 rounded bg-black/40 border border-white/[0.1] font-mono text-amber-200">&studio_unlock</code> para editar en vivo.</span>
								</li>
							</ol>
						</Show>
					</Show>
				</div>
			</Dialog>
		</header>
	);
}
