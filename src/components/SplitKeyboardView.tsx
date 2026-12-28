import { For, Show, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';
import KeyCap from './KeyCap';
import { keymapStore } from '../store/keymapStore';
import { doesBindingMatchPressedCodes } from '../core/zmk/keycodes';
import { findLayerActivators, type LayerActivatorInfo } from '../core/zmk/layerActivators';
import type { KeyBinding, Layer, PhysicalKey, TrackballSpec } from '../core/zmk/types';

export interface SplitKeyboardViewProps {
	layer			: Layer;
	layerIndex		: number;
	unitSize		: number;
	showGlow?		: boolean;
	idPrefix?		: string;
	interactive?	: boolean;
	pressedCodes	: Set<string>;
	onSelectKey		: ( keyIndex: number ) => void;
}

export default function SplitKeyboardView( props: SplitKeyboardViewProps ): JSX.Element {
	const layout = keymapStore.currentLayout;
	const unit = (): number => props.unitSize;
	const pad = (): number => Math.round( unit() * 0.23 );
	const margin = (): number => ( props.showGlow ? 18 : 10 );

	const canvasMetrics = createMemo( (): { width: number; height: number } => {
		const keys: PhysicalKey[] = layout().keys;
		const u: number = unit();
		let maxX: number = 12;
		let maxY: number = 5;

		for ( const key of keys ) {
			maxX = Math.max( maxX, key.x + ( key.w ?? 1 ) );
			maxY = Math.max( maxY, key.y + ( key.h ?? 1 ) );
		}

		const tb: TrackballSpec | undefined = layout().trackball;

		if ( tb ) {
			maxX = Math.max( maxX, tb.x + tb.radius * 2 + 0.35 );
			maxY = Math.max( maxY, tb.y + tb.radius * 2 + 0.35 );
		}

		return {
			width	: ( maxX + 0.65 ) * u,
			height	: ( maxY + 0.65 ) * u,
		};
	});

	const keyTransformAttr = ( k: PhysicalKey ): string | undefined => {
		if ( !k.r ) {
			return undefined;
		}

		const u: number = unit();
		const w: number = ( k.w ?? 1 ) * u - 5;
		const h: number = ( k.h ?? 1 ) * u - 5;
		const cx: number = k.x * u + w / 2;
		const cy: number = k.y * u + h / 2;
		return `rotate(${ k.r } ${ cx } ${ cy })`;
	};

	const trackballEffectiveSide = (): 'left' | 'right' => {
		const tb: TrackballSpec | undefined = layout().trackball;
		const base: 'left' | 'right' = tb?.side ?? 'left';
		return keymapStore.project().mirrored
			? ( base === 'left' ? 'right' : 'left' )
			: base;
	};

	const trackballPosition = createMemo( (): { x: number; y: number; r: number } | null => {
		const tb: TrackballSpec | undefined = layout().trackball;

		if ( !tb ) {
			return null;
		}

		const u: number = unit();
		const mirrored: boolean = keymapStore.project().mirrored;
		const totalUnits: number = canvasMetrics().width / u;
		const x: number = mirrored ? totalUnits - tb.x - tb.radius * 2 : tb.x;

		return {
			x	: x * u,
			y	: tb.y * u,
			r	: tb.radius * u,
		};
	});

	const getBindingForKey = ( index: number ): KeyBinding => {
		return props.layer.bindings[ index ] ?? { type: 'none' };
	};

	const layerActivators = createMemo( (): Map<number, LayerActivatorInfo> => {
		const proj = keymapStore.project();
		return findLayerActivators(
			proj.layers,
			props.layerIndex,
			`${ proj.preamble }\n${ proj.postamble }`,
		);
	} );

	const gradId = (): string => `${ props.idPrefix ?? 'kbd' }-chassisGrad-${ props.layerIndex }`;
	const shadowId = (): string => `${ props.idPrefix ?? 'kbd' }-chassisShadow-${ props.layerIndex }`;

	return (
		<div class="relative z-10 max-w-full overflow-visible flex justify-center">
			<div
				class="relative shrink-0"
				style={{
					width	: `${ canvasMetrics().width + margin() * 2 }px`,
					height	: `${ canvasMetrics().height + margin() * 2 }px`,
				}}
			>
				<div
					class="absolute inset-0"
					style={{
						transform	: `translate(${ margin() }px, ${ margin() }px)`,
					}}
				>
					{/* Carcasa SVG orgánica contorneada */}
					<svg
						class="pointer-events-none absolute inset-0 overflow-visible"
						width={ canvasMetrics().width }
						height={ canvasMetrics().height }
						viewBox={ `0 0 ${ canvasMetrics().width } ${ canvasMetrics().height }` }
					>
						<defs>
							<linearGradient id={ gradId() } x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stop-color="#1a1d26" />
								<stop offset="100%" stop-color="#0b0d12" />
							</linearGradient>
							<filter id={ shadowId() } x="-25%" y="-25%" width="150%" height="160%">
								<feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000000" flood-opacity="0.7" />
							</filter>
						</defs>

						<Show when={ props.showGlow }>
							<g class="chassis-glow-aura">
								<For each={ layout().keys }>
									{ ( k: PhysicalKey ): JSX.Element => (
										<rect
											x={ k.x * unit() - pad() - 2 }
											y={ k.y * unit() - pad() - 2 }
											width={ ( k.w ?? 1 ) * unit() - 5 + ( pad() + 2 ) * 2 }
											height={ ( k.h ?? 1 ) * unit() - 5 + ( pad() + 2 ) * 2 }
											rx={ Math.max( 10, unit() * 0.3 ) }
											transform={ keyTransformAttr( k ) }
											fill="#38bdf8"
										/>
									) }
								</For>
								<Show when={ trackballPosition() }>
									{ ( tb ): JSX.Element => (
										<circle
											cx={ tb().x + tb().r }
											cy={ tb().y + tb().r }
											r={ tb().r + pad() + 4 }
											fill="#38bdf8"
										/>
									) }
								</Show>
							</g>
						</Show>

						<g filter={ `url(#${ shadowId() })` }>
							<For each={ layout().keys }>
								{ ( k: PhysicalKey ): JSX.Element => (
									<rect
										x={ k.x * unit() - pad() - 1.5 }
										y={ k.y * unit() - pad() - 1.5 }
										width={ ( k.w ?? 1 ) * unit() - 5 + ( pad() + 1.5 ) * 2 }
										height={ ( k.h ?? 1 ) * unit() - 5 + ( pad() + 1.5 ) * 2 }
										rx={ Math.max( 10, unit() * 0.3 ) }
										transform={ keyTransformAttr( k ) }
										fill="rgba(255, 255, 255, 0.085)"
									/>
								) }
							</For>
							<Show when={ trackballPosition() }>
								{ ( tb ): JSX.Element => (
									<circle
										cx={ tb().x + tb().r }
										cy={ tb().y + tb().r }
										r={ tb().r + pad() + 3 }
										fill="rgba(255, 255, 255, 0.085)"
									/>
								) }
							</Show>
						</g>

						<g>
							<For each={ layout().keys }>
								{ ( k: PhysicalKey ): JSX.Element => (
									<rect
										x={ k.x * unit() - pad() }
										y={ k.y * unit() - pad() }
										width={ ( k.w ?? 1 ) * unit() - 5 + pad() * 2 }
										height={ ( k.h ?? 1 ) * unit() - 5 + pad() * 2 }
										rx={ Math.max( 9, unit() * 0.27 ) }
										transform={ keyTransformAttr( k ) }
										fill={ `url(#${ gradId() })` }
									/>
								) }
							</For>
							<Show when={ trackballPosition() }>
								{ ( tb ): JSX.Element => (
									<circle
										cx={ tb().x + tb().r }
										cy={ tb().y + tb().r }
										r={ tb().r + pad() + 1.5 }
										fill={ `url(#${ gradId() })` }
									/>
								) }
							</Show>
						</g>
					</svg>

					{/* Trackball realista */}
					<Show when={ trackballPosition() }>
						{ ( tb ): JSX.Element => (
							<div
								style={{
									left	: `${ tb().x - 4 }px`,
									top		: `${ tb().y - 4 }px`,
									width	: `${ tb().r * 2 + 8 }px`,
									height	: `${ tb().r * 2 + 8 }px`,
								}}
								title={ `Trackball (${ trackballEffectiveSide() === 'left' ? 'Izquierda' : 'Derecha' })` }
								class="trackball-socket absolute rounded-full flex items-center justify-center pointer-events-none z-20"
							>
								<div
									style={{
										width	: `${ tb().r * 2 - 4 }px`,
										height	: `${ tb().r * 2 - 4 }px`,
									}}
									class="trackball-sphere rounded-full flex items-end justify-center pb-1.5"
								>
									<Show when={ unit() >= 48 }>
										<span class="text-[8px] uppercase tracking-[0.2em] text-amber-100/40 font-mono">
											TB
										</span>
									</Show>
								</div>
							</div>
						) }
					</Show>

					<For each={ layout().keys }>
						{ ( key: PhysicalKey ): JSX.Element => (
							<KeyCap
								physicalKey={ key }
								binding={ getBindingForKey( key.index ) }
								layerIndex={ props.layerIndex }
								interactive={ props.interactive ?? true }
								activator={ layerActivators().get( key.index ) }
								layerColor={ props.layer.color }
								isSelected={
									( props.interactive ?? true ) &&
									keymapStore.selectedLayerIndex() === props.layerIndex &&
									keymapStore.selectedKeyIndex() === key.index
								}
								isPressed={
									( props.interactive ?? true ) &&
									doesBindingMatchPressedCodes( getBindingForKey( key.index ), props.pressedCodes )
								}
								unitSize={ unit() }
								onSelect={ (): void => props.onSelectKey( key.index ) }
							/>
						) }
					</For>
				</div>
			</div>
		</div>
	);
}
