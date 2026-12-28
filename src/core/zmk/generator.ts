import type { KeyBinding, KeymapProject, Layer, PhysicalLayout } from './types';
import { wrapWithModifiers } from './keycodes';
import { generateMacrosBlock } from './macros';
import { getLayoutById } from '../../layouts';

export function serializeBinding( binding: KeyBinding ): string {
	switch ( binding.type ) {
		case 'trans':
			return '&trans';

		case 'none':
			return '&none';

		case 'kp':
			return `&kp ${ wrapWithModifiers( binding.code, binding.modifiers ) }`;

		case 'mt':
			return `&mt ${ binding.hold } ${ binding.tap }`;

		case 'lt':
			return `&lt ${ binding.layerIndex } ${ binding.tap }`;

		case 'mo':
			return `&mo ${ binding.layerIndex }`;

		case 'to':
			return `&to ${ binding.layerIndex }`;

		case 'tog':
			return `&tog ${ binding.layerIndex }`;

		case 'sl':
			return `&sl ${ binding.layerIndex }`;

		case 'mkp':
			return `&mkp ${ binding.button }`;

		case 'msc':
			return `&msc ${ binding.direction }`;

		case 'mmv':
			return `&mmv ${ binding.direction }`;

		case 'bt':
			return binding.index !== undefined
				? `&bt ${ binding.command } ${ binding.index }`
				: `&bt ${ binding.command }`;

		case 'system':
			return binding.action === 'bootloader' ? '&bootloader' : '&sys_reset';

		case 'raw':
			return binding.raw.trim();
	}
}

function sanitizeNodeName( layer: Layer, index: number ): string {
	if ( layer.nodeName && /^[A-Za-z_][A-Za-z0-9_-]*$/.test( layer.nodeName ) ) {
		return layer.nodeName;
	}

	const slug: string = layer.name
		.toLowerCase()
		.normalize( 'NFD' )
		.replace( /[\u0300-\u036f]/g, '' )
		.replace( /[^a-z0-9]+/g, '_' )
		.replace( /^_+|_+$/g, '' );

	return slug ? `${ slug }_layer` : `layer_${ index }`;
}

function formatLayerRows( bindings: KeyBinding[], rowSizes: number[] ): string[] {
	const tokens: string[] = bindings.map( serializeBinding );
	const rows: string[][] = [];
	let offset: number = 0;

	for ( const size of rowSizes ) {
		if ( offset >= tokens.length ) {
			break;
		}

		rows.push( tokens.slice( offset, offset + size ) );
		offset += size;
	}

	// Si sobran teclas respecto al layout, agregarlas en una fila extra para no perderlas
	if ( offset < tokens.length ) {
		rows.push( tokens.slice( offset ) );
	}

	const maxCols: number = rows.reduce( ( max: number, r: string[] ): number => Math.max( max, r.length ), 0 );
	const colWidths: number[] = Array( maxCols ).fill( 0 );

	for ( const row of rows ) {
		for ( let c: number = 0; c < row.length; c++ ) {
			colWidths[ c ] = Math.max( colWidths[ c ], row[ c ].length );
		}
	}

	return rows.map( ( row: string[] ): string =>
		row
			.map( ( token: string, colIdx: number ): string =>
				colIdx === row.length - 1 ? token : token.padEnd( colWidths[ colIdx ], ' ' ),
			)
			.join( '  ' ),
	);
}

export function generateLayerBindingsCode( layer: Layer, layout: PhysicalLayout ): string {
	const formattedRows: string[] = formatLayerRows( layer.bindings, layout.rowSizes );
	const indentedRows: string = formattedRows.map( ( line: string ): string => `\t${ line }` ).join( '\n' );

	return [
		`bindings = <`,
		indentedRows,
		`>;`,
	].join( '\n' );
}

export function generateKeymap( project: KeymapProject, layoutOverride?: PhysicalLayout ): string {
	const layout: PhysicalLayout = layoutOverride ?? getLayoutById( project.layoutId );
	const layerBlocks: string[] = project.layers.map( ( layer: Layer, index: number ): string => {
		const nodeName: string = sanitizeNodeName( layer, index );
		const formattedRows: string[] = formatLayerRows( layer.bindings, layout.rowSizes );
		const indentedRows: string = formattedRows.map( ( line: string ): string => `\t\t\t\t${ line }` ).join( '\n' );

		return [
			`\t\t${ nodeName } {`,
			`\t\t\tlabel = "${ layer.name.replace( /"/g, '\\"' ) }";`,
			`\t\t\tbindings = <`,
			indentedRows,
			`\t\t\t>;`,
			`\t\t};`,
		].join( '\n' );
	});

	const keymapBlock: string = [
		`\tkeymap {`,
		`\t\tcompatible = "zmk,keymap";`,
		'',
		layerBlocks.join( '\n\n' ),
		`\t};`,
	].join( '\n' );

	const preamble: string = project.preamble.trimEnd();
	const postamble: string = project.postamble.trimStart();
	const pendingMacros = ( project.macros ?? [] ).filter(
		( m ): boolean => !preamble.includes( `${ m.name }:` ),
	);
	const macrosBlock: string = pendingMacros.length > 0 ? generateMacrosBlock( pendingMacros ) : '';
	const injectedSection: string = macrosBlock ? `${ macrosBlock }\n\n` : '';

	if ( preamble && postamble ) {
		const hasOpenRoot: boolean = /\/\s*\{/.test( preamble );
		if ( hasOpenRoot ) {
			return `${ preamble }\n\n${ injectedSection }${ keymapBlock }\n\n${ postamble }\n`;
		}

		return `${ preamble }\n\n/ {\n${ injectedSection }${ keymapBlock }\n};\n\n${ postamble }\n`;
	}

	if ( preamble ) {
		const trimmed: string = preamble.trimEnd();
		// Si el preamble termina con "};" del nodo raíz, insertar el keymap antes del cierre
		if ( trimmed.endsWith( '};' ) && /\/\s*\{/.test( trimmed ) ) {
			const withoutRootClose: string = trimmed.slice( 0, -2 ).trimEnd();
			return `${ withoutRootClose }\n\n${ injectedSection }${ keymapBlock }\n};\n`;
		}

		return `${ trimmed }\n\n/ {\n${ injectedSection }${ keymapBlock }\n};\n`;
	}

	return `/ {\n${ injectedSection }${ keymapBlock }\n};\n`;
}
