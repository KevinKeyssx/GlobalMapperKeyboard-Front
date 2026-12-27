import type { MacroDefinition, MacroStep } from './types';

export function sanitizeMacroName( raw: string ): string {
	const cleaned: string = raw
		.toLowerCase()
		.normalize( 'NFD' )
		.replace( /[\u0300-\u036f]/g, '' )
		.replace( /[^a-z0-9_]+/g, '_' )
		.replace( /^_+|_+$/g, '' );

	if ( !cleaned ) {
		return 'custom_macro';
	}

	return /^\d/.test( cleaned ) ? `m_${ cleaned }` : cleaned;
}

function serializeStep( step: MacroStep ): string | null {
	switch ( step.kind ) {
		case 'tap':
			return step.keyCode ? `&kp ${ step.keyCode }` : null;

		case 'press':
			return step.keyCode ? `&macro_press &kp ${ step.keyCode }` : null;

		case 'release':
			return step.keyCode ? `&macro_release &kp ${ step.keyCode }` : null;

		case 'wait':
			return `&macro_wait_time ${ Math.max( 0, Math.round( step.waitMs ?? 50 ) ) }`;

		case 'pause_for_release':
			return '&macro_pause_for_release';
	}
}

export function generateMacroBindings( macro: MacroDefinition ): string[] {
	if ( macro.steps.length === 0 ) {
		return [];
	}

	if ( macro.mode === 'hold_release' ) {
		const hasExplicitPause: boolean = macro.steps.some(
			( s: MacroStep ): boolean => s.kind === 'pause_for_release',
		);

		if ( hasExplicitPause ) {
			return macro.steps
				.map( serializeStep )
				.filter( ( tok: string | null ): tok is string => tok !== null );
		}

		const pressTokens: string[] = [];
		const releaseTokens: string[] = [];

		for ( const step of macro.steps ) {
			if ( step.keyCode ) {
				pressTokens.push( `&macro_press &kp ${ step.keyCode }` );
				releaseTokens.unshift( `&macro_release &kp ${ step.keyCode }` );
			} else if ( step.kind === 'wait' ) {
				const token: string | null = serializeStep( step );
				if ( token ) {
					pressTokens.push( token );
				}
			}
		}

		return [ ...pressTokens, '&macro_pause_for_release', ...releaseTokens ];
	}

	const baseTokens: string[] = macro.steps
		.map( serializeStep )
		.filter( ( tok: string | null ): tok is string => tok !== null );

	if ( macro.mode === 'repeat' ) {
		const count: number = Math.min( 20, Math.max( 2, Math.round( macro.repeatCount || 2 ) ) );
		const repeated: string[] = [];

		for ( let i: number = 0; i < count; i++ ) {
			repeated.push( ...baseTokens );
		}

		return repeated;
	}

	return baseTokens;
}

export function generateMacroNode( macro: MacroDefinition ): string {
	const name: string = sanitizeMacroName( macro.name || macro.label );
	const waitMs: number = Math.max( 0, Math.round( macro.waitMs ) );
	const tapMs: number = Math.max( 0, Math.round( macro.tapMs ) );
	const bindings: string[] = generateMacroBindings( macro );
	const bindingLine: string = bindings.length > 0 ? bindings.join( ', ' ) : '&kp SPACE';

	return [
		`\t\t${ name }: ${ name } {`,
		`\t\t\tcompatible = "zmk,behavior-macro";`,
		`\t\t\t#binding-cells = <0>;`,
		`\t\t\twait-ms = <${ waitMs }>;`,
		`\t\t\ttap-ms = <${ tapMs }>;`,
		`\t\t\tbindings = <${ bindingLine }>;`,
		`\t\t};`,
	].join( '\n' );
}

export function generateMacrosBlock( macros: MacroDefinition[] ): string {
	if ( macros.length === 0 ) {
		return '';
	}

	const nodes: string = macros.map( generateMacroNode ).join( '\n\n' );
	return `\tmacros {\n${ nodes }\n\t};`;
}

export function createExampleGamingMacro(): MacroDefinition {
	const keys: string[] = [ 'N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N0' ];
	return {
		id			: `macro-${ Date.now() }`,
		name		: 'combo_1_0',
		label		: 'Combo 1 al 0',
		mode		: 'oneshot',
		repeatCount	: 2,
		tapMs		: 25,
		waitMs		: 40,
		steps		: keys.map( ( code: string, idx: number ): MacroStep => ({
			id		: `step-${ idx }-${ code }`,
			kind	: 'tap',
			keyCode	: code,
		}) ),
	};
}

export function createEmptyMacro( existingCount: number ): MacroDefinition {
	const idx: number = existingCount + 1;
	return {
		id			: `macro-${ Date.now() }`,
		name		: `macro_${ idx }`,
		label		: `Macro ${ idx }`,
		mode		: 'oneshot',
		repeatCount	: 2,
		tapMs		: 25,
		waitMs		: 40,
		steps		: [],
	};
}
