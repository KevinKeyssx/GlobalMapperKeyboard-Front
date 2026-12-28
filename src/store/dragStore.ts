import { createSignal } from 'solid-js';
import type { KeyBinding } from '../core/zmk/types';

export interface KeySwapDragPayload {
	kind		: 'swap';
	layerIndex	: number;
	keyIndex	: number;
}

export interface BindingAssignDragPayload {
	kind	: 'binding';
	binding	: KeyBinding;
}

export type DragPayload = KeySwapDragPayload | BindingAssignDragPayload;

const DRAG_MIME: string = 'application/x-gmk-drag';

const [ activeDrag, setActiveDrag ] = createSignal<DragPayload | null>( null );

function startKeySwapDrag( e: DragEvent, layerIndex: number, keyIndex: number ): void {
	const payload: KeySwapDragPayload = {
		kind		: 'swap',
		layerIndex	: layerIndex,
		keyIndex	: keyIndex,
	};

	setActiveDrag( payload );

	if ( e.dataTransfer ) {
		e.dataTransfer.effectAllowed = 'move';
		e.dataTransfer.setData( DRAG_MIME, JSON.stringify( payload ) );
		e.dataTransfer.setData( 'text/plain', `swap:${ layerIndex }:${ keyIndex }` );
	}
}

function startBindingDrag( e: DragEvent, binding: KeyBinding ): void {
	const payload: BindingAssignDragPayload = {
		kind	: 'binding',
		binding	: binding,
	};

	setActiveDrag( payload );

	if ( e.dataTransfer ) {
		e.dataTransfer.effectAllowed = 'copy';
		e.dataTransfer.setData( DRAG_MIME, JSON.stringify( payload ) );
		e.dataTransfer.setData( 'text/plain', `binding:${ binding.type }` );
	}
}

function readDragPayload( e: DragEvent ): DragPayload | null {
	const current: DragPayload | null = activeDrag();

	if ( current ) {
		return current;
	}

	const raw: string | undefined = e.dataTransfer?.getData( DRAG_MIME );

	if ( !raw ) {
		return null;
	}

	try {
		return JSON.parse( raw ) as DragPayload;
	} catch {
		return null;
	}
}

function endDrag(): void {
	setActiveDrag( null );
}

export const dragStore = {
	activeDrag,
	startKeySwapDrag,
	startBindingDrag,
	readDragPayload,
	endDrag,
};
