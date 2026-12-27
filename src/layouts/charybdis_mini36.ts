import type { PhysicalKey, PhysicalLayout } from '../core/zmk/types';

function createCharybdisMini36Keys(): PhysicalKey[] {
	const keys: PhysicalKey[] = [];
	const leftStagger: number[] = [ 0.55, 0.25, 0, 0.22, 0.5 ];
	const rightStagger: number[] = [ 0.5, 0.22, 0, 0.25, 0.55 ];
	const leftStartX: number = 0.2;
	const rightStartX: number = 8.75;

	// Fila 0..2 (3x5 por lado)
	for ( let row: number = 0; row < 3; row++ ) {
		for ( let col: number = 0; col < 5; col++ ) {
			keys.push({
				index	: keys.length,
				x		: leftStartX + col * 1.05,
				y		: row * 1.05 + leftStagger[ col ],
				row		: row,
				col		: col,
				hand	: 'left',
			});
		}

		for ( let col: number = 0; col < 5; col++ ) {
			keys.push({
				index	: keys.length,
				x		: rightStartX + col * 1.05,
				y		: row * 1.05 + rightStagger[ col ],
				row		: row,
				col		: 5 + col,
				hand	: 'right',
			});
		}
	}

	// Pulgares izquierda (3)
	const leftThumbStart: number = keys.length;
	keys.push(
		{ index: leftThumbStart, x: leftStartX + 2.65, y: 3.65, r: 8, row: 3, col: 0, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 1, x: leftStartX + 3.75, y: 3.85, r: 16, row: 3, col: 1, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 2, x: leftStartX + 4.85, y: 4.18, r: 24, row: 3, col: 2, hand: 'left', isThumb: true },
	);

	// Pulgares derecha (3)
	const rightThumbStart: number = keys.length;
	keys.push(
		{ index: rightThumbStart, x: rightStartX - 0.8, y: 4.18, r: -24, row: 3, col: 3, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 1, x: rightStartX + 0.3, y: 3.85, r: -16, row: 3, col: 4, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 2, x: rightStartX + 1.4, y: 3.65, r: -8, row: 3, col: 5, hand: 'right', isThumb: true },
	);

	return keys;
}

export const CHARYBDIS_MINI_36: PhysicalLayout = {
	id			: 'charybdis-mini-36',
	name		: 'Charybdis Mini 36',
	description	: 'Split ergonómico 3×5 + 3 pulgares con trackball espejable',
	keyCount	: 36,
	rowSizes	: [ 10, 10, 10, 6 ],
	trackball	: {
		side	: 'left',
		x		: 6.1,
		y		: 3.45,
		radius	: 0.68,
	},
	keys		: createCharybdisMini36Keys(),
};
