import type { PhysicalKey, PhysicalLayout } from '../core/zmk/types';

function createSweep34Keys(): PhysicalKey[] {
	const keys: PhysicalKey[] = [];
	const leftStagger: number[] = [ 0.72, 0.28, 0, 0.22, 0.5 ];
	const rightStagger: number[] = [ 0.5, 0.22, 0, 0.28, 0.72 ];
	const leftStartX: number = 0.2;
	const rightStartX: number = 7.2;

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

	const leftThumbStart: number = keys.length;
	keys.push(
		{ index: leftThumbStart, x: leftStartX + 3.45, y: 3.72, r: 14, row: 3, col: 0, hand: 'left', isThumb: true },
		{ index: leftThumbStart + 1, x: leftStartX + 4.55, y: 3.98, r: 24, row: 3, col: 1, hand: 'left', isThumb: true },
	);

	const rightThumbStart: number = keys.length;
	keys.push(
		{ index: rightThumbStart, x: rightStartX - 0.35, y: 3.98, r: -24, row: 3, col: 2, hand: 'right', isThumb: true },
		{ index: rightThumbStart + 1, x: rightStartX + 0.75, y: 3.72, r: -14, row: 3, col: 3, hand: 'right', isThumb: true },
	);

	return keys;
}

export const SWEEP_34: PhysicalLayout = {
	id			: 'sweep-34',
	name		: 'Sweep 34',
	description	: 'Ultracompacto 3×5 + 2 pulgares por lado',
	keyCount	: 34,
	rowSizes	: [ 10, 10, 10, 4 ],
	keys		: createSweep34Keys(),
};
