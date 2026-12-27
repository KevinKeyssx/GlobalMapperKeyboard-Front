import { Show, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import { AlertCircle, CheckCircle2, FileCode2, Upload, X } from 'lucide-solid';
import { keymapStore } from '../store/keymapStore';
import { parseKeymap } from '../core/zmk/parser';
import { getLayoutById } from '../layouts';

export default function ImportModal(): JSX.Element {
	const [ text, setText ] = createSignal<string>( '' );
	const [ errorMsg, setErrorMsg ] = createSignal<string | null>( null );
	const [ isDragging, setIsDragging ] = createSignal<boolean>( false );

	const previewInfo = (): {
		layoutName	: string;
		layersCount	: number;
		keyCount	: number;
		customCount	: number;
		warnings	: string[];
	} | null => {
		const source: string = text().trim();

		if ( !source ) {
			return null;
		}

		try {
			const parsed = parseKeymap( source );
			const layout = getLayoutById( parsed.project.layoutId );
			return {
				layoutName	: layout.name,
				layersCount	: parsed.project.layers.length,
				keyCount	: parsed.project.layers[ 0 ]?.bindings.length ?? 0,
				customCount	: parsed.project.customBehaviors.length,
				warnings	: parsed.warnings,
			};
		} catch {
			return null;
		}
	};

	const handleFileRead = ( file: File ): void => {
		const reader: FileReader = new FileReader();

		reader.onload = (): void => {
			setText( String( reader.result ?? '' ) );
			setErrorMsg( null );
		};

		reader.readAsText( file );
	};

	const handleImport = (): void => {
		const source: string = text().trim();

		if ( !source ) {
			setErrorMsg( 'Pega el contenido de un archivo .keymap o arrastra uno.' );
			return;
		}

		try {
			const { project } = parseKeymap( source );
			setErrorMsg( null );
			keymapStore.loadImportedProject( project );
			setText( '' );
		} catch ( err ) {
			setErrorMsg( err instanceof Error ? err.message : 'Error al parsear el archivo .keymap.' );
		}
	};

	return (
		<Show when={ keymapStore.importModalOpen() }>
			<div
				class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
				onClick={ (): void => {
					keymapStore.setImportModalOpen( false );
				} }
			>
				<div
					class="w-full max-w-2xl glass-surface rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
					onClick={ ( e ): void => e.stopPropagation() }
				>
					{/* Header */}
					<div class="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
						<div class="flex items-center gap-2.5">
							<FileCode2 class="w-5 h-5 text-sky-400" />
							<div>
								<h2 class="text-sm font-semibold text-zinc-100">Importar archivo .keymap</h2>
								<p class="text-[11px] text-zinc-400">
									Preserva #include, behaviors, macros y combos originales.
								</p>
							</div>
						</div>
						<button
							type="button"
							onClick={ (): void => {
								keymapStore.setImportModalOpen( false );
							} }
							class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition cursor-pointer"
						>
							<X class="w-4 h-4" />
						</button>
					</div>

					{/* Cuerpo */}
					<div class="p-5 flex flex-col gap-4 overflow-y-auto">
						{/* Zona Drag & Drop */}
						<label
							onDragOver={ ( e ): void => {
								e.preventDefault();
								setIsDragging( true );
							} }
							onDragLeave={ (): void => {
								setIsDragging( false );
							} }
							onDrop={ ( e ): void => {
								e.preventDefault();
								setIsDragging( false );
								const file: File | undefined = e.dataTransfer?.files[ 0 ];
								if ( file ) {
									handleFileRead( file );
								}
							} }
							class={ `border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition text-center ${
								isDragging()
									? 'border-sky-400 bg-sky-500/10'
									: 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/40'
							}` }
						>
							<Upload class="w-5 h-5 text-sky-400" />
							<span class="text-xs font-medium text-zinc-200">
								Arrastra tu archivo <code class="font-mono text-sky-300">.keymap</code> aquí o haz clic para seleccionarlo
							</span>
							<input
								type="file"
								accept=".keymap,.dtsi,.dts,.txt"
								class="hidden"
								onChange={ ( e ): void => {
									const file: File | undefined = e.currentTarget.files?.[ 0 ];
									if ( file ) {
										handleFileRead( file );
									}
								} }
							/>
						</label>

						{/* Textarea */}
						<textarea
							value={ text() }
							onInput={ ( e ): void => {
								setText( e.currentTarget.value );
								setErrorMsg( null );
							} }
							placeholder="O pega aquí el código Devicetree de tu archivo .keymap..."
							class="w-full h-56 bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs font-mono text-zinc-200 focus:outline-none focus:border-sky-500 resize-none"
						/>

						{/* Preview detectado */}
						<Show when={ previewInfo() }>
							{ ( info ): JSX.Element => (
								<div class="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 flex flex-col gap-1">
									<div class="flex items-center gap-2 font-medium">
										<CheckCircle2 class="w-4 h-4 text-emerald-400 shrink-0" />
										<span>
											Detectado: { info().layoutName } ({ info().keyCount } teclas/capa · { info().layersCount } capas · { info().customCount } behaviors/macros custom)
										</span>
									</div>
									<Show when={ info().warnings.length > 0 }>
										<div class="text-[11px] text-amber-300 pl-6">
											{ info().warnings[ 0 ] }
										</div>
									</Show>
								</div>
							) }
						</Show>

						<Show when={ errorMsg() }>
							<div class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-center gap-2">
								<AlertCircle class="w-4 h-4 text-rose-400 shrink-0" />
								<span>{ errorMsg() }</span>
							</div>
						</Show>
					</div>

					{/* Footer */}
					<div class="px-5 py-3.5 border-t border-zinc-800 flex items-center justify-end gap-2 bg-zinc-900/40">
						<button
							type="button"
							onClick={ (): void => {
								keymapStore.setImportModalOpen( false );
							} }
							class="px-4 py-2 rounded-lg text-xs text-zinc-300 hover:bg-zinc-800 transition cursor-pointer"
						>
							Cancelar
						</button>
						<button
							type="button"
							onClick={ handleImport }
							class="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-semibold text-xs transition cursor-pointer"
						>
							Cargar en el editor
						</button>
					</div>
				</div>
			</div>
		</Show>
	);
}
