import type { PhysicalLayout } from '../core/zmk/types';
import { CHARYBDIS_MINI_36 } from './charybdis_mini36';
import { CHARYBDIS_MINI_42 } from './charybdis_mini42';
import { CORNE_36 } from './corne36';
import { CORNE_42 } from './corne42';
import { SWEEP_34 } from './sweep34';

export const PHYSICAL_LAYOUTS: PhysicalLayout[] = [
	CHARYBDIS_MINI_42,
	CHARYBDIS_MINI_36,
	CORNE_42,
	CORNE_36,
	SWEEP_34,
];

export function getLayoutById( id: string ): PhysicalLayout {
	return PHYSICAL_LAYOUTS.find( ( layout: PhysicalLayout ): boolean => layout.id === id ) ?? CHARYBDIS_MINI_36;
}

export function detectLayoutByKeyCount( keyCount: number, deviceName?: string ): PhysicalLayout {
	const lower: string = ( deviceName ?? '' ).toLowerCase();
	const isCharybdisHint: boolean = lower.includes( 'charybdis' ) || lower.includes( 'mini' ) || lower.includes( 'v&z' );

	if ( keyCount === 42 ) {
		return isCharybdisHint ? CHARYBDIS_MINI_42 : CORNE_42;
	}

	if ( keyCount === 34 ) {
		return SWEEP_34;
	}

	return CHARYBDIS_MINI_36;
}
