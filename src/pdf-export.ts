// pdf-export.ts - PDF Generation with front & back cards
import jsPDF from 'jspdf';
import type { UnoCard } from './cards';
import { renderCard, renderCardBack } from './cards';

// Convert SVG string to image data URL
function svgToDataUrl(svgString: string): string {
    const encoded = encodeURIComponent(svgString);
    return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

// Convert SVG to canvas image
function svgToImage(svgString: string, width: number, height: number): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = svgToDataUrl(svgString);
    });
}

// Draw an image onto a canvas and get PNG data
async function svgToPng(svgString: string, width: number, height: number): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = width * 2; // 2x for quality
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(2, 2);

    const img = await svgToImage(svgString, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/png');
}

export async function exportPDF(cards: UnoCard[], backText: string = 'UNO') {
    // A4 dimensions in mm
    const pageW = 210;
    const pageH = 297;
    const margin = 10;

    // Card size in mm (real UNO: 56mm x 87mm)
    const cardW = 56;
    const cardH = 87;

    // Cards per page: 3 columns × 3 rows = 9 cards
    const cols = 3;
    const rows = 3;
    const cardsPerPage = cols * rows;

    // Spacing
    const totalCardsW = cols * cardW;
    const totalCardsH = rows * cardH;
    const gapX = (pageW - 2 * margin - totalCardsW) / (cols - 1);
    const gapY = (pageH - 2 * margin - totalCardsH) / (rows - 1);

    const startX = margin + (pageW - 2 * margin - totalCardsW - gapX * (cols - 1)) / 2;
    const startY = margin + (pageH - 2 * margin - totalCardsH - gapY * (rows - 1)) / 2;

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Render size for quality
    const renderW = 280;
    const renderH = Math.round(renderW * 1.55);

    // Process cards in batches of 9
    const totalPages = Math.ceil(cards.length / cardsPerPage);

    for (let page = 0; page < totalPages; page++) {
        const pageCards = cards.slice(page * cardsPerPage, (page + 1) * cardsPerPage);

        // === FRONT PAGE ===
        if (page > 0) pdf.addPage();

        // Light cut guides
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.2);

        for (let i = 0; i < pageCards.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * (cardW + gapX);
            const y = startY + row * (cardH + gapY);

            // Draw cut guide
            pdf.rect(x, y, cardW, cardH);

            // Render card SVG to PNG
            const svg = renderCard(pageCards[i], renderW);
            try {
                const pngData = await svgToPng(svg, renderW, renderH);
                pdf.addImage(pngData, 'PNG', x + 0.5, y + 0.5, cardW - 1, cardH - 1);
            } catch (e) {
                console.error('Error rendering card:', pageCards[i].id, e);
            }
        }

        // === BACK PAGE (mirrored for double-sided printing) ===
        pdf.addPage();

        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.2);

        const backSvg = renderCardBack(backText, renderW);
        let backPng: string;
        try {
            backPng = await svgToPng(backSvg, renderW, renderH);
        } catch (e) {
            console.error('Error rendering back:', e);
            continue;
        }

        for (let i = 0; i < pageCards.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            // Mirror horizontally for double-sided printing
            const mirroredCol = cols - 1 - col;
            const x = startX + mirroredCol * (cardW + gapX);
            const y = startY + row * (cardH + gapY);

            pdf.rect(x, y, cardW, cardH);
            pdf.addImage(backPng, 'PNG', x + 0.5, y + 0.5, cardW - 1, cardH - 1);
        }
    }

    pdf.save('UNO_Personnalise_Saint_Valentin.pdf');
}
