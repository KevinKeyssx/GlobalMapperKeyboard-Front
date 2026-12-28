import type { JSX } from 'solid-js';
import {
	Activity,
	AppWindow,
	ArrowDownToLine,
	ArrowLeft,
	ArrowLeftRight,
	ArrowRight,
	Ban,
	Bluetooth,
	BluetoothOff,
	Calculator,
	Camera,
	CheckSquare,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	CircleDot,
	Clipboard,
	Columns2,
	Copy,
	Cpu,
	FolderOpen,
	Layers,
	LayoutGrid,
	Lock,
	Maximize2,
	Minimize2,
	Monitor,
	Moon,
	MousePointer2,
	MousePointerClick,
	MoveDown,
	MoveLeft,
	MoveRight,
	MoveUp,
	Play,
	Power,
	Redo2,
	RefreshCw,
	Repeat,
	RotateCcw,
	Save,
	Scissors,
	Search,
	Settings,
	ShieldAlert,
	SkipBack,
	SkipForward,
	Smile,
	Square,
	Sun,
	SunDim,
	Terminal,
	Undo2,
	Volume1,
	Volume2,
	VolumeX,
	Wrench,
	X,
	XCircle,
	Zap,
} from 'lucide-solid';
import type { ActionIconId } from '../core/zmk/types';

interface ActionIconProps {
	id		: ActionIconId;
	class?	: string;
}

export default function ActionIcon( props: ActionIconProps ): JSX.Element {
	const cls = (): string => props.class ?? 'w-4 h-4';

	switch ( props.id ) {
		case 'smile':
			return <Smile class={ cls() } />;
		case 'activity':
			return <Activity class={ cls() } />;
		case 'layout-grid':
			return <LayoutGrid class={ cls() } />;
		case 'app-window':
			return <AppWindow class={ cls() } />;
		case 'monitor-left':
			return <ArrowLeft class={ cls() } />;
		case 'monitor-right':
			return <ArrowRight class={ cls() } />;
		case 'minimize':
			return <Minimize2 class={ cls() } />;
		case 'maximize':
			return <Maximize2 class={ cls() } />;
		case 'tab-prev':
			return <ChevronLeft class={ cls() } />;
		case 'tab-next':
			return <ChevronRight class={ cls() } />;
		case 'camera':
			return <Camera class={ cls() } />;
		case 'clipboard':
			return <Clipboard class={ cls() } />;
		case 'close':
			return <X class={ cls() } />;
		case 'lock':
			return <Lock class={ cls() } />;
		case 'desktop':
			return <Monitor class={ cls() } />;
		case 'folder':
			return <FolderOpen class={ cls() } />;
		case 'terminal':
			return <Terminal class={ cls() } />;
		case 'settings':
			return <Settings class={ cls() } />;
		case 'displays':
			return <ArrowLeftRight class={ cls() } />;
		case 'volume-up':
			return <Volume2 class={ cls() } />;
		case 'volume-down':
			return <Volume1 class={ cls() } />;
		case 'volume-mute':
			return <VolumeX class={ cls() } />;
		case 'play':
			return <Play class={ cls() } />;
		case 'next':
			return <SkipForward class={ cls() } />;
		case 'prev':
			return <SkipBack class={ cls() } />;
		case 'stop':
			return <Square class={ cls() } />;
		case 'sun-up':
			return <Sun class={ cls() } />;
		case 'sun-down':
			return <SunDim class={ cls() } />;
		case 'search':
			return <Search class={ cls() } />;
		case 'back':
			return <ChevronLeft class={ cls() } />;
		case 'forward':
			return <ChevronRight class={ cls() } />;
		case 'mouse-left':
			return <MousePointerClick class={ cls() } />;
		case 'mouse-right':
			return <MousePointer2 class={ cls() } />;
		case 'mouse-mid':
			return <CircleDot class={ cls() } />;
		case 'mouse-back':
			return <ChevronLeft class={ cls() } />;
		case 'mouse-fwd':
			return <ChevronRight class={ cls() } />;
		case 'scroll-up':
			return <ChevronUp class={ cls() } />;
		case 'scroll-down':
			return <ChevronDown class={ cls() } />;
		case 'scroll-left':
			return <ChevronLeft class={ cls() } />;
		case 'scroll-right':
			return <ChevronRight class={ cls() } />;
		case 'move-up':
			return <MoveUp class={ cls() } />;
		case 'move-down':
			return <MoveDown class={ cls() } />;
		case 'move-left':
			return <MoveLeft class={ cls() } />;
		case 'move-right':
			return <MoveRight class={ cls() } />;
		case 'bt':
			return <Bluetooth class={ cls() } />;
		case 'bt-off':
			return <BluetoothOff class={ cls() } />;
		case 'bootloader':
			return <Cpu class={ cls() } />;
		case 'reset':
			return <RotateCcw class={ cls() } />;
		case 'layer-mo':
			return <Layers class={ cls() } />;
		case 'layer-to':
			return <ArrowRight class={ cls() } />;
		case 'layer-tog':
			return <Repeat class={ cls() } />;
		case 'layer-sl':
			return <Zap class={ cls() } />;
		case 'trans':
			return <ArrowDownToLine class={ cls() } />;
		case 'none':
			return <Ban class={ cls() } />;
		case 'custom':
			return <Wrench class={ cls() } />;
		case 'copy':
			return <Copy class={ cls() } />;
		case 'paste':
			return <Clipboard class={ cls() } />;
		case 'undo':
			return <Undo2 class={ cls() } />;
		case 'redo':
			return <Redo2 class={ cls() } />;
		case 'power':
			return <Power class={ cls() } />;
		case 'sleep':
			return <Moon class={ cls() } />;
		case 'reboot':
			return <RefreshCw class={ cls() } />;
		case 'calculator':
			return <Calculator class={ cls() } />;
		case 'cut':
			return <Scissors class={ cls() } />;
		case 'save':
			return <Save class={ cls() } />;
		case 'select-all':
			return <CheckSquare class={ cls() } />;
		case 'power-menu':
			return <ShieldAlert class={ cls() } />;
		case 'task-view':
			return <Columns2 class={ cls() } />;
		case 'desk-left':
			return <ChevronLeft class={ cls() } />;
		case 'desk-right':
			return <ChevronRight class={ cls() } />;
		case 'tab-close':
			return <XCircle class={ cls() } />;
	}
}
