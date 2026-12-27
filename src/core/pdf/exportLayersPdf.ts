import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export interface ExportLayersPdfOptions {
	pageElements	: HTMLElement[];
	fileName		: string;
}

const PAGE_WIDTH_MM: number = 297;
const PAGE_HEIGHT_MM: number = 210;

async function captureElementAsPng( element: HTMLElement ): Promise<string> {
	try {
		return await toPng( element, {
			pixelRatio		: 4,
			backgroundColor	: '#07080b',
			cacheBust		: true,
		} );
	} catch {
		try {
			return await toPng( element, {
				pixelRatio		: 3,
				backgroundColor	: '#07080b',
				cacheBust		: true,
			} );
		} catch {
			return await toPng( element, {
				pixelRatio		: 3,
				backgroundColor	: '#07080b',
				cacheBust		: true,
				skipFonts		: true,
			} );
		}
	}
}

export async function exportLayersToPdf( options: ExportLayersPdfOptions ): Promise<void> {
	const pdf: jsPDF = new jsPDF({
		orientation	: 'landscape',
		unit		: 'mm',
		format		: 'a4',
		compress	: true,
	});

	for ( let i: number = 0; i < options.pageElements.length; i += 1 ) {
		const pageEl: HTMLElement = options.pageElements[ i ];

		if ( i > 0 ) {
			pdf.addPage( 'a4', 'landscape' );
		}

		pdf.setFillColor( 7, 8, 11 );
		pdf.rect( 0, 0, PAGE_WIDTH_MM, PAGE_HEIGHT_MM, 'F' );

		const dataUrl: string = await captureElementAsPng( pageEl );
		pdf.addImage( dataUrl, 'PNG', 0, 0, PAGE_WIDTH_MM, PAGE_HEIGHT_MM, undefined, 'MEDIUM' );
	}

	pdf.save( options.fileName );
}
