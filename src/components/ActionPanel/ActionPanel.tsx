import { For, Match, Show, Switch, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import {
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	Keyboard,
	Layers,
	Monitor,
	MousePointer2,
	Volume2,
	Wand2,
	Wrench,
} from 'lucide-solid';
import { keymapStore, type ActionTabId } from '../../store/keymapStore';
import { HOLD_MODIFIER_OPTIONS } from '../../core/zmk/keycodes';
import type { AssignMode, Layer, ModifierCode } from '../../core/zmk/types';
import VirtualKeyboard from './VirtualKeyboard';
import LayersTab from './LayersTab';
import MouseTab from './MouseTab';
import MediaSystemTab from './MediaSystemTab';
import SystemTab from './SystemTab';
import MacrosTab from './MacrosTab';
import CustomTab from './CustomTab';
import Select from '../Select';

interface TabDef {
	id		: ActionTabId;
	label	: string;
	icon	: () => JSX.Element;
}

interface ModPillDef {
	code	: ModifierCode;
	label	: string;
	hint	: string;
}

const TABS: TabDef[] = [
	{ id: 'standard', label: 'Teclado Standard', icon: (): JSX.Element => <Keyboard class="w-3.5 h-3.5" /> },
	{ id: 'layers', label: 'Capas', icon: (): JSX.Element => <Layers class="w-3.5 h-3.5" /> },
	{ id: 'mouse', label: 'Mouse y Trackball', icon: (): JSX.Element => <MousePointer2 class="w-3.5 h-3.5" /> },
	{ id: 'media', label: 'Media & Bluetooth', icon: (): JSX.Element => <Volume2 class="w-3.5 h-3.5" /> },
	{ id: 'system', label: 'Sistema', icon: (): JSX.Element => <Monitor class="w-3.5 h-3.5" /> },
	{ id: 'macros', label: 'Macros', icon: (): JSX.Element => <Wand2 class="w-3.5 h-3.5" /> },
	{ id: 'custom', label: 'Custom', icon: (): JSX.Element => <Wrench class="w-3.5 h-3.5" /> },
];

const DESCRIPTIVE_MODIFIERS: ModPillDef[] = [
	{ code: 'LC', label: 'Ctrl', hint: 'Control izquierdo — ej. Ctrl + C, Ctrl + Tab' },
	{ code: 'LS', label: 'Shift', hint: 'Mayúsculas / Shift — ej. Win + Shift + ←' },
	{ code: 'LA', label: 'Alt', hint: 'Alt izquierdo — ej. Alt + Tab, Alt + F4' },
	{ code: 'LG', label: 'Win', hint: 'Windows / Cmd — ej. Win + D, Win + E' },
	{ code: 'RA', label: 'AltGr', hint: 'Alt derecho — símbolos @, €, acentos' },
];

export default function ActionPanel(): JSX.Element {
	const [ collapsed, setCollapsed ] = createSignal<boolean>( false );
	let lastWheelSwitch: number = 0;

	const stepTab = ( delta: number ): void => {
		const currentIdx: number = TABS.findIndex( ( t: TabDef ): boolean => t.id === keymapStore.activeTab() );
		const nextIdx: number = ( currentIdx + delta + TABS.length ) % TABS.length;
		keymapStore.setActiveTab( TABS[ nextIdx ].id );
		setCollapsed( false );
	};

	const handleHorizontalWheel = ( e: WheelEvent ): void => {
		const horizontalDelta: number = e.shiftKey && Math.abs( e.deltaY ) > Math.abs( e.deltaX )
			? e.deltaY
			: e.deltaX;

		if ( Math.abs( horizontalDelta ) < 18 ) {
			return;
		}

		if ( !e.shiftKey && Math.abs( e.deltaX ) <= Math.abs( e.deltaY ) ) {
			return;
		}

		const now: number = Date.now();

		if ( now - lastWheelSwitch < 280 ) {
			e.preventDefault();
			return;
		}

		e.preventDefault();
		lastWheelSwitch = now;
		stepTab( horizontalDelta > 0 ? 1 : -1 );
	};

	const activeModPreview = (): string => {
		const mods: ModifierCode[] = keymapStore.activeModifiers();

		if ( mods.length === 0 ) {
			return '';
		}

		const labels: string[] = mods.map( ( code: ModifierCode ): string => {
			const found: ModPillDef | undefined = DESCRIPTIVE_MODIFIERS.find( ( m: ModPillDef ): boolean => m.code === code );
			return found ? found.label : code;
		} );

		return `${ labels.join( ' + ' ) } + [tecla]`;
	};

	return (
		<section
			onWheel={ handleHorizontalWheel }
			class={ `mx-3 mb-3 rounded-2xl glass-surface shrink-0 flex flex-col overflow-hidden z-10 transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
				collapsed() ? 'h-[48px]' : 'h-[356px] max-h-[48vh]'
			}` }
		>
			{/* Barra de pestañas tipo carrusel */}
			<div class="border-b border-white/[0.07] px-3 h-[48px] shrink-0 flex items-center justify-between gap-2 overflow-x-auto bg-black/25">
				<div class="flex items-center gap-1">
					<button
						type="button"
						onClick={ (): void => stepTab( -1 ) }
						title="Pestaña anterior (o desliza hacia la izquierda)"
						class="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition cursor-pointer shrink-0"
					>
						<ChevronLeft class="w-3.5 h-3.5" />
					</button>

					<For each={ TABS }>
						{ ( tab: TabDef ): JSX.Element => {
							const active = (): boolean => keymapStore.activeTab() === tab.id;
							return (
								<button
									type="button"
									onClick={ (): void => {
										keymapStore.setActiveTab( tab.id );
										setCollapsed( false );
									} }
									class={ `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer whitespace-nowrap border ${
										active()
											? 'border-sky-400/35 text-sky-200 bg-sky-500/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
											: 'border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
									}` }
								>
									{ tab.icon() }
									<span>{ tab.label }</span>
									<Show when={ tab.id === 'custom' && keymapStore.project().customBehaviors.length > 0 }>
										<span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
											{ keymapStore.project().customBehaviors.length }
										</span>
									</Show>
								</button>
							);
						} }
					</For>

					<button
						type="button"
						onClick={ (): void => stepTab( 1 ) }
						title="Siguiente pestaña (o desliza hacia la derecha)"
						class="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-300 hover:text-white transition cursor-pointer shrink-0"
					>
						<ChevronRight class="w-3.5 h-3.5" />
					</button>
				</div>

				{/* Toggle Auto-avance + botón plegar/desplegar drawer */}
				<div class="flex items-center gap-1.5 shrink-0">
					<label class="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer shrink-0 select-none transition">
						<input
							type="checkbox"
							checked={ keymapStore.autoAdvance() }
							onChange={ ( e ): void => {
								keymapStore.setAutoAdvance( e.currentTarget.checked );
							} }
							class="accent-sky-400 rounded cursor-pointer"
						/>
						<span class="hidden sm:inline font-medium">Auto-avance</span>
					</label>

					<button
						type="button"
						onClick={ (): void => {
							setCollapsed( !collapsed() );
						} }
						title={ collapsed() ? 'Desplegar panel inferior' : 'Ocultar panel inferior' }
						aria-label={ collapsed() ? 'Desplegar panel inferior' : 'Ocultar panel inferior' }
						aria-expanded={ !collapsed() }
						class="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] text-zinc-300 hover:text-white transition cursor-pointer shrink-0"
					>
						<ChevronDown
							class={ `w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
								collapsed() ? 'rotate-180 text-sky-300' : ''
							}` }
						/>
					</button>
				</div>
			</div>

			{/* Cuerpo animado del drawer */}
			<div
				class={ `flex-1 min-h-0 flex flex-col transition-opacity duration-200 ${
					collapsed() ? 'opacity-0 pointer-events-none' : 'opacity-100'
				}` }
			>

			{/* Controles Tap/Hold y Modificadores descriptivos */}
			<Show when={ keymapStore.activeTab() === 'standard' }>
				<div class="px-4 py-2 border-b border-white/[0.06] bg-white/[0.015] flex flex-wrap items-center justify-between gap-2 text-xs">
					<div class="flex flex-wrap items-center gap-2">
						<span class="text-zinc-500 text-[11px] uppercase tracking-wider font-mono">Modo</span>
						<div class="flex items-center bg-black/40 border border-white/[0.08] rounded-xl p-0.5">
							<For
								each={ [
									{ id: 'kp', label: 'Tap (&kp)' },
									{ id: 'mt', label: 'Mod-Tap (&mt)' },
									{ id: 'lt', label: 'Layer-Tap (&lt)' },
								] as { id: AssignMode; label: string }[] }
							>
								{ ( item ): JSX.Element => (
									<button
										type="button"
										onClick={ (): void => {
											keymapStore.setAssignMode( item.id );
										} }
										class={ `px-2.5 py-1 rounded-[9px] text-[11px] font-medium transition cursor-pointer ${
											keymapStore.assignMode() === item.id
												? 'bg-sky-400 text-zinc-950 font-semibold shadow-sm'
												: 'text-zinc-400 hover:text-zinc-200'
										}` }
									>
										{ item.label }
									</button>
								) }
							</For>
						</div>

						<Show when={ keymapStore.assignMode() === 'mt' }>
							<div class="flex items-center gap-1.5 text-zinc-400">
								<span>Hold:</span>
								<Select
									size="sm"
									value={ keymapStore.mtHoldMod() }
									options={ HOLD_MODIFIER_OPTIONS.map( ( mod ) => ({
										value	: mod.code,
										label	: mod.label,
										badge	: mod.short,
									}) ) }
									onChange={ ( val: string ): void => {
										keymapStore.setMtHoldMod( val );
									} }
									accentClass="bg-black/40 border-indigo-400/35 text-indigo-200 hover:bg-indigo-500/15"
								/>
							</div>
						</Show>

						<Show when={ keymapStore.assignMode() === 'lt' }>
							<div class="flex items-center gap-1.5 text-zinc-400">
								<span>Capa Hold:</span>
								<Select
									size="sm"
									value={ String( keymapStore.ltHoldLayer() ) }
									options={ keymapStore.project().layers.map( ( layer: Layer, idx: number ) => ({
										value	: String( idx ),
										label	: layer.name,
									}) ) }
									onChange={ ( val: string ): void => {
										keymapStore.setLtHoldLayer( Number( val ) );
									} }
									accentClass="bg-black/40 border-sky-400/35 text-sky-200 hover:bg-sky-500/15"
								/>
							</div>
						</Show>
					</div>

					{/* Pills Modificadores descriptivos */}
					<Show when={ keymapStore.assignMode() === 'kp' }>
						<div class="flex flex-wrap items-center gap-1.5">
							<span
								class="text-zinc-500 text-[11px] uppercase tracking-wider font-mono mr-0.5"
								title="Combina una o varias teclas modificadoras con la siguiente tecla que pulses"
							>
								Combinar con
							</span>
							<For each={ DESCRIPTIVE_MODIFIERS }>
								{ ( mod: ModPillDef ): JSX.Element => {
									const isOn = (): boolean => keymapStore.activeModifiers().includes( mod.code );
									return (
										<button
											type="button"
											onClick={ (): void => keymapStore.toggleModifier( mod.code ) }
											title={ mod.hint }
											class={ `flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer ${
												isOn()
													? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-100 shadow-[0_0_12px_-3px_rgba(129,140,248,0.65)]'
													: 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:text-white hover:border-white/[0.16]'
											}` }
										>
											<span
												class={ `w-1.5 h-1.5 rounded-full transition ${
													isOn() ? 'bg-indigo-300 shadow-[0_0_6px_#a5b4fc]' : 'bg-zinc-700'
												}` }
											/>
											<span class="font-medium">{ mod.label }</span>
											<code class="text-[9.5px] font-mono opacity-60">{ mod.code }</code>
										</button>
									);
								} }
							</For>
							<Show when={ keymapStore.activeModifiers().length > 0 }>
								<span class="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 font-mono text-[10px]">
									{ activeModPreview() }
								</span>
								<button
									type="button"
									onClick={ (): void => {
										keymapStore.setActiveModifiers( [] );
									} }
									class="text-[11px] text-zinc-400 hover:text-white underline ml-0.5 cursor-pointer"
								>
									Limpiar
								</button>
							</Show>
						</div>
					</Show>
				</div>
			</Show>

			{/* Contenido */}
			<div class="p-4 overflow-auto flex-1">
				<Switch>
					<Match when={ keymapStore.activeTab() === 'standard' }>
						<VirtualKeyboard />
					</Match>
					<Match when={ keymapStore.activeTab() === 'layers' }>
						<LayersTab />
					</Match>
					<Match when={ keymapStore.activeTab() === 'mouse' }>
						<MouseTab />
					</Match>
					<Match when={ keymapStore.activeTab() === 'media' }>
						<MediaSystemTab />
					</Match>
					<Match when={ keymapStore.activeTab() === 'system' }>
						<SystemTab />
					</Match>
					<Match when={ keymapStore.activeTab() === 'macros' }>
						<MacrosTab />
					</Match>
					<Match when={ keymapStore.activeTab() === 'custom' }>
						<CustomTab />
					</Match>
				</Switch>
			</div>
			</div>
		</section>
	);
}
