import type { KeyBinding, KeymapProject, Layer, PhysicalLayout, ValidationIssue } from './types';

function hasExitBinding( layer: Layer, currentLayerIndex: number ): boolean {
	return layer.bindings.some( ( binding: KeyBinding ): boolean => {
		if ( binding.type === 'to' ) {
			return binding.layerIndex !== currentLayerIndex;
		}

		if ( binding.type === 'tog' ) {
			return binding.layerIndex === currentLayerIndex;
		}

		return false;
	});
}

function checkBraceBalance( source: string ): number {
	let depth: number = 0;
	let i: number = 0;

	while ( i < source.length ) {
		const ch: string = source[ i ];
		const next: string = source[ i + 1 ] ?? '';

		if ( ch === '/' && next === '/' ) {
			const nl: number = source.indexOf( '\n', i + 2 );
			i = nl === -1 ? source.length : nl + 1;
			continue;
		}

		if ( ch === '/' && next === '*' ) {
			const close: number = source.indexOf( '*/', i + 2 );
			i = close === -1 ? source.length : close + 2;
			continue;
		}

		if ( ch === '{' ) {
			depth++;
		} else if ( ch === '}' ) {
			depth--;
		}

		i++;
	}

	return depth;
}

export function validateProject( project: KeymapProject, layout: PhysicalLayout ): ValidationIssue[] {
	const issues: ValidationIssue[] = [];

	// 1. Verificar número de teclas por capa
	project.layers.forEach( ( layer: Layer, index: number ): void => {
		const count: number = layer.bindings.length;

		if ( count !== layout.keyCount ) {
			const diff: number = layout.keyCount - count;
			const detail: string = diff > 0 ? `faltan ${ diff }` : `sobran ${ Math.abs( diff ) }`;
			issues.push({
				id			: `count-${ index }`,
				severity	: 'error',
				layerIndex	: index,
				message		: `La capa "${ layer.name }" tiene ${ count } teclas (${ detail } para ${ layout.name }, que requiere ${ layout.keyCount }).`,
			});
		}
	});

	// 2. Detectar capas activables mediante &to o &tog sin tecla de retorno
	const persistentTargets: Set<number> = new Set();

	for ( const layer of project.layers ) {
		for ( const binding of layer.bindings ) {
			if ( binding.type === 'to' || binding.type === 'tog' ) {
				if ( binding.layerIndex > 0 && binding.layerIndex < project.layers.length ) {
					persistentTargets.add( binding.layerIndex );
				}
			}
		}
	}

	for ( const targetIdx of persistentTargets ) {
		const targetLayer: Layer | undefined = project.layers[ targetIdx ];

		if ( targetLayer && !hasExitBinding( targetLayer, targetIdx ) ) {
			issues.push({
				id			: `trap-${ targetIdx }`,
				severity	: 'warning',
				layerIndex	: targetIdx,
				message		: `La capa "${ targetLayer.name }" se activa con &to/&tog pero no tiene una tecla de retorno hacia otra capa.`,
			});
		}
	}

	// 3. Referencias a capas inexistentes
	project.layers.forEach( ( layer: Layer, layerIdx: number ): void => {
		for ( const binding of layer.bindings ) {
			if (
				binding.type === 'mo' ||
				binding.type === 'to' ||
				binding.type === 'tog' ||
				binding.type === 'sl' ||
				binding.type === 'lt'
			) {
				if ( binding.layerIndex < 0 || binding.layerIndex >= project.layers.length ) {
					issues.push({
						id			: `missing-layer-${ layerIdx }-${ binding.layerIndex }`,
						severity	: 'error',
						layerIndex	: layerIdx,
						message		: `La capa "${ layer.name }" referencia la capa ${ binding.layerIndex }, que no existe.`,
					});
					break;
				}
			}
		}
	});

	return issues;
}

export function validateDevicetreeSyntax( source: string ): ValidationIssue[] {
	const issues: ValidationIssue[] = [];

	if ( !source.includes( 'zmk,keymap' ) ) {
		issues.push({
			id			: 'missing-keymap',
			severity	: 'error',
			message		: 'Falta el nodo `compatible = "zmk,keymap";` en el archivo Devicetree.',
		});
	}

	const balance: number = checkBraceBalance( source );

	if ( balance !== 0 ) {
		issues.push({
			id			: 'unbalanced-braces',
			severity	: 'error',
			message		: balance > 0
				? `Faltan ${ balance } llave(s) de cierre "}" en el archivo .keymap.`
				: `Sobran ${ Math.abs( balance ) } llave(s) de cierre "}" en el archivo .keymap.`,
		});
	}

	// Verificar cierres `;` tras bloques bindings = < ... > (permitiendo listas `<&kp>, <&kp>;`)
	const unclosedBindings: RegExpMatchArray | null = source.match( /\bbindings\s*=\s*<[^;{}]*>(?!\s*[,;])/ );

	if ( unclosedBindings ) {
		issues.push({
			id			: 'missing-semicolon',
			severity	: 'error',
			message		: 'Falta el punto y coma ";" después de un bloque `bindings = < ... >`.',
		});
	}

	return issues;
}
