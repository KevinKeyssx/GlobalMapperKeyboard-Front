import { Show, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import type { BindingDisplay, KeyBinding, PhysicalKey } from '../core/zmk/types';
import { formatBindingDisplay } from '../core/zmk/keycodes';
import type { LayerActivatorInfo } from '../core/zmk/layerActivators';
import { keymapStore } from '../store/keymapStore';
import { dragStore } from '../store/dragStore';
import ActionIcon from './ActionIcon';

interface KeyCapProps {
	physicalKey		: PhysicalKey;
	binding			: KeyBinding;
	layerIndex		: number;
	interactive?	: boolean;
	activator?		: LayerActivatorInfo;
	layerColor?		: string;
	isSelected		: boolean;
	isPressed?		: boolean;
	unitSize		: number;
	onSelect		: () => void;
}

const CATEGORY_STYLES: Record<BindingDisplay[ 'category' ], string> = {
	normal		: 'bg-gradient-to-b from-[#262a34] to-[#171a22] border-white/[0.11] text-zinc-100 hover:border-white/[0.25]',
	mod			: 'bg-gradient-to-b from-[#2c2a54] to-[#191834] border-indigo-400/35 text-indigo-100 hover:border-indigo-300/60',
	shortcut	: 'bg-gradient-to-b from-[#1a3a4a] to-[#0f2230] border-teal-400/40 text-teal-100 hover:border-teal-300/70',
	layer		: 'bg-gradient-to-b from-[#173348] to-[#0f2030] border-sky-400/35 text-sky-100 hover:border-sky-300/60',
	mouse		: 'bg-gradient-to-b from-[#452616] to-[#28150c] border-orange-400/35 text-orange-100 hover:border-orange-300/60',
	media		: 'bg-gradient-to-b from-[#441d34] to-[#28111e] border-pink-400/35 text-pink-100 hover:border-pink-300/60',
	bt			: 'bg-gradient-to-b from-[#133b44] to-[#0b2329] border-cyan-400/35 text-cyan-100 hover:border-cyan-300/60',
	system		: 'bg-gradient-to-b from-[#471c25] to-[#291015] border-rose-400/40 text-rose-100 hover:border-rose-300/60',
	trans		: 'bg-[#101218]/70 border-dashed border-white/[0.1] text-zinc-500 hover:border-white/[0.22]',
	none		: 'bg-[#0b0d12]/80 border-white/[0.05] text-zinc-700 hover:border-white/[0.14]',
	custom		: 'bg-gradient-to-b from-[#143a30] to-[#0c231d] border-emerald-400/35 text-emerald-100 hover:border-emerald-300/60',
};

const ICON_COLORS: Record<BindingDisplay[ 'category' ], string> = {
	normal		: 'text-zinc-200',
	mod			: 'text-indigo-300',
	shortcut	: 'text-teal-300',
	layer		: 'text-sky-300',
	mouse		: 'text-orange-300',
	media		: 'text-pink-300',
	bt			: 'text-cyan-300',
	system		: 'text-rose-300',
	trans		: 'text-zinc-500',
	none		: 'text-zinc-700',
	custom		: 'text-emerald-300',
};

export default function KeyCap( props: KeyCapProps ): JSX.Element {
	const display = (): BindingDisplay =>
		formatBindingDisplay(
			props.binding,
			keymapStore.project().keymapLocale,
			keymapStore.project().layers,
		);

	const activeColor = (): string => keymapStore.currentLayer()?.color ?? '#38bdf8';
	const accentColor = (): string => props.layerColor ?? activeColor();
	const isEmptyActivator = (): boolean =>
		Boolean( props.activator && ( props.binding.type === 'trans' || props.binding.type === 'none' ) );
	const hasAssignedActivator = (): boolean =>
		Boolean( props.activator && !isEmptyActivator() );

	const widthPx = (): number => ( props.physicalKey.w ?? 1 ) * props.unitSize - 5;
	const heightPx = (): number => ( props.physicalKey.h ?? 1 ) * props.unitSize - 5;
	const leftPx = (): number => props.physicalKey.x * props.unitSize;
	const topPx = (): number => props.physicalKey.y * props.unitSize;

	const buildTransform = (): string | undefined => {
		const parts: string[] = [];

		if ( props.physicalKey.r ) {
			parts.push( `rotate(${ props.physicalKey.r }deg)` );
		}

		if ( props.isPressed ) {
			parts.push( 'translateY(3px)' );
		}

		return parts.length > 0 ? parts.join( ' ' ) : undefined;
	};

	const showCompactIcon = (): boolean => {
		const d: BindingDisplay = display();
		return Boolean( d.icon && d.category !== 'trans' && d.category !== 'none' );
	};

	const isMini = (): boolean => props.unitSize < 46;

	const [ isDragOver, setIsDragOver ] = createSignal<boolean>( false );
	const isInteractive = (): boolean => props.interactive ?? true;
	const isBeingDragged = (): boolean => {
		const d = dragStore.activeDrag();
		return Boolean(
			d &&
			d.kind === 'swap' &&
			d.layerIndex === props.layerIndex &&
			d.keyIndex === props.physicalKey.index,
		);
	};
	const dragOverKind = (): 'swap' | 'binding' | null => {
		if ( !isDragOver() ) {
			return null;
		}

		return dragStore.activeDrag()?.kind ?? 'binding';
	};

	const buildBoxShadow = (): string | undefined => {
		if ( dragOverKind() === 'swap' ) {
			return '0 0 0 2px rgba(245,158,11,0.95), 0 0 24px 2px rgba(245,158,11,0.55), inset 0 1px 10px rgba(245,158,11,0.22), 0 3px 0 rgba(4,5,8,0.95)';
		}

		if ( dragOverKind() === 'binding' ) {
			return '0 0 0 2px rgba(56,189,248,0.95), 0 0 24px 2px rgba(56,189,248,0.55), inset 0 1px 10px rgba(56,189,248,0.22), 0 3px 0 rgba(4,5,8,0.95)';
		}

		if ( props.isPressed ) {
			return '0 0 0 2px rgba(52,211,153,0.9), 0 0 26px 2px rgba(52,211,153,0.55), inset 0 1px 12px rgba(52,211,153,0.28), 0 1px 0 rgba(4,5,8,0.95)';
		}

		if ( props.isSelected ) {
			return `0 0 0 2px ${ accentColor() }aa, 0 0 20px -2px ${ accentColor() }66, 0 3px 0 rgba(4,5,8,0.95)`;
		}

		if ( isEmptyActivator() ) {
			return `0 0 16px -4px ${ accentColor() }88, inset 0 1px 0 rgba(255,255,255,0.22), 0 3px 0 rgba(4,5,8,0.95)`;
		}

		if ( hasAssignedActivator() ) {
			return `0 0 0 1px ${ accentColor() }55, 0 0 14px -4px ${ accentColor() }66, 0 3px 0 rgba(4,5,8,0.95)`;
		}

		return undefined;
	};

	const keyTitle = (): string => {
		const base: string = `Tecla #${ props.physicalKey.index } (${ props.physicalKey.hand === 'left' ? 'Izquierda' : 'Derecha' })`;
		return props.activator ? `${ base } · Activa esta capa (${ props.activator.label })` : base;
	};

	return (
		<button
			type="button"
			draggable={ isInteractive() }
			onClick={ props.onSelect }
			onDragStart={ ( e: DragEvent ): void => {
				if ( isInteractive() ) {
					dragStore.startKeySwapDrag( e, props.layerIndex, props.physicalKey.index );
				}
			} }
			onDragEnd={ (): void => {
				setIsDragOver( false );
				dragStore.endDrag();
			} }
			onDragOver={ ( e: DragEvent ): void => {
				if ( !isInteractive() ) {
					return;
				}

				e.preventDefault();

				if ( e.dataTransfer ) {
					e.dataTransfer.dropEffect = dragStore.activeDrag()?.kind === 'swap' ? 'move' : 'copy';
				}

				setIsDragOver( true );
			} }
			onDragLeave={ (): void => {
				setIsDragOver( false );
			} }
			onDrop={ ( e: DragEvent ): void => {
				if ( !isInteractive() ) {
					return;
				}

				e.preventDefault();
				setIsDragOver( false );
				const payload = dragStore.readDragPayload( e );
				dragStore.endDrag();

				if ( !payload ) {
					return;
				}

				if ( payload.kind === 'swap' ) {
					keymapStore.swapKeys(
						payload.layerIndex,
						payload.keyIndex,
						props.layerIndex,
						props.physicalKey.index,
					);
				} else {
					keymapStore.setSelectedLayerIndex( props.layerIndex );
					keymapStore.setSelectedKeyIndex( props.physicalKey.index );
					keymapStore.assignBindingAt(
						props.layerIndex,
						props.physicalKey.index,
						payload.binding,
						false,
					);
				}
			} }
			style={{
				left			: `${ leftPx() }px`,
				top				: `${ topPx() }px`,
				width			: `${ widthPx() }px`,
				height			: `${ heightPx() }px`,
				transform		: buildTransform(),
				background		: isEmptyActivator()
					? `linear-gradient(180deg, ${ accentColor() }44 0%, ${ accentColor() }1c 100%)`
					: undefined,
				'border-color'	: dragOverKind() === 'swap'
					? '#f59e0b'
					: dragOverKind() === 'binding'
						? '#38bdf8'
						: props.isPressed
							? '#34d399'
							: props.isSelected
								? accentColor()
								: props.activator
									? `${ accentColor() }cc`
									: undefined,
				'box-shadow'	: buildBoxShadow(),
			}}
			class={ `keycap-3d absolute border flex flex-col items-center justify-center ${
				isMini() ? 'p-0.5 rounded-md' : 'p-1'
			} select-none ${ isInteractive() ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer' } overflow-hidden ${
				isEmptyActivator() ? 'text-zinc-50 border-solid' : CATEGORY_STYLES[ display().category ]
			} ${
				isBeingDragged()
					? 'opacity-40 scale-95 z-10'
					: dragOverKind()
						? 'z-30 scale-[1.08]'
						: props.isPressed
							? 'z-30 brightness-125'
							: props.isSelected
								? 'z-20 scale-[1.05]'
								: 'z-10'
			}` }
			title={ keyTitle() }
		>
			<Show when={ isEmptyActivator() || ( display().category !== 'trans' && display().category !== 'none' ) }>
				<span class="keycap-dish pointer-events-none absolute inset-[2px] rounded-[5px]" />
			</Show>

			{/* Indicador LED si la tecla es activadora y además tiene otra asignación */}
			<Show when={ hasAssignedActivator() }>
				<span
					class="absolute top-1 right-1 z-20 w-1.5 h-1.5 rounded-full"
					style={{
						'background-color'	: accentColor(),
						'box-shadow'		: `0 0 6px ${ accentColor() }`,
					}}
				/>
			</Show>

			{/* Índice discreto */}
			<Show when={ !isMini() }>
				<span class="absolute top-1 left-1.5 text-[7.5px] text-white/30 font-mono leading-none z-10">
					{ props.physicalKey.index }
				</span>
			</Show>

			<Show
				when={ isEmptyActivator() }
				fallback={
					<>
						{/* Icono semántico */}
						<Show when={ showCompactIcon() }>
							<span class={ `relative z-10 ${ ICON_COLORS[ display().category ] } ${ isMini() ? '' : 'mb-0.5' }` }>
								<ActionIcon
									id={ display().icon! }
									class={ isMini() ? 'w-3 h-3' : display().badge ? 'w-3.5 h-3.5' : 'w-4 h-4' }
								/>
							</span>
						</Show>

						{/* Acción principal */}
						<span
							class={ `relative z-10 font-semibold leading-tight text-center truncate max-w-[94%] tracking-tight ${
								isMini()
									? ( showCompactIcon() ? 'text-[6.5px]' : display().primary.length > 4 ? 'text-[7px]' : 'text-[8.5px]' )
									: showCompactIcon()
										? 'text-[8.5px]'
										: display().primary.length > 5
											? 'text-[9px]'
											: display().primary.length > 3
												? 'text-[10.5px]'
												: 'text-[12.5px]'
							} ${ display().badge && showCompactIcon() && !isMini() ? '-mt-0.5 mb-2' : '' }` }
						>
							{ display().primary }
						</span>

						{/* Sub-etiqueta secundaria */}
						<Show when={ display().secondary && !showCompactIcon() && !isMini() }>
							<span class="relative z-10 text-[7.5px] text-zinc-400/90 leading-none truncate max-w-[92%] mt-0.5 font-medium">
								{ display().secondary }
							</span>
						</Show>

						{/* Badge inferior */}
						<Show when={ display().badge && !isMini() }>
							<span class="absolute bottom-0.5 right-1 z-10 px-1 py-[1px] rounded bg-black/60 text-[6.8px] font-mono leading-none text-zinc-200 border border-white/[0.12] backdrop-blur-sm">
								{ display().badge }
							</span>
						</Show>
					</>
				}
			>
				<span class="relative z-10" style={{ color: accentColor() }}>
					<ActionIcon
						id={
							props.activator?.mode === 'tap'
								? 'layer-sl'
								: props.activator?.mode === 'toggle'
									? 'layer-tog'
									: props.activator?.mode === 'to'
										? 'layer-to'
										: 'layer-mo'
						}
						class={ isMini() ? 'w-3 h-3' : 'w-3.5 h-3.5' }
					/>
				</span>
				<span
					class={ `relative z-10 font-semibold leading-tight text-center tracking-tight text-zinc-50 ${
						isMini() ? 'text-[6.5px]' : 'text-[8.5px] -mt-0.5 mb-2'
					}` }
				>
					Activa
				</span>
				<Show when={ !isMini() && props.activator }>
					{ ( act ): JSX.Element => (
						<span
							class="absolute bottom-0.5 right-1 z-10 px-1 py-[1px] rounded bg-black/70 text-[6.5px] font-mono leading-none text-zinc-100 border"
							style={{ 'border-color': `${ accentColor() }66` }}
						>
							{ act().label }
						</span>
					) }
				</Show>
			</Show>
		</button>
	);
}
