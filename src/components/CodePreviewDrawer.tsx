import { For, Show, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import {
	AlertTriangle,
	Check,
	Copy,
	Download,
	X,
} from 'lucide-solid';
import { keymapStore } from '../store/keymapStore';
import { generateLayerBindingsCode } from '../core/zmk/generator';
import type { Layer, ValidationIssue } from '../core/zmk/types';

export default function CodePreviewDrawer(): JSX.Element {
	const [ copiedLayerId, setCopiedLayerId ] = createSignal<string | null>( null );

	const handleCopyLayer = async ( layer: Layer ): Promise<void> => {
		const snippet: string = generateLayerBindingsCode( layer, keymapStore.currentLayout() );

		try {
			await navigator.clipboard.writeText( snippet );
			setCopiedLayerId( layer.id );
			keymapStore.showToast( `Bindings de "${ layer.name }" copiados` );
			setTimeout( (): void => {
				if ( copiedLayerId() === layer.id ) {
					setCopiedLayerId( null );
				}
			}, 1800 );
		} catch {
			keymapStore.showToast( 'No se pudo copiar automáticamente' );
		}
	};

	const handleDownload = (): void => {
		const blob: Blob = new Blob( [ keymapStore.generatedCode() ], { type: 'text/plain;charset=utf-8' } );
		const url: string = URL.createObjectURL( blob );
		const a: HTMLAnchorElement = document.createElement( 'a' );
		a.href = url;
		a.download = `${ keymapStore.currentLayout().id }.keymap`;
		document.body.appendChild( a );
		a.click();
		document.body.removeChild( a );
		URL.revokeObjectURL( url );
		keymapStore.showToast( `Descargado ${ a.download }` );
	};

	return (
		<Show when={ keymapStore.drawerOpen() }>
			<aside class="fixed top-14 right-0 bottom-0 w-full sm:w-[480px] lg:w-[580px] z-30 glass-surface border-l border-white/[0.08] shadow-2xl flex flex-col">
				{/* Header */}
				<div class="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-900/50">
					<div>
						<h2 class="text-sm font-semibold text-zinc-100">Código por capa</h2>
						<p class="text-[11px] text-zinc-500">Copia los bindings de cada capa directo a tu .keymap</p>
					</div>

					<div class="flex items-center gap-1.5">
						<button
							type="button"
							onClick={ handleDownload }
							class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-zinc-950 font-semibold text-xs transition cursor-pointer"
						>
							<Download class="w-3.5 h-3.5" />
							<span>Descargar</span>
						</button>
						<button
							type="button"
							onClick={ (): void => {
								keymapStore.setDrawerOpen( false );
							} }
							class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition cursor-pointer"
							title="Cerrar panel"
						>
							<X class="w-4 h-4" />
						</button>
					</div>
				</div>

				{/* Alertas del validador */}
				<Show when={ keymapStore.validationIssues().length > 0 }>
					<div class="px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/30 flex flex-col gap-1.5 max-h-36 overflow-y-auto">
						<For each={ keymapStore.validationIssues() }>
							{ ( issue: ValidationIssue ): JSX.Element => (
								<div
									class={ `flex items-start gap-2 text-[11px] px-2.5 py-1.5 rounded-lg border ${
										issue.severity === 'error'
											? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
											: 'bg-amber-500/10 border-amber-500/30 text-amber-200'
									}` }
								>
									<AlertTriangle class="w-3.5 h-3.5 shrink-0 mt-0.5" />
									<span>{ issue.message }</span>
								</div>
							) }
						</For>
					</div>
				</Show>

				{/* Tarjetas por capa */}
				<div class="flex-1 overflow-y-auto p-3.5 bg-zinc-950/90 flex flex-col gap-3">
					<For each={ keymapStore.project().layers }>
						{ ( layer: Layer ): JSX.Element => {
							const isCopied = (): boolean => copiedLayerId() === layer.id;
							return (
								<div
									class="rounded-xl border border-white/[0.09] bg-[#0b0d12] overflow-hidden"
									style={{ 'border-color': `${ layer.color }33` }}
								>
									<div class="px-3 py-2 bg-white/[0.03] border-b border-white/[0.07] flex items-center justify-between gap-2">
										<div class="flex items-center gap-2 min-w-0">
											<span
												class="w-2.5 h-2.5 rounded-full shrink-0"
												style={{
													'background-color'	: layer.color,
													'box-shadow'		: `0 0 8px ${ layer.color }`,
												}}
											/>
											<span class="text-xs font-semibold text-zinc-100 truncate">{ layer.name }</span>
											<span class="text-[10px] font-mono text-zinc-500 shrink-0">
												{ layer.bindings.length } teclas
											</span>
										</div>

										<button
											type="button"
											onClick={ (): void => {
												void handleCopyLayer( layer );
											} }
											class={ `flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition cursor-pointer shrink-0 ${
												isCopied()
													? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
													: 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.1] text-zinc-200'
											}` }
										>
											<Show when={ isCopied() } fallback={ <Copy class="w-3 h-3" /> }>
												<Check class="w-3 h-3 text-emerald-300" />
											</Show>
											<span>{ isCopied() ? 'Copiado' : 'Copiar' }</span>
										</button>
									</div>

									<div class="p-3 overflow-x-auto">
										<pre class="text-[10.5px] leading-relaxed font-mono text-zinc-300 whitespace-pre select-all">
											{ generateLayerBindingsCode( layer, keymapStore.currentLayout() ) }
										</pre>
									</div>
								</div>
							);
						} }
					</For>
				</div>
			</aside>
		</Show>
	);
}
