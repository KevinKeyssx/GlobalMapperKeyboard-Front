import { Show, createEffect, createSignal, onCleanup } from 'solid-js';
import { Portal } from 'solid-js/web';
import type { JSX } from 'solid-js';
import { X } from 'lucide-solid';

export type DialogVariant = 'default' | 'danger' | 'emerald';

export interface DialogProps {
	open			: boolean;
	onClose			: () => void;
	title			: string;
	description?	: string;
	icon?			: JSX.Element;
	variant?		: DialogVariant;
	maxWidthClass?	: string;
	children?		: JSX.Element;
	footer?			: JSX.Element;
}

const EXIT_DURATION_MS: number = 180;

const ICON_BADGE_STYLES: Record<DialogVariant, string> = {
	default	: 'bg-sky-500/15 border-sky-400/30 text-sky-300',
	danger	: 'bg-rose-500/15 border-rose-400/35 text-rose-300',
	emerald	: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
};

export default function Dialog( props: DialogProps ): JSX.Element {
	const [ visible, setVisible ] = createSignal<boolean>( props.open );
	const [ closing, setClosing ] = createSignal<boolean>( false );

	let closeTimer: ReturnType<typeof setTimeout> | null = null;

	createEffect( (): void => {
		const isOpen: boolean = props.open;

		if ( closeTimer ) {
			clearTimeout( closeTimer );
			closeTimer = null;
		}

		if ( isOpen ) {
			setClosing( false );
			setVisible( true );
			return;
		}

		if ( visible() ) {
			setClosing( true );
			closeTimer = setTimeout( (): void => {
				setVisible( false );
				setClosing( false );
			}, EXIT_DURATION_MS );
		}
	} );

	createEffect( (): void => {
		if ( !props.open ) {
			return;
		}

		const handleKeyDown = ( e: KeyboardEvent ): void => {
			if ( e.key === 'Escape' ) {
				e.stopPropagation();
				props.onClose();
			}
		};

		window.addEventListener( 'keydown', handleKeyDown, true );
		onCleanup( (): void => {
			window.removeEventListener( 'keydown', handleKeyDown, true );
		} );
	} );

	onCleanup( (): void => {
		if ( closeTimer ) {
			clearTimeout( closeTimer );
		}
	} );

	const variant = (): DialogVariant => props.variant ?? 'default';

	return (
		<Show when={ visible() }>
			<Portal>
				<div
					role="dialog"
					aria-modal="true"
					aria-label={ props.title }
					class={ `fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 ${
						closing() ? 'dialog-backdrop-exit' : 'dialog-backdrop-enter'
					}` }
					onClick={ (): void => props.onClose() }
				>
					<div
						class={ `w-full ${ props.maxWidthClass ?? 'max-w-md' } glass-surface rounded-2xl overflow-hidden flex flex-col ${
							closing() ? 'dialog-panel-exit' : 'dialog-panel-enter'
						}` }
						onClick={ ( e ): void => e.stopPropagation() }
					>
						{/* Header */}
						<div class="px-5 py-4 border-b border-white/[0.07] flex items-start justify-between gap-3">
							<div class="flex items-start gap-3 min-w-0">
								<Show when={ props.icon }>
									<div class={ `p-2 rounded-xl border shrink-0 ${ ICON_BADGE_STYLES[ variant() ] }` }>
										{ props.icon }
									</div>
								</Show>
								<div class="min-w-0">
									<h2 class="text-sm font-semibold text-zinc-100 leading-snug">
										{ props.title }
									</h2>
									<Show when={ props.description }>
										<p class="text-xs text-zinc-400 mt-0.5 leading-relaxed">
											{ props.description }
										</p>
									</Show>
								</div>
							</div>

							<button
								type="button"
								onClick={ (): void => props.onClose() }
								title="Cerrar"
								class="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] transition cursor-pointer shrink-0"
							>
								<X class="w-4 h-4" />
							</button>
						</div>

						{/* Cuerpo */}
						<Show when={ props.children }>
							<div class="px-5 py-4 text-xs text-zinc-300 leading-relaxed">
								{ props.children }
							</div>
						</Show>

						{/* Footer */}
						<Show when={ props.footer }>
							<div class="px-5 py-3.5 border-t border-white/[0.07] bg-black/25 flex items-center justify-end gap-2">
								{ props.footer }
							</div>
						</Show>
					</div>
				</div>
			</Portal>
		</Show>
	);
}
