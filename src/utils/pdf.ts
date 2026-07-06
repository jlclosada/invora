export interface ExportOptions {
  filename: string;
}

/**
 * Render a DOM element to a downloadable A4 PDF, fully client-side.
 * No server, no upload — the file never leaves the user's browser.
 * html2pdf is imported dynamically to keep it out of the main bundle.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  { filename }: ExportOptions,
): Promise<void> {
  const { default: html2pdf } = await import('html2pdf.js');
  const opt = {
    margin: 0,
    filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css'] },
  };
  await html2pdf().set(opt).from(element).save();
}
