import { For, Show, createEffect, createSignal, onCleanup } from 'solid-js';
import { Portal } from 'solid-js/web';
import type { JSX } from 'solid-js';
import { Check, ChevronDown } from 'lucide-solid';

export interface SelectOption {
	value			: string;
	label			: string;
	badge?			: string;
	description?	: string;
}

export interface SelectProps {
	value			: string;
	options			: SelectOption[];
	onChange		: ( value: string ) => void;
	title?			: string;
	placeholder?	: string;
	size?			: 'sm' | 'md';
	accentClass?	: string;
}

const EXIT_MS: number = 150;

export default function Select( props: SelectProps ): JSX.Element {
	const [ open, setOpen ] = createSignal<boolean>( false );
	const [ visible, setVisible ] = createSignal<boolean>( false );
	const [ closing, setClosing ] = createSignal<boolean>( false );
	const [ coords, setCoords ] = createSignal<{ top: number; left: number; minWidth: number }>({
		top			: 0,
		left		: 0,
		minWidth	: 180,
	});

	let triggerRef: HTMLButtonElement | undefined;
	let menuRef: HTMLDivElement | undefined;
	let closeTimer: ReturnType<typeof setTimeout> | null = null;

	const selectedOption = (): SelectOption | undefined =>
		props.options.find( ( opt: SelectOption ): boolean => opt.value === props.value );

	const updatePosition = (): void => {
		if ( !triggerRef ) {
			return;
		}

		const rect: DOMRect = triggerRef.getBoundingClientRect();
		setCoords({
			top			: rect.bottom + 6,
			left		: Math.max( 8, Math.min( rect.left, window.innerWidth - Math.max( rect.width, 200 ) - 8 ) ),
			minWidth	: Math.max( rect.width, 196 ),
		});
	};

	const closeMenu = (): void => {
		setOpen( false );
	};

	const toggleMenu = (): void => {
		if ( open() ) {
			closeMenu();
			return;
		}

		updatePosition();
		setOpen( true );
	};

	createEffect( (): void => {
		const isOpen: boolean = open();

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
			}, EXIT_MS );
		}
	} );

	createEffect( (): void => {
		if ( !open() ) {
			return;
		}

		const handlePointerDown = ( e: MouseEvent ): void => {
			const target: Node | null = e.target as Node | null;

			if ( !target ) {
				return;
			}

			if ( triggerRef?.contains( target ) || menuRef?.contains( target ) ) {
				return;
			}

			closeMenu();
		};

		const handleKeyDown = ( e: KeyboardEvent ): void => {
			if ( e.key === 'Escape' ) {
				e.stopPropagation();
				closeMenu();
			}
		};

		const handleViewportChange = (): void => {
			updatePosition();
		};

		window.addEventListener( 'mousedown', handlePointerDown );
		window.addEventListener( 'keydown', handleKeyDown, true );
		window.addEventListener( 'resize', handleViewportChange );
		window.addEventListener( 'scroll', handleViewportChange, true );

		onCleanup( (): void => {
			window.removeEventListener( 'mousedown', handlePointerDown );
			window.removeEventListener( 'keydown', handleKeyDown, true );
			window.removeEventListener( 'resize', handleViewportChange );
			window.removeEventListener( 'scroll', handleViewportChange, true );
		} );
	} );

	onCleanup( (): void => {
		if ( closeTimer ) {
			clearTimeout( closeTimer );
		}
	} );

	const isSmall = (): boolean => props.size === 'sm';

	return (
		<>
			<button
				ref={ triggerRef }
				type="button"
				title={ props.title }
				onClick={ toggleMenu }
				aria-haspopup="listbox"
				aria-expanded={ open() }
				class={ `flex items-center justify-between gap-2 rounded-xl border transition cursor-pointer select-none ${
					isSmall() ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
				} ${
					open()
						? 'bg-white/[0.08] border-sky-400/50 text-white shadow-[0_0_0_1px_rgba(56,189,248,0.25)]'
						: props.accentClass ?? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.1] text-zinc-100'
				}` }
			>
				<span class="truncate font-medium">
					{ selectedOption()?.label ?? props.placeholder ?? 'Seleccionar…' }
				</span>
				<Show when={ selectedOption()?.badge }>
					<span class="text-[10px] font-mono text-zinc-400 shrink-0">
						{ selectedOption()!.badge }
					</span>
				</Show>
				<ChevronDown
					class={ `w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-150 ${
						open() ? 'rotate-180 text-sky-300' : ''
					}` }
				/>
			</button>

			<Show when={ visible() }>
				<Portal>
					<div
						ref={ menuRef }
						role="listbox"
						style={{
							top			: `${ coords().top }px`,
							left		: `${ coords().left }px`,
							'min-width'	: `${ coords().minWidth }px`,
						}}
						class={ `fixed z-50 glass-surface rounded-xl p-1 shadow-2xl max-h-64 overflow-y-auto ${
							closing() ? 'dialog-panel-exit' : 'dialog-panel-enter'
						}` }
					>
						<For each={ props.options }>
							{ ( opt: SelectOption ): JSX.Element => {
								const isSelected = (): boolean => opt.value === props.value;
								return (
									<button
										type="button"
										role="option"
										aria-selected={ isSelected() }
										onClick={ (): void => {
											props.onChange( opt.value );
											closeMenu();
										} }
										class={ `w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-xs transition cursor-pointer text-left ${
											isSelected()
												? 'bg-sky-500/20 text-sky-100 border border-sky-400/30'
												: 'text-zinc-300 hover:bg-white/[0.07] hover:text-white border border-transparent'
										}` }
									>
										<div class="min-w-0">
											<div class="font-medium truncate">{ opt.label }</div>
											<Show when={ opt.description }>
												<div class="text-[10px] text-zinc-500 truncate mt-0.5">
													{ opt.description }
												</div>
											</Show>
										</div>
										<div class="flex items-center gap-1.5 shrink-0">
											<Show when={ opt.badge }>
												<span class="px-1.5 py-0.5 rounded-md bg-black/40 border border-white/[0.08] text-[9.5px] font-mono text-zinc-400">
													{ opt.badge }
												</span>
											</Show>
											<Check
												class={ `w-3.5 h-3.5 transition ${
													isSelected() ? 'text-sky-300 opacity-100' : 'opacity-0'
												}` }
											/>
										</div>
									</button>
								);
							} }
						</For>
					</div>
				</Portal>
			</Show>
		</>
	);
}
