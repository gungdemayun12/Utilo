import type { ToolLocalizedFields } from "./tools.en";
import type { OfficeToolId } from "./officeTools";

export const OFFICE_TOOLS_EN: Record<OfficeToolId, ToolLocalizedFields> = {
  "word-to-pdf": {
    name: "Word to PDF",
    wordmark: "Word to PDF",
    description: "Turn a Word document (.docx) into a tidy PDF.",
    detail:
      "Pick a paper size and add page numbers. Headings, paragraphs, lists, and tables come along.",
    h1: "Turn Word documents into PDFs.",
    seoTitle: "Word to PDF Online: DOCX to Tidy PDF",
    seoDescription:
      "Convert DOCX to PDF on your device. Headings, paragraphs, lists, and tables are laid out again; choose paper size and page numbers. No server upload.",
  },
  "word-to-text": {
    name: "Word to Text",
    wordmark: "Word to text",
    description: "Pull clean text out of a Word document (.docx).",
    detail:
      "Every paragraph, list item, and table cell is extracted into a plain text file that is easy to copy.",
    h1: "Extract text from Word documents.",
    seoTitle: "Word to Text: Extract DOCX Text Online",
    seoDescription:
      "Extract text from DOCX files into plain TXT. Paragraphs, lists, and tables keep their order. Runs in your browser with no upload.",
  },
  "word-extract-pages": {
    name: "Extract Word Pages",
    wordmark: "Word pages",
    description: "Take one or a few pages out of a Word document.",
    detail:
      "Word files do not store fixed page boundaries. Utilo converts the DOCX to PDF first, shows the page count, then extracts the pages you pick.",
    h1: "Take one page from a Word document.",
    seoTitle: "Extract Word Pages: Pick Pages from DOCX",
    seoDescription:
      "Extract specific pages from a Word (.docx) file. The document is converted to PDF first so page boundaries are exact, then the chosen pages download as PDF. No upload.",
  },
  "pptx-to-pdf": {
    name: "PowerPoint to PDF",
    wordmark: "PPT to PDF",
    description: "Turn a PowerPoint presentation (.pptx) into a PDF.",
    detail:
      "Each slide becomes one PDF page with its title, bullet points, and table text laid out again.",
    h1: "Turn PowerPoint presentations into PDFs.",
    seoTitle: "PowerPoint to PDF Online: PPTX to PDF",
    seoDescription:
      "Convert PPTX presentations to PDF, one page per slide. Titles and text bullets are laid out again. Runs on your device, no account required.",
  },
  "xlsx-to-csv": {
    name: "Excel to CSV",
    wordmark: "Excel to CSV",
    description: "Turn an Excel spreadsheet (.xlsx) into CSV.",
    detail:
      "Choose the sheet you want and download it as CSV with comma, semicolon, or tab separation.",
    h1: "Turn Excel spreadsheets into CSV.",
    seoTitle: "Excel to CSV Online: XLSX to CSV",
    seoDescription:
      "Convert XLSX files to CSV. Pick a sheet, choose the delimiter, and download. Dates and numbers stay readable. No upload required.",
  },
  "csv-to-xlsx": {
    name: "CSV to Excel",
    wordmark: "CSV to Excel",
    description: "Turn a CSV or delimited TXT table into an Excel spreadsheet (.xlsx).",
    detail:
      "The delimiter is detected automatically, numbers stay numeric, and the first row can become a bold header.",
    h1: "Turn CSV into an Excel spreadsheet.",
    seoTitle: "CSV to Excel Online: CSV to XLSX",
    seoDescription:
      "Convert CSV to XLSX with automatic delimiter detection, numeric columns, and a bold header row. Runs in your browser with no upload.",
  },
  "text-to-word": {
    name: "Text to Word",
    wordmark: "Text to Word",
    description: "Turn text or notes into a Word document (.docx).",
    detail:
      "Paste text, choose font, size, and paper. Lines starting with # become headings, and lines starting with - become bullets.",
    h1: "Turn text into a Word document.",
    seoTitle: "Text to Word Online: TXT to DOCX",
    seoDescription:
      "Turn text, notes, or TXT into a DOCX document. Detect headings from #, bullets from -, pick a font and paper size. No account needed.",
  },
  "csv-to-json": {
    name: "CSV to JSON",
    wordmark: "CSV to JSON",
    description: "Turn a CSV or delimited TXT table into JSON.",
    detail:
      "The first row becomes property names. You can also output arrays of arrays or pretty-printed JSON.",
    h1: "Turn CSV into JSON.",
    seoTitle: "CSV to JSON Online: Convert Tables to JSON",
    seoDescription:
      "Convert CSV to JSON with column headers, automatic delimiter detection, and a result preview. Runs on your device, no upload.",
  },
  "xlsx-to-pdf": {
    name: "Excel to PDF",
    wordmark: "Excel to PDF",
    description: "Turn an Excel spreadsheet (.xlsx) into a tidy PDF.",
    detail:
      "Pick sheets, paper size, orientation, and column scaling. The header row repeats on every page and page numbers are optional.",
    h1: "Turn Excel spreadsheets into PDFs.",
    seoTitle: "Excel to PDF Online: XLSX to Tidy PDF",
    seoDescription:
      "Convert XLSX workbooks to PDF with sheet selection, A4/F4/Letter paper, orientation, column scaling, and page numbers. Runs in your browser with no upload.",
  },
  "xlsx-to-json": {
    name: "Excel to JSON",
    wordmark: "Excel to JSON",
    description: "Convert an Excel spreadsheet (.xlsx) into JSON data.",
    detail:
      "Pick a sheet, the array of objects or array of arrays shape, an optional header row, and pretty-printing.",
    h1: "Turn Excel spreadsheets into JSON.",
    seoTitle: "Excel to JSON Online: XLSX to JSON",
    seoDescription:
      "Convert XLSX to JSON: choose sheets, object or array rows, header row, and pretty-printing. Live preview, no upload.",
  },
  "json-to-csv": {
    name: "JSON to CSV",
    wordmark: "JSON to CSV",
    description: "Turn a JSON file into CSV that opens cleanly in Excel.",
    detail:
      "Supports arrays of objects, arrays of rows, a single object, and lists of values. Nested objects flatten with dots.",
    h1: "Turn JSON into CSV.",
    seoTitle: "JSON to CSV Online: Convert JSON to a Table",
    seoDescription:
      "Convert JSON files to CSV: arrays of objects, arrays of rows, or a single object. Flatten nested objects, pick a delimiter, preview the result. No upload.",
  },
};
