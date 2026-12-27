import type { PhysicalKey, PhysicalLayout } from '../core/zmk/types';

function createCorne42Keys(): PhysicalKey[] {
	const keys: PhysicalKey[] = [];
	const leftStagger: number[] = [ 0.5, 0.5, 0.2, 0, 0.22, 0.48 ];
	const rightStagger: number[] = [ 0.48, 0.22, 0, 0.2, 0.5, 0.5 ];
	const leftStartX: number = 0.2;
	const rightStartX: number = 8.4;

	for ( let row: number = 0; row < 3; row++ ) {
		for ( let col: number = 0; col < 6; col++ ) {
			keys.push({
				index	: keys.length,
				x		: leftStartX + col * 1.05,
				y		: row * 1.05 + leftStagger[ col ],
				row		: row,
				col		: col,
				hand	: 'left',
			});
		}

		for ( let col: number = 0; col < 6; col++ ) {
			keys.push({
				index	: keys.length,
				x		: rightStartX + col * 1.05,
				y		: row * 1.05 + rightStagger[ col ],
				row		: row,
				col		: 6 + col,
				hand	: 'right',
			});
		}
	}

	const leftThumbStart: number = keys.length;
	keys.push(
		{ index: leftThumbStart, x: leftStartX + 3.65, y: 3.7, r: 8, row: 3, col: 0, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 1, x: leftStartX + 4.75, y: 3.85, r: 16, row: 3, col: 1, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 2, x: leftStartX + 5.85, y: 4.15, r: 24, h: 1.3, row: 3, col: 2, hand: 'left', isThumb: true },
	);

	const rightThumbStart: number = keys.length;
	keys.push(
		{ index: rightThumbStart, x: rightStartX - 0.6, y: 4.15, r: -24, h: 1.3, row: 3, col: 3, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 1, x: rightStartX + 0.5, y: 3.85, r: -16, row: 3, col: 4, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 2, x: rightStartX + 1.6, y: 3.7, r: -8, row: 3, col: 5, hand: 'right', isThumb: true },
	);

	return keys;
}

export const CORNE_42: PhysicalLayout = {
	id			: 'corne-42',
	name		: 'Corne 42',
	description	: 'Split columnar 3×6 + 3 pulgares con columna exterior',
	keyCount	: 42,
	rowSizes	: [ 12, 12, 12, 6 ],
	keys		: createCorne42Keys(),
};
