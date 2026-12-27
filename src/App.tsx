import { Show, onCleanup, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import HeaderBar from './components/HeaderBar';
import StudioBanner from './components/StudioBanner';
import LayerTabs from './components/LayerTabs';
import KeyboardCanvas from './components/KeyboardCanvas';
import ActionPanel from './components/ActionPanel/ActionPanel';
import ImportModal from './components/ImportModal';
import CodePreviewDrawer from './components/CodePreviewDrawer';
import { keymapStore } from './store/keymapStore';

export default function App(): JSX.Element {
	const handleKeyDown = ( event: KeyboardEvent ): void => {
		const target: HTMLElement | null = event.target as HTMLElement | null;
		const isInput: boolean = Boolean(
			target && ( target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' ),
		);

		// Undo / Redo
		if ( ( event.ctrlKey || event.metaKey ) && !event.altKey ) {
			const lower: string = event.key.toLowerCase();

			if ( lower === 'z' && !isInput ) {
				event.preventDefault();

				if ( event.shiftKey ) {
					keymapStore.redo();
				} else {
					keymapStore.undo();
				}

				return;
			}

			if ( lower === 'y' && !isInput ) {
				event.preventDefault();
				keymapStore.redo();
				return;
			}
		}

		if ( isInput || keymapStore.importModalOpen() ) {
			return;
		}

		const totalKeys: number = keymapStore.currentLayout().keyCount;

		if ( event.key === 'ArrowRight' ) {
			event.preventDefault();
			keymapStore.setSelectedKeyIndex( ( prev: number ): number => ( prev + 1 ) % totalKeys );
		} else if ( event.key === 'ArrowLeft' ) {
			event.preventDefault();
			keymapStore.setSelectedKeyIndex( ( prev: number ): number => ( prev - 1 + totalKeys ) % totalKeys );
		} else if ( event.key === 'ArrowDown' ) {
			event.preventDefault();
			keymapStore.setSelectedKeyIndex( ( prev: number ): number => Math.min( totalKeys - 1, prev + 10 ) );
		} else if ( event.key === 'ArrowUp' ) {
			event.preventDefault();
			keymapStore.setSelectedKeyIndex( ( prev: number ): number => Math.max( 0, prev - 10 ) );
		} else if ( event.key === 'Escape' && keymapStore.drawerOpen() ) {
			keymapStore.setDrawerOpen( false );
		}
	};

	onMount( (): void => {
		window.addEventListener( 'keydown', handleKeyDown );
	});

	onCleanup( (): void => {
		window.removeEventListener( 'keydown', handleKeyDown );
	});

	return (
		<div class="h-screen w-screen overflow-hidden flex flex-col studio-bg text-zinc-100">
			<HeaderBar />
			<StudioBanner />
			<LayerTabs />
			<KeyboardCanvas />
			<ActionPanel />
			<ImportModal />
			<CodePreviewDrawer />

			{/* Toast flotante */}
			<Show when={ keymapStore.toastMessage() }>
				<div class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full glass-surface text-xs font-medium text-zinc-100 shadow-2xl pointer-events-none">
					{ keymapStore.toastMessage() }
				</div>
			</Show>
		</div>
	);
}
