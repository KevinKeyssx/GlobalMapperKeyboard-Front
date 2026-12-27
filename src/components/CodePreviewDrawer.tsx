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
import type { ValidationIssue } from '../core/zmk/types';

export default function CodePreviewDrawer(): JSX.Element {
	const [ copied, setCopied ] = createSignal<boolean>( false );

	const handleCopy = async (): Promise<void> => {
		try {
			await navigator.clipboard.writeText( keymapStore.generatedCode() );
			setCopied( true );
			keymapStore.showToast( 'Código .keymap copiado al portapapeles' );
			setTimeout( (): void => {
				setCopied( false );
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
			<aside class="fixed top-14 right-0 bottom-0 w-full sm:w-[460px] lg:w-[540px] z-30 glass-surface border-l border-white/[0.08] shadow-2xl flex flex-col">
				{/* Header */}
				<div class="px-4 py-3 border-b border-zinc-800 flex items-center justify-between gap-2 bg-zinc-900/50">
					<div>
						<h2 class="text-sm font-semibold text-zinc-100">Vista previa .keymap</h2>
						<p class="text-[11px] text-zinc-500">Sincronizado en tiempo real con tus cambios</p>
					</div>

					<div class="flex items-center gap-1.5">
						<button
							type="button"
							onClick={ handleCopy }
							class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition cursor-pointer"
						>
							<Show when={ copied() } fallback={ <Copy class="w-3.5 h-3.5" /> }>
								<Check class="w-3.5 h-3.5 text-emerald-400" />
							</Show>
							<span>{ copied() ? 'Copiado' : 'Copiar' }</span>
						</button>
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

				{/* Código */}
				<div class="flex-1 overflow-auto p-4 bg-zinc-950">
					<pre class="text-[11px] leading-relaxed font-mono text-zinc-300 whitespace-pre select-all">
						{ keymapStore.generatedCode() }
					</pre>
				</div>
			</aside>
		</Show>
	);
}
