import {
	MetaError,
	NoResponseError,
	call_rpc,
	create_rpc_connection,
	type RpcConnection,
} from '@zmkfirmware/zmk-studio-ts-client';
import { ErrorConditions } from '@zmkfirmware/zmk-studio-ts-client/meta';
import { connect as connectSerial } from '@zmkfirmware/zmk-studio-ts-client/transport/serial';
import { LockState } from '@zmkfirmware/zmk-studio-ts-client/core';
import {
	SaveChangesErrorCode,
	SetLayerBindingResponse,
	SetLayerPropsResponse,
	type BehaviorBinding as StudioBehaviorBinding,
	type Keymap as StudioKeymap,
	type Layer as StudioLayer,
	type PhysicalLayout as StudioPhysicalLayout,
} from '@zmkfirmware/zmk-studio-ts-client/keymap';
import type { GetBehaviorDetailsResponse } from '@zmkfirmware/zmk-studio-ts-client/behaviors';
import type {
	CustomBehaviorDef,
	KeyBinding,
	Layer,
	MouseButtonCode,
	PhysicalKey,
	PhysicalLayout,
} from './types';
import { decodeHidParamToZmkKeycode, encodeZmkKeycodeToHidParam } from './hidMap';
import { LAYER_COLOR_PALETTE } from './parser';

export interface StudioSessionCallbacks {
	onLockStateChanged	: ( locked: boolean ) => void;
	onUnsavedChanged	: ( unsaved: boolean ) => void;
	onDisconnected		: () => void;
}

export interface StudioLoadedData {
	deviceName				: string;
	physicalLayout			: PhysicalLayout;
	layoutKeyCountMismatch	: boolean;
	layers					: Layer[];
	layerIds				: number[];
	customBehaviors			: CustomBehaviorDef[];
	unsavedChanges			: boolean;
}

const MOUSE_BTN_PARAM_TO_CODE: Record<number, MouseButtonCode> = {
	1	: 'LCLK',
	2	: 'RCLK',
	4	: 'MCLK',
	8	: 'MB4',
	16	: 'MB5',
};

const MOUSE_BTN_CODE_TO_PARAM: Record<MouseButtonCode, number> = {
	LCLK	: 1,
	RCLK	: 2,
	MCLK	: 4,
	MB4		: 8,
	MB5		: 16,
};

export function isWebSerialSupported(): boolean {
	return typeof navigator !== 'undefined' && 'serial' in navigator;
}

function classifyBehaviorName( displayName: string, details?: GetBehaviorDetailsResponse ): string {
	const lower: string = displayName.trim().toLowerCase();

	if ( lower === 'key press' || lower === 'kp' ) {
		return 'kp';
	}

	if ( lower === 'transparent' || lower === 'trans' ) {
		return 'trans';
	}

	if ( lower === 'none' ) {
		return 'none';
	}

	if ( lower === 'momentary layer' || lower === 'mo' ) {
		return 'mo';
	}

	if ( lower === 'to layer' || lower === 'to' ) {
		return 'to';
	}

	if ( lower === 'toggle layer' || lower === 'tog' ) {
		return 'tog';
	}

	if ( lower === 'sticky layer' || lower === 'sl' ) {
		return 'sl';
	}

	if ( lower === 'layer-tap' || lower === 'layer tap' || lower === 'lt' ) {
		return 'lt';
	}

	if ( lower === 'mod-tap' || lower === 'mod tap' || lower === 'mt' ) {
		return 'mt';
	}

	if ( lower === 'mouse key press' || lower === 'mkp' ) {
		return 'mkp';
	}

	if ( lower === 'bluetooth' || lower === 'bt' ) {
		return 'bt';
	}

	if ( lower === 'bootloader' ) {
		return 'bootloader';
	}

	if ( lower === 'reset' || lower === 'sys_reset' ) {
		return 'sys_reset';
	}

	// Respaldo por metadata para Key Press (&kp) si el firmware usa otro displayName
	if ( details && details.metadata.length > 0 ) {
		const first = details.metadata[ 0 ];
		const hasHidParam1: boolean = first.param1.some( ( p ): boolean => Boolean( p.hidUsage ) );
		const noParam2: boolean = first.param2.length === 0 || first.param2.every( ( p ): boolean => Boolean( p.nil ) );

		if ( hasHidParam1 && noParam2 ) {
			return 'kp';
		}
	}

	return '';
}

const BT_PARAM_TO_CMD: Record<number, string> = {
	0	: 'BT_CLR',
	1	: 'BT_NXT',
	2	: 'BT_PRV',
	3	: 'BT_SEL',
	4	: 'BT_CLR_ALL',
};

const BT_CMD_TO_PARAM: Record<string, number> = {
	BT_CLR		: 0,
	BT_NXT		: 1,
	BT_PRV		: 2,
	BT_SEL		: 3,
	BT_CLR_ALL	: 4,
};

function convertStudioLayout(
	layout: StudioPhysicalLayout,
	deviceName: string,
	activeKeyCount?: number,
): PhysicalLayout {
	const rawKeys = activeKeyCount && activeKeyCount > 0 && activeKeyCount < layout.keys.length
		? layout.keys.slice( 0, activeKeyCount )
		: layout.keys;

	let maxX: number = 0;

	for ( const k of rawKeys ) {
		maxX = Math.max( maxX, k.x / 100 );
	}

	const midX: number = maxX / 2;
	const keys: PhysicalKey[] = rawKeys.map( ( k, index ): PhysicalKey => {
		const x: number = k.x / 100;
		const y: number = k.y / 100;
		const w: number = ( k.width || 100 ) / 100;
		const h: number = ( k.height || 100 ) / 100;
		const r: number = k.r ? k.r / 100 : 0;

		return {
			index	: index,
			x		: x,
			y		: y,
			w		: w,
			h		: h,
			r		: r || undefined,
			row		: Math.round( y ),
			col		: Math.round( x ),
			hand	: x <= midX ? 'left' : 'right',
		};
	});

	return {
		id			: `studio-${ deviceName.toLowerCase().replace( /[^a-z0-9]+/g, '-' ) }`,
		name		: layout.name || deviceName,
		description	: 'Layout físico leído en vivo desde el teclado vía ZMK Studio',
		keyCount	: keys.length,
		rowSizes	: [ Math.min( 10, keys.length ) ],
		keys		: keys,
	};
}

export interface StudioRpcResult {
	ok				: boolean;
	error?			: string;
	locked?			: boolean;
	disconnected?	: boolean;
}

function formatRpcError( err: unknown ): StudioRpcResult {
	if ( err instanceof MetaError ) {
		if ( err.condition === ErrorConditions.UNLOCK_REQUIRED ) {
			return {
				ok		: false,
				locked	: true,
				error	: 'El teclado está bloqueado. Pulsa &studio_unlock para desbloquearlo.',
			};
		}

		return {
			ok		: false,
			error	: `El teclado devolvió un error RPC (código ${ err.condition }).`,
		};
	}

	if ( err instanceof NoResponseError || err === 'No response' ) {
		return {
			ok				: false,
			disconnected	: true,
			error			: 'Se perdió la comunicación USB (¿otra pestaña como zmk.studio usó el puerto?). Desconecta y vuelve a pulsar Conectar USB.',
		};
	}

	const rawMsg: string = err instanceof Error ? err.message : String( err );
	const lower: string = rawMsg.toLowerCase();

	if ( lower.includes( 'closed' ) || lower.includes( 'lost' ) || lower.includes( 'abort' ) || lower.includes( 'network' ) ) {
		return {
			ok				: false,
			disconnected	: true,
			error			: 'Se perdió la comunicación USB (¿otra pestaña como zmk.studio usó el puerto?). Desconecta y vuelve a pulsar Conectar USB.',
		};
	}

	return {
		ok		: false,
		error	: `Error al comunicarse con el teclado: ${ rawMsg }`,
	};
}

export class ZmkStudioSession {
	private conn: RpcConnection | null = null;
	private abortController: AbortController | null = null;
	private behaviorById: Map<number, GetBehaviorDetailsResponse> = new Map();
	private idByKind: Map<string, number> = new Map();
	private layerIds: number[] = [];
	private maxLayerNameLength: number = 0;
	private deviceName: string = 'ZMK Keyboard';

	public getDeviceName(): string {
		return this.deviceName;
	}

	public getLayerIds(): number[] {
		return [ ...this.layerIds ];
	}

	public async connect( callbacks: StudioSessionCallbacks ): Promise<{ deviceName: string; locked: boolean }> {
		if ( !isWebSerialSupported() ) {
			throw new Error( 'Tu navegador no soporta Web Serial. Usa Google Chrome o Microsoft Edge.' );
		}

		await this.disconnect();

		const transport = await connectSerial();
		this.abortController = transport.abortController;
		this.conn = create_rpc_connection( transport, {
			signal	: this.abortController.signal,
		});

		this.startNotificationLoop( callbacks );

		const infoResp = await call_rpc( this.conn, {
			core	: { getDeviceInfo: true },
		});
		this.deviceName = infoResp.core?.getDeviceInfo?.name ?? 'ZMK Keyboard';

		const lockResp = await call_rpc( this.conn, {
			core	: { getLockState: true },
		});
		const locked: boolean = lockResp.core?.getLockState !== LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED;

		return {
			deviceName	: this.deviceName,
			locked		: locked,
		};
	}

	private startNotificationLoop( callbacks: StudioSessionCallbacks ): void {
		if ( !this.conn ) {
			return;
		}

		const reader = this.conn.notification_readable.getReader();

		const pump = async (): Promise<void> => {
			try {
				while ( true ) {
					const { value, done } = await reader.read();

					if ( done ) {
						callbacks.onDisconnected();
						break;
					}

					if ( value?.core?.lockStateChanged !== undefined ) {
						const isLocked: boolean =
							value.core.lockStateChanged !== LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED;
						callbacks.onLockStateChanged( isLocked );
					}

					if ( value?.keymap?.unsavedChangesStatusChanged !== undefined ) {
						callbacks.onUnsavedChanged( value.keymap.unsavedChangesStatusChanged );
					}
				}
			} catch {
				callbacks.onDisconnected();
			} finally {
				reader.releaseLock();
			}
		};

		void pump();
	}

	public async loadDeviceData(): Promise<StudioLoadedData> {
		if ( !this.conn ) {
			throw new Error( 'No hay conexión activa con el teclado.' );
		}

		// 1. Cargar lista y detalles de behaviors disponibles en el firmware
		this.behaviorById.clear();
		this.idByKind.clear();

		const listResp = await call_rpc( this.conn, {
			behaviors	: { listAllBehaviors: true },
		});
		const behaviorIds: number[] = listResp.behaviors?.listAllBehaviors?.behaviors ?? [];
		const customBehaviors: CustomBehaviorDef[] = [];

		for ( const id of behaviorIds ) {
			const detailResp = await call_rpc( this.conn, {
				behaviors	: { getBehaviorDetails: { behaviorId: id } },
			});
			const details = detailResp.behaviors?.getBehaviorDetails;

			if ( details ) {
				this.behaviorById.set( id, details );
				const kind: string = classifyBehaviorName( details.displayName, details );

				if ( kind && !this.idByKind.has( kind ) ) {
					this.idByKind.set( kind, id );
				} else if ( !kind ) {
					customBehaviors.push({
						name		: details.displayName,
						kind		: 'behavior',
						rawLabel	: details.displayName,
						description	: `ZMK Studio ID #${ id }`,
					});
				}
			}
		}

		// 2. Cargar layout físico del teclado conectado
		const layoutsResp = await call_rpc( this.conn, {
			keymap	: { getPhysicalLayouts: true },
		});
		const physicalLayouts = layoutsResp.keymap?.getPhysicalLayouts;
		const activeIdx: number = physicalLayouts?.activeLayoutIndex ?? 0;
		const studioLayout: StudioPhysicalLayout | undefined = physicalLayouts?.layouts[ activeIdx ];

		if ( !studioLayout ) {
			throw new Error( 'El teclado no devolvió un layout físico válido.' );
		}

		// 3. Cargar keymap actual y estado de cambios sin guardar
		const keymapResp = await call_rpc( this.conn, {
			keymap	: { getKeymap: true },
		});
		const studioKeymap: StudioKeymap | undefined = keymapResp.keymap?.getKeymap;

		if ( !studioKeymap ) {
			throw new Error( 'No se pudo leer el keymap desde el teclado.' );
		}

		const activeKeyCount: number = studioKeymap.layers[ 0 ]?.bindings.length ?? 0;
		const physicalLayout: PhysicalLayout = convertStudioLayout(
			studioLayout,
			this.deviceName,
			activeKeyCount,
		);

		const unsavedResp = await call_rpc( this.conn, {
			keymap	: { checkUnsavedChanges: true },
		});

		this.layerIds = studioKeymap.layers.map( ( l: StudioLayer ): number => l.id );
		this.maxLayerNameLength = studioKeymap.maxLayerNameLength ?? 0;
		const idToIndex: Map<number, number> = new Map(
			studioKeymap.layers.map( ( l: StudioLayer, idx: number ): [ number, number ] => [ l.id, idx ] ),
		);

		const layers: Layer[] = studioKeymap.layers.map( ( layer: StudioLayer, idx: number ): Layer => {
			const rawName: string = ( layer.name ?? '' ).trim();
			return {
				id			: `studio-layer-${ layer.id }`,
				nodeName	: `layer_${ idx }`,
				name		: rawName ? `${ idx }: ${ rawName }` : `${ idx }: Capa ${ idx }`,
				color		: LAYER_COLOR_PALETTE[ idx % LAYER_COLOR_PALETTE.length ],
				bindings	: layer.bindings.map(
					( b: StudioBehaviorBinding ): KeyBinding => this.decodeBinding( b, idToIndex ),
				),
			};
		} );

		return {
			deviceName				: this.deviceName,
			physicalLayout			: physicalLayout,
			layoutKeyCountMismatch	: studioLayout.keys.length !== activeKeyCount,
			layers					: layers,
			layerIds				: [ ...this.layerIds ],
			customBehaviors			: customBehaviors,
			unsavedChanges			: Boolean( unsavedResp.keymap?.checkUnsavedChanges ),
		};
	}

	private decodeBinding( b: StudioBehaviorBinding, idToIndex: Map<number, number> ): KeyBinding {
		const details = this.behaviorById.get( b.behaviorId );
		const kind: string = details ? classifyBehaviorName( details.displayName ) : '';

		if ( kind === 'trans' ) {
			return { type: 'trans' };
		}

		if ( kind === 'none' ) {
			return { type: 'none' };
		}

		if ( kind === 'bootloader' ) {
			return { type: 'system', action: 'bootloader' };
		}

		if ( kind === 'sys_reset' ) {
			return { type: 'system', action: 'sys_reset' };
		}

		if ( kind === 'kp' ) {
			const decoded = decodeHidParamToZmkKeycode( b.param1 );

			if ( decoded ) {
				return {
					type		: 'kp',
					code		: decoded.code,
					modifiers	: decoded.modifiers,
				};
			}
		}

		if ( kind === 'mt' ) {
			const hold = decodeHidParamToZmkKeycode( b.param1 );
			const tap = decodeHidParamToZmkKeycode( b.param2 );

			if ( hold && tap ) {
				return {
					type	: 'mt',
					hold	: hold.code,
					tap		: tap.code,
				};
			}
		}

		if ( kind === 'lt' ) {
			const tap = decodeHidParamToZmkKeycode( b.param2 );
			const layerIdx: number = idToIndex.get( b.param1 ) ?? b.param1;

			if ( tap ) {
				return {
					type		: 'lt',
					layerIndex	: layerIdx,
					tap			: tap.code,
				};
			}
		}

		if ( kind === 'mo' || kind === 'to' || kind === 'tog' || kind === 'sl' ) {
			const layerIdx: number = idToIndex.get( b.param1 ) ?? b.param1;
			return {
				type		: kind,
				layerIndex	: layerIdx,
			};
		}

		if ( kind === 'mkp' ) {
			const btn: MouseButtonCode | undefined = MOUSE_BTN_PARAM_TO_CODE[ b.param1 ];

			if ( btn ) {
				return { type: 'mkp', button: btn };
			}
		}

		if ( kind === 'bt' ) {
			const cmd: string | undefined = BT_PARAM_TO_CMD[ b.param1 ];

			if ( cmd ) {
				return {
					type	: 'bt',
					command	: cmd,
					index	: cmd === 'BT_SEL' ? b.param2 : undefined,
				};
			}
		}

		const label: string = details?.displayName ?? `behavior_${ b.behaviorId }`;
		const cleanName: string = label.replace( /\s+/g, '_' ).toLowerCase();
		let raw: string = `&${ cleanName }`;

		if ( details && details.metadata.length > 0 ) {
			const hasParam1: boolean = details.metadata.some(
				( m ): boolean => m.param1.some( ( p ): boolean => !p.nil ),
			);
			const hasParam2: boolean = details.metadata.some(
				( m ): boolean => m.param2.some( ( p ): boolean => !p.nil ),
			);

			if ( hasParam1 && hasParam2 ) {
				raw = `&${ cleanName } ${ b.param1 } ${ b.param2 }`;
			} else if ( hasParam1 ) {
				raw = `&${ cleanName } ${ b.param1 }`;
			}
		} else if ( b.param1 !== 0 || b.param2 !== 0 ) {
			raw = b.param2 !== 0
				? `&${ cleanName } ${ b.param1 } ${ b.param2 }`
				: `&${ cleanName } ${ b.param1 }`;
		}

		return {
			type	: 'raw',
			raw		: raw,
		};
	}

	private encodeBinding( binding: KeyBinding ): StudioBehaviorBinding | null {
		switch ( binding.type ) {
			case 'trans': {
				const id: number | undefined = this.idByKind.get( 'trans' );
				return id !== undefined ? { behaviorId: id, param1: 0, param2: 0 } : null;
			}

			case 'none': {
				const id: number | undefined = this.idByKind.get( 'none' );
				return id !== undefined ? { behaviorId: id, param1: 0, param2: 0 } : null;
			}

			case 'kp': {
				const id: number | undefined = this.idByKind.get( 'kp' );
				const p1: number | null = encodeZmkKeycodeToHidParam( binding.code, binding.modifiers );
				return id !== undefined && p1 !== null ? { behaviorId: id, param1: p1, param2: 0 } : null;
			}

			case 'mt': {
				const id: number | undefined = this.idByKind.get( 'mt' );
				const p1: number | null = encodeZmkKeycodeToHidParam( binding.hold );
				const p2: number | null = encodeZmkKeycodeToHidParam( binding.tap );
				return id !== undefined && p1 !== null && p2 !== null
					? { behaviorId: id, param1: p1, param2: p2 }
					: null;
			}

			case 'lt': {
				const id: number | undefined = this.idByKind.get( 'lt' );
				const layerId: number | undefined = this.layerIds[ binding.layerIndex ];
				const p2: number | null = encodeZmkKeycodeToHidParam( binding.tap );
				return id !== undefined && layerId !== undefined && p2 !== null
					? { behaviorId: id, param1: layerId, param2: p2 }
					: null;
			}

			case 'mo':
			case 'to':
			case 'tog':
			case 'sl': {
				const id: number | undefined = this.idByKind.get( binding.type );
				const layerId: number | undefined = this.layerIds[ binding.layerIndex ];
				return id !== undefined && layerId !== undefined
					? { behaviorId: id, param1: layerId, param2: 0 }
					: null;
			}

			case 'mkp': {
				const id: number | undefined = this.idByKind.get( 'mkp' );
				const p1: number = MOUSE_BTN_CODE_TO_PARAM[ binding.button ];
				return id !== undefined ? { behaviorId: id, param1: p1, param2: 0 } : null;
			}

			case 'bt': {
				const id: number | undefined = this.idByKind.get( 'bt' );
				const p1: number | undefined = BT_CMD_TO_PARAM[ binding.command ];
				const p2: number = binding.command === 'BT_SEL' ? ( binding.index ?? 0 ) : 0;
				return id !== undefined && p1 !== undefined
					? { behaviorId: id, param1: p1, param2: p2 }
					: null;
			}

			case 'system': {
				const id: number | undefined = this.idByKind.get( binding.action );
				return id !== undefined ? { behaviorId: id, param1: 0, param2: 0 } : null;
			}

			case 'raw': {
				const clean: string = binding.raw.trim();
				const parts: string[] = clean.split( /\s+/ );
				const tokenName: string = ( parts[ 0 ] ?? '' ).replace( /^&/, '' ).toLowerCase();
				const p1: number = parts[ 1 ] !== undefined && /^\d+$/.test( parts[ 1 ] ) ? Number( parts[ 1 ] ) : 0;
				const p2: number = parts[ 2 ] !== undefined && /^\d+$/.test( parts[ 2 ] ) ? Number( parts[ 2 ] ) : 0;

				for ( const [ id, details ] of this.behaviorById.entries() ) {
					const displayLower: string = details.displayName.trim().toLowerCase();
					const normalizedDisplay: string = displayLower.replace( /\s+/g, '_' );

					if ( displayLower === tokenName || normalizedDisplay === tokenName ) {
						return { behaviorId: id, param1: p1, param2: p2 };
					}
				}

				return null;
			}

			default:
				return null;
		}
	}

	public async setKeyBinding(
		layerIndex: number,
		keyPosition: number,
		binding: KeyBinding,
	): Promise<StudioRpcResult> {
		if ( !this.conn ) {
			return { ok: false, disconnected: true, error: 'Teclado desconectado.' };
		}

		const layerId: number | undefined = this.layerIds[ layerIndex ];

		if ( layerId === undefined ) {
			return { ok: false, error: `La capa ${ layerIndex } no existe en el teclado.` };
		}

		const encoded: StudioBehaviorBinding | null = this.encodeBinding( binding );

		if ( !encoded ) {
			return {
				ok		: false,
				error	: 'Esta acción no está disponible o no está soportada en el firmware actual del teclado.',
			};
		}

		try {
			const rpcPromise = call_rpc( this.conn, {
				keymap	: {
					setLayerBinding	: {
						layerId		: layerId,
						keyPosition	: keyPosition,
						binding		: encoded,
					},
				},
			});

			const timeoutPromise = new Promise<never>( ( _, reject ): void => {
				setTimeout( (): void => {
					reject( new Error( 'Tiempo de espera agotado esperando respuesta USB del teclado.' ) );
				}, 5000 );
			});

			const resp = await Promise.race( [ rpcPromise, timeoutPromise ] );
			const result = resp.keymap?.setLayerBinding;

			if ( result === SetLayerBindingResponse.SET_LAYER_BINDING_RESP_OK ) {
				return { ok: true };
			}

			if ( result === SetLayerBindingResponse.SET_LAYER_BINDING_RESP_INVALID_LOCATION ) {
				return { ok: false, error: 'El teclado rechazó la ubicación de la tecla (capa o posición inválida).' };
			}

			if ( result === SetLayerBindingResponse.SET_LAYER_BINDING_RESP_INVALID_BEHAVIOR ) {
				return { ok: false, error: 'El teclado rechazó el behavior (no soportado por el firmware).' };
			}

			if ( result === SetLayerBindingResponse.SET_LAYER_BINDING_RESP_INVALID_PARAMETERS ) {
				return { ok: false, error: 'El teclado rechazó los parámetros enviados para esta tecla.' };
			}

			return {
				ok		: false,
				error	: `El teclado rechazó el cambio (código ${ String( result ) }).`,
			};
		} catch ( err ) {
			return formatRpcError( err );
		}
	}

	public async setLayerName(
		layerIndex: number,
		name: string,
	): Promise<StudioRpcResult & { savedName?: string }> {
		if ( !this.conn ) {
			return { ok: false, disconnected: true, error: 'Teclado desconectado.' };
		}

		const layerId: number | undefined = this.layerIds[ layerIndex ];

		if ( layerId === undefined ) {
			return { ok: false, error: `La capa ${ layerIndex } no existe en el teclado.` };
		}

		const stripped: string = name.replace( /^\d+\s*:\s*/, '' ).trim();
		const finalName: string = this.maxLayerNameLength > 0
			? stripped.slice( 0, this.maxLayerNameLength )
			: stripped;

		try {
			const resp = await call_rpc( this.conn, {
				keymap	: {
					setLayerProps	: {
						layerId	: layerId,
						name	: finalName,
					},
				},
			});

			if ( resp.keymap?.setLayerProps === SetLayerPropsResponse.SET_LAYER_PROPS_RESP_OK ) {
				return { ok: true, savedName: finalName };
			}

			return { ok: false, error: 'El teclado rechazó el cambio de nombre de la capa.' };
		} catch ( err ) {
			return formatRpcError( err );
		}
	}

	public async saveChanges(): Promise<StudioRpcResult> {
		if ( !this.conn ) {
			return { ok: false, disconnected: true, error: 'Teclado desconectado.' };
		}

		try {
			const resp = await call_rpc( this.conn, {
				keymap	: { saveChanges: true },
			});
			const saveResp = resp.keymap?.saveChanges;

			if ( saveResp?.ok ) {
				return { ok: true };
			}

			if ( saveResp?.err === SaveChangesErrorCode.SAVE_CHANGES_ERR_NO_SPACE ) {
				return { ok: false, error: 'No hay espacio suficiente en la memoria flash del teclado.' };
			}

			if ( saveResp?.err === SaveChangesErrorCode.SAVE_CHANGES_ERR_NOT_SUPPORTED ) {
				return { ok: false, error: 'El firmware no soporta guardar cambios persistentes.' };
			}

			return { ok: false, error: 'Error al guardar los cambios en el teclado.' };
		} catch ( err ) {
			return formatRpcError( err );
		}
	}

	public async discardChanges(): Promise<StudioRpcResult> {
		if ( !this.conn ) {
			return { ok: false, disconnected: true, error: 'Teclado desconectado.' };
		}

		try {
			const resp = await call_rpc( this.conn, {
				keymap	: { discardChanges: true },
			});
			return resp.keymap?.discardChanges
				? { ok: true }
				: { ok: false, error: 'No se pudieron descartar los cambios en el teclado.' };
		} catch ( err ) {
			return formatRpcError( err );
		}
	}

	public async disconnect(): Promise<void> {
		if ( this.abortController ) {
			this.abortController.abort();
			this.abortController = null;
		}

		this.conn = null;
		this.behaviorById.clear();
		this.idByKind.clear();
		this.layerIds = [];
	}
}

const globalForStudio = globalThis as typeof globalThis & {
	__zmkStudioSession?	: ZmkStudioSession;
};

export const studioSession: ZmkStudioSession =
	globalForStudio.__zmkStudioSession ?? ( globalForStudio.__zmkStudioSession = new ZmkStudioSession() );
