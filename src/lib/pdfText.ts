// Reads the text out of a PDF inside the browser. The file is never uploaded.
import { MAX_NOTES_CHARS, MAX_PDF_BYTES, MAX_PDF_PAGES } from "@/lib/limits";

// An error whose message is safe and helpful to show on screen.
export class PdfError extends Error {}

export async function readPdfText(file: File) {
  if (file.size > MAX_PDF_BYTES) {
    throw new PdfError(`That PDF is too big. The limit is ${MAX_PDF_BYTES / 1024 / 1024} MB.`);
  }

  try {
    // Loaded only when needed, so the app stays fast for everyone else.
    // "legacy" is the version that also works on older phones.
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();

    const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
    try {
      const pdf = await task.promise;
      const pageCount = Math.min(pdf.numPages, MAX_PDF_PAGES);
      let text = "";
      let pagesRead = 0;
      while (pagesRead < pageCount && text.length <= MAX_NOTES_CHARS) {
        const page = await pdf.getPage(++pagesRead);
        const content = await page.getTextContent();
        for (const item of content.items) {
          if ("str" in item) text += item.str + (item.hasEOL ? "\n" : "");
        }
        text += "\n";
      }
      text = text.trim();
      if (!text) {
        throw new PdfError(
          "No text found. This PDF may be scanned pictures. Type or paste the notes instead.",
        );
      }
      return {
        text: text.slice(0, MAX_NOTES_CHARS),
        trimmed: text.length > MAX_NOTES_CHARS || pagesRead < pdf.numPages,
      };
    } finally {
      await task.destroy();
    }
  } catch (error) {
    if (error instanceof PdfError) throw error;
    if (error instanceof Error && error.name === "PasswordException") {
      throw new PdfError("That PDF is password-protected. Use an unlocked copy.");
    }
    console.error("PDF reading failed:", error);
    throw new PdfError("Could not read that PDF. It may be damaged. Try pasting the text instead.");
  }
}
