export type Hand = 'left' | 'right';

export type ModifierCode = 'LC' | 'LS' | 'LA' | 'LG' | 'RA';

export type KeymapLocale = 'ES' | 'LATAM' | 'US';

export type AssignMode = 'kp' | 'mt' | 'lt';

export type MouseButtonCode = 'LCLK' | 'RCLK' | 'MCLK' | 'MB4' | 'MB5';

export type ScrollDirection = 'SCRL_UP' | 'SCRL_DOWN' | 'SCRL_LEFT' | 'SCRL_RIGHT';

export type MoveDirection = 'MOVE_UP' | 'MOVE_DOWN' | 'MOVE_LEFT' | 'MOVE_RIGHT';

export type SystemActionCode = 'bootloader' | 'sys_reset';

export type ValidationSeverity = 'error' | 'warning';

export type CustomBehaviorKind = 'behavior' | 'macro' | 'combo';

export interface PhysicalKey {
	index		: number;
	x			: number;
	y			: number;
	r?			: number;
	w?			: number;
	h?			: number;
	row			: number;
	col			: number;
	hand		: Hand;
	isThumb?	: boolean;
}

export interface TrackballSpec {
	side	: Hand;
	x		: number;
	y		: number;
	radius	: number;
}

export interface PhysicalLayout {
	id			: string;
	name		: string;
	description	: string;
	keyCount	: number;
	rowSizes	: number[];
	trackball?	: TrackballSpec;
	keys		: PhysicalKey[];
}

export interface KpBinding {
	type		: 'kp';
	code		: string;
	modifiers	: ModifierCode[];
}

export interface MtBinding {
	type	: 'mt';
	hold	: string;
	tap		: string;
}

export interface LtBinding {
	type		: 'lt';
	layerIndex	: number;
	tap			: string;
}

export interface MoBinding {
	type		: 'mo';
	layerIndex	: number;
}

export interface ToBinding {
	type		: 'to';
	layerIndex	: number;
}

export interface TogBinding {
	type		: 'tog';
	layerIndex	: number;
}

export interface SlBinding {
	type		: 'sl';
	layerIndex	: number;
}

export interface MkpBinding {
	type	: 'mkp';
	button	: MouseButtonCode;
}

export interface MscBinding {
	type		: 'msc';
	direction	: ScrollDirection;
}

export interface MmvBinding {
	type		: 'mmv';
	direction	: MoveDirection;
}

export interface BtBinding {
	type	: 'bt';
	command	: string;
	index?	: number;
}

export interface SystemBinding {
	type	: 'system';
	action	: SystemActionCode;
}

export interface TransBinding {
	type	: 'trans';
}

export interface NoneBinding {
	type	: 'none';
}

export interface RawBinding {
	type	: 'raw';
	raw		: string;
}

export type KeyBinding =
	| KpBinding
	| MtBinding
	| LtBinding
	| MoBinding
	| ToBinding
	| TogBinding
	| SlBinding
	| MkpBinding
	| MscBinding
	| MmvBinding
	| BtBinding
	| SystemBinding
	| TransBinding
	| NoneBinding
	| RawBinding;

export interface CustomBehaviorDef {
	name			: string;
	kind			: CustomBehaviorKind;
	rawLabel		: string;
	description?	: string;
}

export interface Layer {
	id			: string;
	nodeName	: string;
	name		: string;
	color		: string;
	bindings	: KeyBinding[];
}

export interface ValidationIssue {
	id			: string;
	severity	: ValidationSeverity;
	message		: string;
	layerIndex?	: number;
}

export type MacroStepKind = 'tap' | 'press' | 'release' | 'wait' | 'pause_for_release';

export type MacroMode = 'oneshot' | 'repeat' | 'hold_release';

export interface MacroStep {
	id			: string;
	kind		: MacroStepKind;
	keyCode?	: string;
	waitMs?		: number;
}

export interface MacroDefinition {
	id			: string;
	name		: string;
	label		: string;
	mode		: MacroMode;
	repeatCount	: number;
	tapMs		: number;
	waitMs		: number;
	steps		: MacroStep[];
}

export interface KeymapProject {
	layoutId		: string;
	mirrored		: boolean;
	keymapLocale	: KeymapLocale;
	preamble		: string;
	postamble		: string;
	customBehaviors	: CustomBehaviorDef[];
	macros?			: MacroDefinition[];
	layers			: Layer[];
}

export interface KeycodeDef {
	code		: string;
	labelUS		: string;
	labelES?	: string;
	labelLATAM?	: string;
	shortLabel?	: string;
	category	: 'alpha' | 'number' | 'symbol' | 'modifier' | 'nav' | 'fn' | 'numpad' | 'media' | 'system';
	width?		: number;
}

export type ActionIconId =
	| 'smile'
	| 'activity'
	| 'layout-grid'
	| 'app-window'
	| 'monitor-left'
	| 'monitor-right'
	| 'minimize'
	| 'maximize'
	| 'tab-prev'
	| 'tab-next'
	| 'camera'
	| 'clipboard'
	| 'close'
	| 'lock'
	| 'desktop'
	| 'folder'
	| 'terminal'
	| 'settings'
	| 'displays'
	| 'volume-up'
	| 'volume-down'
	| 'volume-mute'
	| 'play'
	| 'next'
	| 'prev'
	| 'stop'
	| 'sun-up'
	| 'sun-down'
	| 'search'
	| 'back'
	| 'forward'
	| 'mouse-left'
	| 'mouse-right'
	| 'mouse-mid'
	| 'mouse-back'
	| 'mouse-fwd'
	| 'scroll-up'
	| 'scroll-down'
	| 'scroll-left'
	| 'scroll-right'
	| 'move-up'
	| 'move-down'
	| 'move-left'
	| 'move-right'
	| 'bt'
	| 'bt-off'
	| 'bootloader'
	| 'reset'
	| 'layer-mo'
	| 'layer-to'
	| 'layer-tog'
	| 'layer-sl'
	| 'trans'
	| 'none'
	| 'custom'
	| 'copy'
	| 'paste'
	| 'undo'
	| 'redo'
	| 'power'
	| 'sleep'
	| 'reboot'
	| 'calculator'
	| 'cut'
	| 'save'
	| 'select-all'
	| 'power-menu'
	| 'task-view'
	| 'desk-left'
	| 'desk-right'
	| 'tab-close';

export interface BindingDisplay {
	primary		: string;
	secondary?	: string;
	badge?		: string;
	icon?		: ActionIconId;
	category	: 'normal' | 'mod' | 'shortcut' | 'layer' | 'mouse' | 'media' | 'bt' | 'system' | 'trans' | 'none' | 'custom';
}
