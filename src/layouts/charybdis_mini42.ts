import type { PhysicalKey, PhysicalLayout } from '../core/zmk/types';

function createCharybdisMini42Keys(): PhysicalKey[] {
	const keys: PhysicalKey[] = [];
	const leftStagger: number[] = [ 0.55, 0.55, 0.25, 0, 0.22, 0.5 ];
	const rightStagger: number[] = [ 0.5, 0.22, 0, 0.25, 0.55, 0.55 ];
	const leftStartX: number = 0.2;
	const rightStartX: number = 9.8;

	// Filas 0..2 (3x6 por lado)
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

	// Pulgares izquierda (3)
	const leftThumbStart: number = keys.length;
	keys.push(
		{ index: leftThumbStart, x: leftStartX + 3.65, y: 3.68, r: 8, row: 3, col: 0, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 1, x: leftStartX + 4.75, y: 3.88, r: 16, row: 3, col: 1, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 2, x: leftStartX + 5.85, y: 4.2, r: 24, row: 3, col: 2, hand: 'left', isThumb: true },
	);

	// Pulgares derecha (3)
	const rightThumbStart: number = keys.length;
	keys.push(
		{ index: rightThumbStart, x: rightStartX - 0.85, y: 4.2, r: -24, row: 3, col: 3, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 1, x: rightStartX + 0.25, y: 3.88, r: -16, row: 3, col: 4, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 2, x: rightStartX + 1.35, y: 3.68, r: -8, row: 3, col: 5, hand: 'right', isThumb: true },
	);

	return keys;
}

export const CHARYBDIS_MINI_42: PhysicalLayout = {
	id			: 'charybdis-mini-42',
	name		: 'Charybdis Mini 42',
	description	: 'Split ergonómico 3×6 + 3 pulgares con trackball espejable',
	keyCount	: 42,
	rowSizes	: [ 12, 12, 12, 6 ],
	trackball	: {
		side	: 'left',
		x		: 7.15,
		y		: 3.45,
		radius	: 0.68,
	},
	keys		: createCharybdisMini42Keys(),
};
