import * as pdfjsLib from 'pdfjs-dist';
import ePub from 'epubjs';

// @ts-ignore
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const parsePdf = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n\n';
  }

  return fullText;
};

export const parseEpub = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        if (!e.target?.result) throw new Error("Failed to read file");
        const book = ePub(e.target.result as ArrayBuffer);
        await book.ready;

        const spine = book.spine;
        let fullText = '';

        // Iterate over all spine items (chapters/sections)
        for (const item of (spine as any).items) {
          const doc = await item.load(book.load.bind(book));
          // Extract text from the loaded document body
          if (doc && doc.body) {
            fullText += doc.body.innerText + '\n\n';
          }
        }

        resolve(fullText);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};

export const parseTextFile = async (file: File): Promise<string> => {
  return await file.text();
};