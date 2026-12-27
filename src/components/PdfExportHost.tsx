import { For, Show, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';
import { Keyboard } from 'lucide-solid';
import SplitKeyboardView from './SplitKeyboardView';
import { keymapStore } from '../store/keymapStore';
import type { Layer, PhysicalKey, TrackballSpec } from '../core/zmk/types';

export interface PdfExportHostProps {
	containerRef	: ( el: HTMLDivElement ) => void;
}

const EMPTY_PRESSED: Set<string> = new Set<string>();
const NOOP_SELECT = ( _keyIndex: number ): void => {};
const BASE_UNIT_SIZE: number = 64;
const MAX_BOARD_WIDTH_PX: number = 1000;
const MAX_BOARD_HEIGHT_PX: number = 540;

export default function PdfExportHost( props: PdfExportHostProps ): JSX.Element {
	const layers = (): Layer[] => keymapStore.project().layers;
	const formattedDate = (): string => new Date().toLocaleDateString( 'es-ES' );

	const boardScale = createMemo( (): number => {
		const layout = keymapStore.currentLayout();
		const keys: PhysicalKey[] = layout.keys;
		let maxX: number = 12;
		let maxY: number = 5;

		for ( const key of keys ) {
			maxX = Math.max( maxX, key.x + ( key.w ?? 1 ) );
			maxY = Math.max( maxY, key.y + ( key.h ?? 1 ) );
		}

		const tb: TrackballSpec | undefined = layout.trackball;

		if ( tb ) {
			maxX = Math.max( maxX, tb.x + tb.radius * 2 + 0.35 );
			maxY = Math.max( maxY, tb.y + tb.radius * 2 + 0.35 );
		}

		const estimatedWidth: number = ( maxX + 0.65 ) * BASE_UNIT_SIZE + 20;
		const estimatedHeight: number = ( maxY + 0.65 ) * BASE_UNIT_SIZE + 20;
		const scaleX: number = MAX_BOARD_WIDTH_PX / estimatedWidth;
		const scaleY: number = MAX_BOARD_HEIGHT_PX / estimatedHeight;
		return Math.min( 1, scaleX, scaleY );
	} );

	const deviceLabel = (): string => {
		const device: string | null = keymapStore.studioDeviceName();
		return device ? `Global Mapper Keyboard · ZMK · ${ device }` : 'Global Mapper Keyboard · ZMK';
	};

	return (
		<div
			ref={ props.containerRef }
			aria-hidden="true"
			style={{
				position		: 'fixed',
				left			: '-10000px',
				top				: '0px',
				'pointer-events': 'none',
				'z-index'		: '-1',
			}}
		>
			<For each={ layers() }>
				{ ( layer: Layer, idx ): JSX.Element => (
					<div
						data-pdf-layer-page="true"
						class="studio-bg relative flex flex-col justify-between p-10 overflow-hidden"
						style={{
							width				: '1122px',
							height				: '794px',
							'background-color'	: '#07080b',
						}}
					>
						{/* Glow radial sutil del color de la capa */}
						<div
							class="pointer-events-none absolute inset-0"
							style={{
								background	: `radial-gradient(ellipse 62% 52% at 50% 52%, ${ layer.color }18 0%, transparent 72%)`,
							}}
						/>

						{/* Cabecera de la hoja */}
						<div class="relative z-10 flex items-center justify-between gap-4">
							<div class="flex items-center gap-3.5 min-w-0">
								<span
									class="w-4 h-4 rounded-full shrink-0"
									style={{
										'background-color'	: layer.color,
										'box-shadow'		: `0 0 14px ${ layer.color }`,
									}}
								/>
								<h1 class="text-2xl font-semibold tracking-tight text-zinc-100 truncate">
									{ layer.name }
								</h1>
								<span class="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-xs font-mono text-zinc-300 shrink-0">
									{ layer.bindings.length } teclas
								</span>
							</div>

							<div class="flex items-center gap-2 shrink-0">
								<span class="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.09] text-xs font-medium text-zinc-200">
									{ keymapStore.currentLayout().name }
								</span>
								<span class="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.09] text-xs font-mono text-zinc-300">
									{ keymapStore.project().keymapLocale }
								</span>
								<span
									class="px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold"
									style={{
										color			: layer.color,
										'border-color'	: `${ layer.color }55`,
										'background'	: `${ layer.color }18`,
									}}
								>
									Capa { idx() + 1 } / { layers().length }
								</span>
								<div class="flex items-center gap-1.5 pl-2 ml-1 border-l border-white/[0.1] text-zinc-400">
									<Keyboard class="w-4 h-4 text-sky-300" />
									<span class="text-xs font-semibold text-zinc-200">Global Mapper Keyboard</span>
								</div>
							</div>
						</div>

						{/* Tarjeta oscura central estilo vista "Todas" */}
						<div
							class="relative z-10 flex-1 my-6 rounded-2xl flex items-center justify-center overflow-hidden"
							style={{
								background		: 'linear-gradient(180deg, rgba(18, 20, 27, 0.96) 0%, rgba(11, 13, 18, 0.98) 100%)',
								border			: `1px solid ${ layer.color }44`,
								'box-shadow'	: `0 0 40px -18px ${ layer.color }66, inset 0 1px 0 rgba(255, 255, 255, 0.08)`,
							}}
						>
							<div
								style={{
									transform			: `scale(${ boardScale() })`,
									'transform-origin'	: 'center center',
								}}
							>
								<SplitKeyboardView
									layer={ layer }
									layerIndex={ idx() }
									unitSize={ BASE_UNIT_SIZE }
									showGlow={ false }
									idPrefix="pdf"
									interactive={ false }
									pressedCodes={ EMPTY_PRESSED }
									onSelectKey={ NOOP_SELECT }
								/>
							</div>
						</div>

						{/* Pie de página discreto */}
						<div class="relative z-10 flex items-center justify-between text-xs font-mono text-zinc-500">
							<div class="flex items-center gap-2">
								<span>{ deviceLabel() }</span>
								<Show when={ keymapStore.currentLayout().trackball }>
									<span>· Trackball { keymapStore.project().mirrored ? 'Espejado' : 'Estándar' }</span>
								</Show>
							</div>
							<span>{ formattedDate() }</span>
						</div>
					</div>
				) }
			</For>
		</div>
	);
}
