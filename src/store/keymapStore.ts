import { createEffect, createMemo, createSignal } from 'solid-js';
import type {
	AssignMode,
	KeyBinding,
	KeymapLocale,
	KeymapProject,
	Layer,
	MacroDefinition,
	ModifierCode,
	PhysicalLayout,
	ValidationIssue,
} from '../core/zmk/types';
import { generateKeymap } from '../core/zmk/generator';
import { validateDevicetreeSyntax, validateProject } from '../core/zmk/validator';
import { LAYER_COLOR_PALETTE } from '../core/zmk/parser';
import { studioSession, type StudioTransportType } from '../core/zmk/studioClient';
import { detectLayoutByKeyCount, getLayoutById } from '../layouts';
import { createDefaultPreset } from '../layouts/presets';

export type ActionTabId = 'standard' | 'layers' | 'mouse' | 'media' | 'system' | 'macros' | 'custom';
export type StudioStatus = 'disconnected' | 'connecting' | 'locked' | 'connected';
export type CanvasViewMode = 'single' | 'grid';

const STORAGE_KEY: string = 'zmk-visual-mapper:v1';
const DEVICE_META_KEY: string = 'zmk-visual-mapper:device-meta:v1';
const MAX_HISTORY: number = 50;

interface DeviceLayerMeta {
	name?	: string;
	color?	: string;
}

interface DeviceMetaEntry {
	layoutId?	: string;
	mirrored?	: boolean;
	layers		: Record<number, DeviceLayerMeta>;
}

interface DeviceMetaStore {
	[ deviceName: string ]: DeviceMetaEntry;
}

function loadDeviceMeta(): DeviceMetaStore {
	try {
		const raw: string | null = localStorage.getItem( DEVICE_META_KEY );

		if ( raw ) {
			return JSON.parse( raw ) as DeviceMetaStore;
		}
	} catch {
		// Ignorar datos corruptos
	}

	return {};
}

function saveDeviceMetaPatch( deviceName: string, patch: { layoutId?: string; mirrored?: boolean } ): void {
	if ( !deviceName ) {
		return;
	}

	try {
		const all: DeviceMetaStore = loadDeviceMeta();
		const entry: DeviceMetaEntry = all[ deviceName ] ?? { layers: {} };
		all[ deviceName ] = {
			...entry,
			...patch,
		};
		localStorage.setItem( DEVICE_META_KEY, JSON.stringify( all ) );
	} catch {
		// Ignorar errores de cuota
	}
}

function saveDeviceLayerMeta( deviceName: string, layerIndex: number, meta: DeviceLayerMeta ): void {
	if ( !deviceName ) {
		return;
	}

	try {
		const all: DeviceMetaStore = loadDeviceMeta();
		const entry = all[ deviceName ] ?? { layers: {} };
		entry.layers[ layerIndex ] = {
			...entry.layers[ layerIndex ],
			...meta,
		};
		all[ deviceName ] = entry;
		localStorage.setItem( DEVICE_META_KEY, JSON.stringify( all ) );
	} catch {
		// Ignorar errores de cuota de almacenamiento
	}
}

function cloneProject( project: KeymapProject ): KeymapProject {
	return JSON.parse( JSON.stringify( project ) ) as KeymapProject;
}

function loadInitialProject(): KeymapProject {
	try {
		const raw: string | null = localStorage.getItem( STORAGE_KEY );

		if ( raw ) {
			const parsed = JSON.parse( raw ) as KeymapProject;

			if ( parsed && Array.isArray( parsed.layers ) && parsed.layers.length > 0 ) {
				return parsed;
			}
		}
	} catch {
		// Ignorar datos corruptos en localStorage y cargar preset
	}

	return createDefaultPreset();
}

const [ project, setProject ] = createSignal<KeymapProject>( loadInitialProject() );
const [ past, setPast ] = createSignal<KeymapProject[]>( [] );
const [ future, setFuture ] = createSignal<KeymapProject[]>( [] );

const [ selectedLayerIndex, setSelectedLayerIndex ] = createSignal<number>( 0 );
const [ selectedKeyIndex, setSelectedKeyIndex ] = createSignal<number>( 0 );
const [ assignMode, setAssignMode ] = createSignal<AssignMode>( 'kp' );
const [ mtHoldMod, setMtHoldMod ] = createSignal<string>( 'LSHFT' );
const [ ltHoldLayer, setLtHoldLayer ] = createSignal<number>( 1 );
const [ activeModifiers, setActiveModifiers ] = createSignal<ModifierCode[]>( [] );
const [ activeTab, setActiveTab ] = createSignal<ActionTabId>( 'standard' );
const [ autoAdvance, setAutoAdvance ] = createSignal<boolean>( true );
const [ drawerOpen, setDrawerOpen ] = createSignal<boolean>( false );
const [ importModalOpen, setImportModalOpen ] = createSignal<boolean>( false );
const [ viewMode, setViewMode ] = createSignal<CanvasViewMode>( 'single' );
const [ toastMessage, setToastMessage ] = createSignal<string | null>( null );

// Estado ZMK Studio (Live USB / Bluetooth BLE)
const [ studioStatus, setStudioStatus ] = createSignal<StudioStatus>( 'disconnected' );
const [ studioTransport, setStudioTransport ] = createSignal<StudioTransportType | null>( null );
const [ studioDeviceName, setStudioDeviceName ] = createSignal<string>( '' );
const [ studioUnsavedChanges, setStudioUnsavedChanges ] = createSignal<boolean>( false );
const [ studioError, setStudioError ] = createSignal<string | null>( null );
const [ studioPhysicalLayout, setStudioPhysicalLayout ] = createSignal<PhysicalLayout | null>( null );
const [ studioVisualLayoutId, setStudioVisualLayoutIdSignal ] = createSignal<string>( 'studio-raw' );

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function showToast( message: string ): void {
	setToastMessage( message );

	if ( toastTimer ) {
		clearTimeout( toastTimer );
	}

	toastTimer = setTimeout( (): void => {
		setToastMessage( null );
	}, 2800 );
}

// Autoguardado con debounce en localStorage (solo en modo offline)
createEffect( (): void => {
	const snapshot: KeymapProject = project();
	const isLive: boolean = studioStatus() === 'connected';

	if ( isLive ) {
		return;
	}

	if ( saveTimer ) {
		clearTimeout( saveTimer );
	}

	saveTimer = setTimeout( (): void => {
		try {
			localStorage.setItem( STORAGE_KEY, JSON.stringify( snapshot ) );
		} catch {
			// Ignorar errores de cuota de almacenamiento
		}
	}, 250 );
});

function commitProjectChange( updater: ( draft: KeymapProject ) => void ): void {
	const current: KeymapProject = project();
	const next: KeymapProject = cloneProject( current );
	updater( next );

	setPast( ( prev: KeymapProject[] ): KeymapProject[] => {
		const updated: KeymapProject[] = [ ...prev, cloneProject( current ) ];
		return updated.length > MAX_HISTORY ? updated.slice( updated.length - MAX_HISTORY ) : updated;
	});
	setFuture( [] );
	setProject( next );
}

const currentLayout = createMemo<PhysicalLayout>( (): PhysicalLayout => {
	if ( studioStatus() === 'connected' ) {
		const visualId: string = studioVisualLayoutId();
		const liveLayout: PhysicalLayout | null = studioPhysicalLayout();

		if ( visualId === 'studio-raw' && liveLayout ) {
			return liveLayout;
		}

		if ( visualId !== 'studio-raw' ) {
			return getLayoutById( visualId );
		}

		if ( liveLayout ) {
			return liveLayout;
		}
	}

	return getLayoutById( project().layoutId );
});

const currentLayer = createMemo<Layer>( (): Layer => {
	const layers: Layer[] = project().layers;
	const idx: number = Math.min( Math.max( 0, selectedLayerIndex() ), layers.length - 1 );
	return layers[ idx ];
});

const currentBinding = createMemo<KeyBinding | null>( (): KeyBinding | null => {
	const layer: Layer | undefined = currentLayer();
	if ( !layer ) {
		return null;
	}
	return layer.bindings[ selectedKeyIndex() ] ?? null;
});

const generatedCode = createMemo<string>( (): string => {
	return generateKeymap( project(), currentLayout() );
});

const validationIssues = createMemo<ValidationIssue[]>( (): ValidationIssue[] => {
	const projectIssues: ValidationIssue[] = validateProject( project(), currentLayout() );

	if ( studioStatus() === 'connected' ) {
		return projectIssues;
	}

	const syntaxIssues: ValidationIssue[] = validateDevicetreeSyntax( generatedCode() );
	return [ ...projectIssues, ...syntaxIssues ];
});

const canUndo = createMemo<boolean>( (): boolean => past().length > 0 );
const canRedo = createMemo<boolean>( (): boolean => future().length > 0 );

function undo(): void {
	const history: KeymapProject[] = past();

	if ( history.length === 0 ) {
		return;
	}

	const previous: KeymapProject = history[ history.length - 1 ];
	setPast( history.slice( 0, -1 ) );
	setFuture( ( prev: KeymapProject[] ): KeymapProject[] => [ cloneProject( project() ), ...prev ] );
	setProject( previous );
	showToast( 'Cambio deshecho' );
}

function redo(): void {
	const nextList: KeymapProject[] = future();

	if ( nextList.length === 0 ) {
		return;
	}

	const next: KeymapProject = nextList[ 0 ];
	setFuture( nextList.slice( 1 ) );
	setPast( ( prev: KeymapProject[] ): KeymapProject[] => [ ...prev, cloneProject( project() ) ] );
	setProject( next );
	showToast( 'Cambio rehecho' );
}

function toggleModifier( mod: ModifierCode ): void {
	setActiveModifiers( ( prev: ModifierCode[] ): ModifierCode[] =>
		prev.includes( mod ) ? prev.filter( ( m: ModifierCode ): boolean => m !== mod ) : [ ...prev, mod ],
	);
}

function advanceSelection(): void {
	if ( !autoAdvance() ) {
		return;
	}

	const total: number = currentLayout().keyCount;
	setSelectedKeyIndex( ( prev: number ): number => ( prev + 1 ) % total );
}

function assignBindingAt(
	layerIdx: number,
	keyIdx: number,
	binding: KeyBinding,
	shouldAdvance: boolean = false,
): void {
	if ( studioStatus() === 'connected' ) {
		void ( async (): Promise<void> => {
			try {
				const res = await studioSession.setKeyBinding( layerIdx, keyIdx, binding );

				if ( !res.ok ) {
					if ( res.locked ) {
						setStudioStatus( 'locked' );
					}

					setStudioError( res.error ?? 'Error enviando el cambio al teclado.' );
					showToast( res.error ?? 'No se pudo aplicar en el teclado' );
					return;
				}

				setStudioError( null );
				setStudioUnsavedChanges( true );
				commitProjectChange( ( draft: KeymapProject ): void => {
					const layer: Layer | undefined = draft.layers[ layerIdx ];

					if ( !layer ) {
						return;
					}

					while ( layer.bindings.length <= keyIdx ) {
						layer.bindings.push({ type: 'none' });
					}

					layer.bindings[ keyIdx ] = binding;
				});
				showToast( `Tecla #${ keyIdx } actualizada en vivo` );

				if ( shouldAdvance ) {
					advanceSelection();
				}
			} catch ( err ) {
				const message: string = err instanceof Error ? err.message : 'Error enviando el cambio al teclado.';
				setStudioError( message );
				showToast( message );
			}
		} )();
		return;
	}

	commitProjectChange( ( draft: KeymapProject ): void => {
		const layer: Layer | undefined = draft.layers[ layerIdx ];

		if ( !layer ) {
			return;
		}

		while ( layer.bindings.length <= keyIdx ) {
			layer.bindings.push({ type: 'none' });
		}

		layer.bindings[ keyIdx ] = binding;
	});

	if ( shouldAdvance ) {
		advanceSelection();
	}
}

function assignBinding( binding: KeyBinding, shouldAdvance: boolean = true ): void {
	assignBindingAt( selectedLayerIndex(), selectedKeyIndex(), binding, shouldAdvance );
}

function swapKeys(
	fromLayerIdx: number,
	fromKeyIdx: number,
	toLayerIdx: number,
	toKeyIdx: number,
): void {
	if ( fromLayerIdx === toLayerIdx && fromKeyIdx === toKeyIdx ) {
		return;
	}

	const proj: KeymapProject = project();
	const fromLayer: Layer | undefined = proj.layers[ fromLayerIdx ];
	const toLayer: Layer | undefined = proj.layers[ toLayerIdx ];

	if ( !fromLayer || !toLayer ) {
		return;
	}

	const fromBinding: KeyBinding = fromLayer.bindings[ fromKeyIdx ] ?? { type: 'none' };
	const toBinding: KeyBinding = toLayer.bindings[ toKeyIdx ] ?? { type: 'none' };
	const crossLayer: boolean = fromLayerIdx !== toLayerIdx;

	const applySwapLocal = (): void => {
		commitProjectChange( ( draft: KeymapProject ): void => {
			const draftFrom: Layer | undefined = draft.layers[ fromLayerIdx ];
			const draftTo: Layer | undefined = draft.layers[ toLayerIdx ];

			if ( !draftFrom || !draftTo ) {
				return;
			}

			while ( draftFrom.bindings.length <= fromKeyIdx ) {
				draftFrom.bindings.push({ type: 'none' });
			}

			while ( draftTo.bindings.length <= toKeyIdx ) {
				draftTo.bindings.push({ type: 'none' });
			}

			draftFrom.bindings[ fromKeyIdx ] = toBinding;
			draftTo.bindings[ toKeyIdx ] = fromBinding;
		});

		setSelectedLayerIndex( toLayerIdx );
		setSelectedKeyIndex( toKeyIdx );
	};

	if ( studioStatus() === 'connected' ) {
		void ( async (): Promise<void> => {
			try {
				const res1 = await studioSession.setKeyBinding( fromLayerIdx, fromKeyIdx, toBinding );

				if ( !res1.ok ) {
					if ( res1.locked ) {
						setStudioStatus( 'locked' );
					}

					setStudioError( res1.error ?? 'Error al intercambiar teclas en vivo.' );
					showToast( res1.error ?? 'No se pudo completar el enroque' );
					return;
				}

				const res2 = await studioSession.setKeyBinding( toLayerIdx, toKeyIdx, fromBinding );

				if ( !res2.ok ) {
					if ( res2.locked ) {
						setStudioStatus( 'locked' );
					}

					setStudioError( res2.error ?? 'Error al intercambiar la segunda tecla.' );
					showToast( res2.error ?? 'No se pudo completar el enroque' );
					return;
				}

				setStudioError( null );
				setStudioUnsavedChanges( true );
				applySwapLocal();
				showToast(
					crossLayer
						? `Enroque en vivo: C${ fromLayerIdx } #${ fromKeyIdx } ↔ C${ toLayerIdx } #${ toKeyIdx }`
						: `Enroque en vivo: #${ fromKeyIdx } ↔ #${ toKeyIdx }`,
				);
			} catch ( err ) {
				const message: string = err instanceof Error ? err.message : 'Error al intercambiar teclas.';
				setStudioError( message );
				showToast( message );
			}
		} )();
		return;
	}

	applySwapLocal();
	showToast(
		crossLayer
			? `Enroque: C${ fromLayerIdx } #${ fromKeyIdx } ↔ C${ toLayerIdx } #${ toKeyIdx }`
			: `Enroque: #${ fromKeyIdx } ↔ #${ toKeyIdx }`,
	);
}

function buildVirtualKeyBinding( code: string ): KeyBinding {
	const mode: AssignMode = assignMode();
	const mods: ModifierCode[] = activeModifiers();

	if ( mode === 'kp' ) {
		return {
			type		: 'kp',
			code		: code,
			modifiers	: [ ...mods ],
		};
	}

	if ( mode === 'mt' ) {
		return {
			type	: 'mt',
			hold	: mtHoldMod(),
			tap		: code,
		};
	}

	return {
		type		: 'lt',
		layerIndex	: ltHoldLayer(),
		tap			: code,
	};
}

function assignKeycodeFromVirtualKeyboard( code: string ): void {
	assignBinding( buildVirtualKeyBinding( code ) );
}

async function syncFromStudio(): Promise<void> {
	const data = await studioSession.loadDeviceData();
	const deviceEntry: DeviceMetaEntry | undefined = loadDeviceMeta()[ data.deviceName ];
	const deviceMeta = deviceEntry?.layers ?? {};

	const mergedLayers: Layer[] = data.layers.map( ( layer: Layer, idx: number ): Layer => {
		const saved: DeviceLayerMeta | undefined = deviceMeta[ idx ];
		const isGenericName: boolean = /^(\d+\s*:\s*)?Capa\s+\d+$/i.test( layer.name.trim() );
		const displayName: string = isGenericName && saved?.name
			? `${ idx }: ${ saved.name.replace( /^\d+\s*:\s*/, '' ).trim() }`
			: layer.name;

		return {
			...layer,
			name	: displayName,
			color	: saved?.color ?? layer.color,
		};
	} );

	const activeKeyCount: number = data.layers[ 0 ]?.bindings.length ?? data.physicalLayout.keyCount;
	const chosenVisualLayout: string = deviceEntry?.layoutId
		? deviceEntry.layoutId
		: data.layoutKeyCountMismatch
			? detectLayoutByKeyCount( activeKeyCount, data.deviceName ).id
			: 'studio-raw';

	setStudioDeviceName( data.deviceName );
	setStudioPhysicalLayout( data.physicalLayout );
	setStudioVisualLayoutIdSignal( chosenVisualLayout );
	setStudioUnsavedChanges( data.unsavedChanges );
	setStudioError( null );
	setProject( ( prev: KeymapProject ): KeymapProject => ({
		...prev,
		layoutId		: chosenVisualLayout === 'studio-raw' ? data.physicalLayout.id : chosenVisualLayout,
		mirrored		: deviceEntry?.mirrored ?? prev.mirrored,
		customBehaviors	: data.customBehaviors,
		layers			: mergedLayers,
	}) );
	setSelectedLayerIndex( 0 );
	setSelectedKeyIndex( 0 );
	setStudioStatus( 'connected' );
	showToast( `Sincronizado en vivo con ${ data.deviceName }` );
}

function setStudioVisualLayoutId( layoutId: string ): void {
	setStudioVisualLayoutIdSignal( layoutId );
	saveDeviceMetaPatch( studioDeviceName(), { layoutId: layoutId } );

	if ( layoutId === 'studio-raw' ) {
		showToast( 'Mostrando matriz física del teclado (Studio)' );
	} else {
		showToast( `Vista visual: ${ getLayoutById( layoutId ).name }` );
	}
}

async function connectStudio( transport: StudioTransportType = 'usb' ): Promise<void> {
	setStudioStatus( 'connecting' );
	setStudioError( null );
	const label: string = transport === 'ble' ? 'Bluetooth' : 'USB';

	try {
		const info = await studioSession.connect({
			onLockStateChanged	: ( locked: boolean ): void => {
				if ( locked ) {
					setStudioStatus( 'locked' );
					showToast( 'Teclado bloqueado — pulsa &studio_unlock' );
				} else {
					void syncFromStudio().catch( ( err ): void => {
						setStudioError( err instanceof Error ? err.message : 'Error leyendo datos del teclado.' );
					});
				}
			},
			onUnsavedChanged	: ( unsaved: boolean ): void => {
				setStudioUnsavedChanges( unsaved );
			},
			onDisconnected		: (): void => {
				setStudioStatus( 'disconnected' );
				setStudioTransport( null );
				setStudioPhysicalLayout( null );
				setStudioUnsavedChanges( false );
				setStudioDeviceName( '' );
				setProject( loadInitialProject() );
				showToast( `Teclado ${ label } desconectado` );
			},
		}, transport );

		setStudioTransport( transport );
		setStudioDeviceName( info.deviceName );

		if ( info.locked ) {
			setStudioStatus( 'locked' );
			showToast( 'Teclado conectado — pulsa &studio_unlock para editar' );
		} else {
			await syncFromStudio();
		}
	} catch ( err ) {
		setStudioStatus( 'disconnected' );
		setStudioTransport( null );
		const message: string = err instanceof Error ? err.message : `No se pudo conectar por ${ label }.`;
		const lower: string = message.toLowerCase();
		const isCancelled: boolean =
			lower.includes( 'no port selected' ) ||
			lower.includes( 'user cancel' ) ||
			lower.includes( 'cancelled' ) ||
			lower.includes( 'canceled' );

		if ( isCancelled ) {
			showToast( 'Conexión cancelada' );
			return;
		}

		setStudioError( message );
		showToast( message );
	}
}

async function connectStudioUsb(): Promise<void> {
	await connectStudio( 'usb' );
}

async function connectStudioBle(): Promise<void> {
	await connectStudio( 'ble' );
}

async function disconnectStudioUsb(): Promise<void> {
	const label: string = studioTransport() === 'ble' ? 'Bluetooth' : 'USB';
	await studioSession.disconnect();
	setStudioStatus( 'disconnected' );
	setStudioTransport( null );
	setStudioPhysicalLayout( null );
	setStudioUnsavedChanges( false );
	setStudioDeviceName( '' );
	setStudioError( null );
	setProject( loadInitialProject() );
	showToast( `Desconectado del teclado ${ label }` );
}

async function saveStudioChanges(): Promise<void> {
	try {
		const res = await studioSession.saveChanges();

		if ( res.ok ) {
			setStudioUnsavedChanges( false );
			setStudioError( null );
			showToast( 'Cambios guardados en la memoria del teclado' );
		} else {
			if ( res.locked ) {
				setStudioStatus( 'locked' );
			}

			setStudioError( res.error ?? 'Error al guardar en memoria.' );
			showToast( res.error ?? 'Error al guardar en memoria' );
		}
	} catch ( err ) {
		const message: string = err instanceof Error ? err.message : 'Error al guardar en memoria.';
		setStudioError( message );
		showToast( message );
	}
}

async function discardStudioChanges(): Promise<void> {
	try {
		const res = await studioSession.discardChanges();

		if ( res.ok ) {
			await syncFromStudio();
			showToast( 'Cambios descartados; teclado restaurado' );
		} else {
			if ( res.locked ) {
				setStudioStatus( 'locked' );
			}

			setStudioError( res.error ?? 'No se pudieron descartar los cambios.' );
			showToast( res.error ?? 'No se pudieron descartar los cambios' );
		}
	} catch ( err ) {
		const message: string = err instanceof Error ? err.message : 'No se pudieron descartar los cambios.';
		setStudioError( message );
		showToast( message );
	}
}

function setLayoutId( layoutId: string ): void {
	const targetLayout: PhysicalLayout = getLayoutById( layoutId );

	commitProjectChange( ( draft: KeymapProject ): void => {
		draft.layoutId = targetLayout.id;

		for ( const layer of draft.layers ) {
			if ( layer.bindings.length < targetLayout.keyCount ) {
				while ( layer.bindings.length < targetLayout.keyCount ) {
					layer.bindings.push({ type: 'none' });
				}
			} else if ( layer.bindings.length > targetLayout.keyCount ) {
				layer.bindings = layer.bindings.slice( 0, targetLayout.keyCount );
			}
		}
	});

	setSelectedKeyIndex( ( prev: number ): number => Math.min( prev, targetLayout.keyCount - 1 ) );
	showToast( `Layout cambiado a ${ targetLayout.name }` );
}

function toggleMirrored(): void {
	const nextMirrored: boolean = !project().mirrored;

	if ( studioStatus() === 'connected' ) {
		saveDeviceMetaPatch( studioDeviceName(), { mirrored: nextMirrored } );
	}

	commitProjectChange( ( draft: KeymapProject ): void => {
		draft.mirrored = nextMirrored;
	});
}

function setLocale( locale: KeymapLocale ): void {
	commitProjectChange( ( draft: KeymapProject ): void => {
		draft.keymapLocale = locale;
	});
}

function addLayer(): void {
	const keyCount: number = currentLayout().keyCount;
	let newIndex: number = 0;

	commitProjectChange( ( draft: KeymapProject ): void => {
		newIndex = draft.layers.length;
		draft.layers.push({
			id			: `layer-${ Date.now() }`,
			nodeName	: `layer_${ newIndex }`,
			name		: `${ newIndex }: Nueva Capa`,
			color		: LAYER_COLOR_PALETTE[ newIndex % LAYER_COLOR_PALETTE.length ],
			bindings	: Array.from({ length: keyCount }, (): KeyBinding => ({ type: 'trans' })),
		});
	});

	setSelectedLayerIndex( newIndex );
	showToast( `Capa ${ newIndex } añadida` );
}

function duplicateLayer( index: number ): void {
	let newIndex: number = 0;

	commitProjectChange( ( draft: KeymapProject ): void => {
		const source: Layer | undefined = draft.layers[ index ];

		if ( !source ) {
			return;
		}

		newIndex = draft.layers.length;
		const copy: Layer = JSON.parse( JSON.stringify( source ) ) as Layer;
		copy.id = `layer-${ Date.now() }`;
		copy.nodeName = `layer_${ newIndex }`;
		copy.name = `${ newIndex }: ${ source.name.replace( /^\d+\s*:\s*/, '' ) } Copia`;
		copy.color = LAYER_COLOR_PALETTE[ newIndex % LAYER_COLOR_PALETTE.length ];
		draft.layers.push( copy );
	});

	setSelectedLayerIndex( newIndex );
	showToast( 'Capa duplicada' );
}

function removeLayer( index: number ): void {
	if ( project().layers.length <= 1 ) {
		showToast( 'Debe existir al menos una capa' );
		return;
	}

	commitProjectChange( ( draft: KeymapProject ): void => {
		draft.layers.splice( index, 1 );
	});

	const maxIdx: number = project().layers.length - 1;
	setSelectedLayerIndex( ( prev: number ): number => Math.min( prev, maxIdx ) );
	showToast( 'Capa eliminada' );
}

function renameLayer( index: number, name: string ): void {
	const cleanName: string = name.replace( /^\d+\s*:\s*/, '' ).trim();

	if ( !cleanName ) {
		return;
	}

	if ( studioStatus() === 'connected' ) {
		const displayName: string = `${ index }: ${ cleanName }`;
		saveDeviceLayerMeta( studioDeviceName(), index, { name: cleanName } );
		commitProjectChange( ( draft: KeymapProject ): void => {
			if ( draft.layers[ index ] ) {
				draft.layers[ index ].name = displayName;
			}
		});

		void ( async (): Promise<void> => {
			try {
				const res = await studioSession.setLayerName( index, cleanName );

				if ( !res.ok ) {
					if ( res.locked ) {
						setStudioStatus( 'locked' );
					}

					if ( res.disconnected ) {
						setStudioError( res.error ?? null );
					}

					showToast( `Capa ${ index } guardada localmente para este teclado` );
					return;
				}

				setStudioUnsavedChanges( true );
				showToast( `Capa ${ index } renombrada en vivo` );
			} catch {
				showToast( `Capa ${ index } guardada localmente para este teclado` );
			}
		} )();
		return;
	}

	commitProjectChange( ( draft: KeymapProject ): void => {
		if ( draft.layers[ index ] ) {
			draft.layers[ index ].name = name;
		}
	});
}

function setLayerColor( index: number, color: string ): void {
	if ( studioStatus() === 'connected' ) {
		saveDeviceLayerMeta( studioDeviceName(), index, { color: color } );
	}

	commitProjectChange( ( draft: KeymapProject ): void => {
		if ( draft.layers[ index ] ) {
			draft.layers[ index ].color = color;
		}
	});
}

function loadImportedProject( imported: KeymapProject ): void {
	setPast( ( prev: KeymapProject[] ): KeymapProject[] => [ ...prev, cloneProject( project() ) ] );
	setFuture( [] );
	setProject( imported );
	setSelectedLayerIndex( 0 );
	setSelectedKeyIndex( 0 );
	setImportModalOpen( false );
	showToast( `Keymap importado (${ imported.layers.length } capas)` );
}

function addMacro( macro: MacroDefinition ): void {
	commitProjectChange( ( draft: KeymapProject ): void => {
		const list: MacroDefinition[] = draft.macros ?? [];
		draft.macros = [ ...list, macro ];
	});
	showToast( `Macro "${ macro.label }" creada` );
}

function updateMacro( macroId: string, patch: Partial<MacroDefinition> ): void {
	commitProjectChange( ( draft: KeymapProject ): void => {
		const list: MacroDefinition[] = draft.macros ?? [];
		draft.macros = list.map( ( m: MacroDefinition ): MacroDefinition =>
			m.id === macroId ? { ...m, ...patch } : m,
		);
	});
}

function deleteMacro( macroId: string ): void {
	commitProjectChange( ( draft: KeymapProject ): void => {
		const list: MacroDefinition[] = draft.macros ?? [];
		draft.macros = list.filter( ( m: MacroDefinition ): boolean => m.id !== macroId );
	});
	showToast( 'Macro eliminada' );
}

function assignMacroToSelectedKey( macroName: string ): void {
	const clean: string = macroName.startsWith( '&' ) ? macroName : `&${ macroName }`;
	assignBinding( { type: 'raw', raw: clean }, true );
}

function resetToDefaultPreset(): void {
	const preset: KeymapProject = createDefaultPreset();
	setPast( ( prev: KeymapProject[] ): KeymapProject[] => [ ...prev, cloneProject( project() ) ] );
	setFuture( [] );
	setProject( preset );
	setSelectedLayerIndex( 0 );
	setSelectedKeyIndex( 0 );
	showToast( 'Preset inicial restaurado' );
}

export const keymapStore = {
	project,
	selectedLayerIndex,
	setSelectedLayerIndex,
	selectedKeyIndex,
	setSelectedKeyIndex,
	assignMode,
	setAssignMode,
	mtHoldMod,
	setMtHoldMod,
	ltHoldLayer,
	setLtHoldLayer,
	activeModifiers,
	toggleModifier,
	setActiveModifiers,
	activeTab,
	setActiveTab,
	autoAdvance,
	setAutoAdvance,
	drawerOpen,
	setDrawerOpen,
	importModalOpen,
	setImportModalOpen,
	viewMode,
	setViewMode,
	toastMessage,
	showToast,
	studioStatus,
	studioTransport,
	studioDeviceName,
	studioUnsavedChanges,
	studioError,
	studioVisualLayoutId,
	setStudioVisualLayoutId,
	setStudioError,
	connectStudio,
	connectStudioUsb,
	connectStudioBle,
	disconnectStudioUsb,
	saveStudioChanges,
	discardStudioChanges,
	currentLayout,
	currentLayer,
	currentBinding,
	generatedCode,
	validationIssues,
	canUndo,
	canRedo,
	undo,
	redo,
	assignBinding,
	assignBindingAt,
	swapKeys,
	buildVirtualKeyBinding,
	assignKeycodeFromVirtualKeyboard,
	setLayoutId,
	toggleMirrored,
	setLocale,
	addLayer,
	duplicateLayer,
	removeLayer,
	renameLayer,
	setLayerColor,
	addMacro,
	updateMacro,
	deleteMacro,
	assignMacroToSelectedKey,
	loadImportedProject,
	resetToDefaultPreset,
};
