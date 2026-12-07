import { jsPDF } from "jspdf";
import autoTable, { type CellHookData } from "jspdf-autotable";
import { dayKey, formatDate, formatTime } from "@/lib/dates";
import { SHIFT_LABELS, type Review } from "@/types/review";

/*
 * jsPDF cannot shape Sinhala: vowel signs and conjuncts come out broken, even
 * with a Sinhala font embedded. Cells containing such text are therefore drawn
 * by the browser (which shapes it correctly) onto a canvas and placed in the
 * table as an image. Plain Latin text stays as real, selectable PDF text.
 */
const NEEDS_CANVAS = /[^\n\r\t\x20-\x7E\xA0-\xFF–—‘’“”•…]/;

const FONT_SIZE_PT = 8.5;
const PADDING_MM = 2;
const PT_TO_MM = 25.4 / 72;
const LINE_MM = FONT_SIZE_PT * PT_TO_MM * 1.6;
const SCALE = 12; // canvas pixels per mm (about 300 dpi)
const CANVAS_FONT = `${FONT_SIZE_PT * PT_TO_MM * SCALE}px "Noto Sans Sinhala", Helvetica, Arial, sans-serif`;

const COLUMN_WIDTHS = [10, 25, 42, 23, 17, 33, 119]; // 269 mm = A4 landscape minus margins

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  // Split by grapheme so a long word never breaks in the middle of a letter.
  const segmenter = new Intl.Segmenter("si", { granularity: "grapheme" });
  const lines: string[] = [];

  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const { segment } of segmenter.segment(word)) {
        if (line && ctx.measureText(line + segment).width > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += segment;
      }
    }
    lines.push(line);
  }
  return lines;
}

function createContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.font = CANVAS_FONT;
  return ctx;
}

function renderLines(lines: string[], widthMm: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(widthMm * SCALE);
  canvas.height = Math.ceil(lines.length * LINE_MM * SCALE);
  const ctx = createContext(canvas);
  ctx.fillStyle = "#1e293b";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => ctx.fillText(line, 0, (i + 0.5) * LINE_MM * SCALE));
  return canvas;
}

/** Keeps a comment made mostly of line breaks from growing taller than a page. */
function tidy(text: string): string {
  const clean = text.replace(/\r/g, "").replace(/\t/g, " ");
  return clean.split("\n").length > 15 ? clean.replace(/\n+/g, " ") : clean;
}

export async function exportReviewsPdf(reviews: Review[]): Promise<void> {
  // Make sure the Sinhala web font is loaded before drawing on a canvas.
  await document.fonts.load(CANVAS_FONT, "සිංහල");

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const good = reviews.filter((r) => r.reviewType === "Good").length;
  const now = new Date();

  doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(30, 27, 75);
  doc.text("Employee Review Report", margin, 16);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(100, 116, 139);
  doc.text(`Generated: ${formatDate(now)}, ${formatTime(now)} (Sri Lanka time)`, margin, 22);
  doc.text(
    `Total: ${reviews.length}    Good: ${good}    Bad: ${reviews.length - good}`,
    pageWidth - margin,
    22,
    { align: "right" },
  );

  const body = reviews.map((r, i) => [
    String(i + 1),
    `${formatDate(r.createdAt)}\n${formatTime(r.createdAt)}`,
    tidy(r.name),
    r.epfNumber,
    r.reviewType,
    SHIFT_LABELS[r.shift],
    tidy(r.comment),
  ]);

  const measure = createContext(document.createElement("canvas"));
  const canvasCells = new Map<string, string[]>();
  const keyOf = (data: CellHookData) => `${data.row.index}:${data.column.index}`;

  autoTable(doc, {
    startY: 27,
    margin: { left: margin, right: margin, top: 14, bottom: 16 },
    head: [["#", "Date & Time", "Name with Initials", "EPF No.", "Review", "Shift", "Comment"]],
    body,
    theme: "grid",
    rowPageBreak: "avoid",
    styles: {
      font: "helvetica",
      fontSize: FONT_SIZE_PT,
      cellPadding: PADDING_MM,
      overflow: "linebreak",
      valign: "top",
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.1,
    },
    headStyles: { fillColor: [55, 48, 163], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: Object.fromEntries(COLUMN_WIDTHS.map((w, i) => [i, { cellWidth: w }])),
    didParseCell: (data) => {
      if (data.section !== "body") return;
      const raw = String(data.cell.raw);
      if (data.column.index === 4) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = raw === "Good" ? [4, 120, 87] : [190, 18, 60];
      }
      if (NEEDS_CANVAS.test(raw)) {
        const width = COLUMN_WIDTHS[data.column.index] - PADDING_MM * 2;
        const lines = wrapText(measure, raw, width * SCALE);
        canvasCells.set(keyOf(data), lines);
        data.cell.text = [""];
        data.cell.styles.minCellHeight = lines.length * LINE_MM + PADDING_MM * 2;
      }
    },
    didDrawCell: (data) => {
      if (data.section !== "body") return;
      const lines = canvasCells.get(keyOf(data));
      if (!lines) return;
      const width = COLUMN_WIDTHS[data.column.index] - PADDING_MM * 2;
      doc.addImage(
        renderLines(lines, width),
        "PNG",
        data.cell.x + PADDING_MM,
        data.cell.y + PADDING_MM,
        width,
        lines.length * LINE_MM,
        undefined,
        "FAST",
      );
    },
  });

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(100, 116, 139);
    doc.text("Confidential – for authorised administrators only", margin, pageHeight - 8);
    doc.text(`Page ${page} of ${pages}`, pageWidth - margin, pageHeight - 8, { align: "right" });
  }

  doc.save(`reviews-${dayKey(now)}.pdf`);
}
