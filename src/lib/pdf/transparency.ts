import { PDFDict, PDFName, PDFNumber } from "pdf-lib";
import type { PDFDocument, PDFObject } from "pdf-lib";

function asDict(document: PDFDocument, value: PDFObject | undefined): PDFDict | null {
  if (!value) return null;
  const resolved = document.context.lookup(value) ?? value;
  return resolved instanceof PDFDict ? resolved : null;
}

/**
 * Menghilangkan transparansi halaman: nilai alfa ExtGState (`ca` / `CA`),
 * soft mask, dan blend mode. Dipakai mode "ratakan penuh" supaya PDF tampil
 * sama di semua penampil dan printer, termasuk yang mengabaikan transparansi.
 *
 * pdf-lib tidak menyediakan API untuk ini, jadi resource halaman dibaca
 * langsung. Fungsi ini aman dipanggil pada PDF yang tidak punya ExtGState.
 */
export function removePageTransparency(document: PDFDocument): number {
  let changedStates = 0;

  for (const page of document.getPages()) {
    const resources = page.node.Resources();
    if (!resources) continue;

    const states = asDict(document, resources.get(PDFName.of("ExtGState")));
    if (!states) continue;

    for (const [, value] of states.entries()) {
      const state = asDict(document, value);
      if (!state) continue;

      let changed = false;

      for (const key of ["ca", "CA"]) {
        const name = PDFName.of(key);
        const alpha = document.context.lookup(state.get(name));
        if (alpha instanceof PDFNumber && alpha.asNumber() < 1) {
          state.set(name, PDFNumber.of(1));
          changed = true;
        }
      }

      for (const key of ["SMask", "BM"]) {
        const name = PDFName.of(key);
        if (!state.has(name)) continue;
        state.delete(name);
        changed = true;
      }

      if (changed) changedStates += 1;
    }
  }

  return changedStates;
}

/** Menghapus semua anotasi yang bukan widget formulir (tautan, komentar, cap). */
export function stripNonFormAnnotations(document: PDFDocument): number {
  let removed = 0;

  for (const page of document.getPages()) {
    const annots = page.node.Annots();
    if (!annots) continue;

    for (let index = annots.size() - 1; index >= 0; index -= 1) {
      const entry = document.context.lookup(annots.get(index));
      const dict = entry instanceof PDFDict ? entry : null;
      if (dict?.get(PDFName.of("Subtype")) === PDFName.of("Widget")) continue;
      annots.remove(index);
      removed += 1;
    }

    if (annots.size() === 0) {
      page.node.delete(PDFName.of("Annots"));
    }
  }

  return removed;
}
