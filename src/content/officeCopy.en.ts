import type { ToolCopy } from "./toolCopy";
import type { OfficeToolId } from "./officeTools";

const PRIVACY_NOTE_EN =
  "Utilo does not store your files after processing finishes. Results are only available while this tab stays open, and your original file is never modified.";

export const OFFICE_TOOL_COPY_EN: Record<OfficeToolId, ToolCopy> = {
  "word-to-pdf": {
    intro: [
      "Many application portals, universities, and government offices only accept PDF. If your document is still DOCX, Utilo reads the Word structure and lays out headings, paragraphs, lists, and tables as a PDF page ready to send.",
      "Your DOCX stays on your device. The PDF can be downloaded right away, and the original file is untouched.",
    ],
    when: [
      {
        title: "The portal wants PDF, your file is DOCX",
        text: "Pick the Word document, choose paper size and page numbers, then download a PDF ready to upload.",
      },
      {
        title: "Send a document by email or chat",
        text: "A PDF opens safely on any device without layout shifts caused by different Word versions.",
      },
      {
        title: "Print an archive copy",
        text: "Choose A4, F4, or Letter, then add page numbers for a tidier archive.",
      },
    ],
    steps: [
      "Select a Word file (.docx).",
      "Choose the paper size and whether to add page numbers.",
      "Press Word to PDF.",
      "Download the PDF file.",
    ],
    limits: [
      "DOCX only. Re-save legacy .doc files as .docx first.",
      "Images, text boxes, and complex charts are not drawn; text content is still carried over. The number of skipped images is reported after processing.",
      "Layout is rebuilt with substitute fonts, so the result may not match Word pixel for pixel.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my DOCX uploaded?",
        answer: "No. All reading and PDF layout happens in your browser, with no server involved.",
      },
      {
        question: "Why does the result look slightly different from Word?",
        answer: "Utilo rebuilds pages with built-in PDF fonts. Sizes, spacing, and table positions can shift a little, but the text stays the same.",
      },
      {
        question: "Can it convert .doc files?",
        answer: "Not yet. Open the .doc in Word, Google Docs, or LibreOffice, save it as .docx, then process it here.",
      },
    ],
  },
  "word-to-text": {
    intro: [
      "When you only need the words, turning Word into plain text is much lighter than opening the file and copying piece by piece. Utilo reads paragraphs, list items, and table cells, then combines them into a .txt file.",
      "The result is plain text with no formatting. Handy for pasting into forms, counting words, or feeding another tool.",
    ],
    when: [
      {
        title: "Pasting into an online form",
        text: "Pull text out of a long document and paste it into an answer box without carrying formatting that triggers errors.",
      },
      {
        title: "Counting or processing words",
        text: "Use the .txt result with the word counter, case converter, or your own scripts.",
      },
      {
        title: "Archiving a manuscript",
        text: "Keep a plain text version of a document that is easy to search and open in any app.",
      },
    ],
    steps: [
      "Select a Word file (.docx).",
      "Press Word to Text.",
      "Download the .txt file.",
    ],
    limits: [
      "Bold, italics, colours, table borders, and images are dropped. Table cells are written as tab-separated lines.",
      "DOCX only; re-save legacy .doc files first.",
      "Image-only or scanned documents have no text to extract.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is formatting preserved?",
        answer: "No. The result is plain text in reading order: headings, paragraphs, lists, then table rows. That makes it easy to paste anywhere.",
      },
      {
        question: "Is there a word limit?",
        answer: "No special limit. The file limit follows the supported Word size, which is 50 MB.",
      },
      {
        question: "What happens to tables?",
        answer: "Each table row becomes one line of text, with cells separated by tabs.",
      },
    ],
  },
  "word-extract-pages": {
    intro: [
      "Word does not store fixed page numbers inside a file. Page breaks are calculated when the document opens, and they can shift depending on fonts and app versions. That is why you cannot simply slice pages straight out of a DOCX.",
      "Utilo solves this in two steps: it converts the DOCX to PDF first so page boundaries are exact, then lets you choose which pages to take. The final output is a PDF containing only the selected pages.",
    ],
    when: [
      {
        title: "Send one chapter of a report",
        text: "Share specific pages without handing over the entire document.",
      },
      {
        title: "Attach appendix pages",
        text: "Pick only the appendix pages to send alongside an application form.",
      },
      {
        title: "Check the page count first",
        text: "The initial conversion shows how many PDF pages are produced before you choose.",
      },
    ],
    steps: [
      "Select a Word file (.docx) and choose paper size and page numbers if needed.",
      "Press Prepare pages to convert it to PDF.",
      "Enter the pages to extract, for example 1, 3-5, or 8. You can use quick buttons or click thumbnails.",
      "Press Extract pages, then download the PDF.",
    ],
    limits: [
      "Pages follow Utilo's PDF conversion, not Microsoft Word's own page breaks. Substitute fonts can change the page count slightly.",
      "The output is a PDF, not DOCX, because DOCX cannot hold page slices reliably.",
      "Images and complex layout are simplified, the same as in Word to PDF.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Why convert to PDF first?",
        answer: "Because DOCX has no fixed page boundaries. PDF has exact pages, so the slice can be selected precisely.",
      },
      {
        question: "Can I edit the result in Word?",
        answer: "The output is a PDF. If you need a Word version, run PDF to Word on the result.",
      },
      {
        question: "What if the page count differs from Word?",
        answer: "That can happen because Utilo uses substitute fonts. For a pixel-exact result, export the PDF from Word first, then use Split PDF.",
      },
    ],
  },
  "pptx-to-pdf": {
    intro: [
      "Presentations often need to be shared as PDF so anyone can open them without PowerPoint and without layout shifts. Utilo reads each slide in order, pulls the title, bullet points, and table text, and lays them out as PDF pages.",
      "One slide becomes one page. Your original .pptx stays on your device and is never modified.",
    ],
    when: [
      {
        title: "Share presentation material",
        text: "Send a lightweight PDF that opens anywhere as an email or chat attachment.",
      },
      {
        title: "Print handouts",
        text: "Each slide becomes one page with a tidy title and bullet points.",
      },
      {
        title: "Archive slides",
        text: "Keep the text of a presentation in a format that is easy to read and print.",
      },
    ],
    steps: [
      "Select a presentation file (.pptx).",
      "Press PowerPoint to PDF.",
      "Download the PDF with one page per slide.",
    ],
    limits: [
      "PPTX only. Re-save legacy .ppt presentations as .pptx first.",
      "Images, charts, diagrams, and animations are not drawn. What carries over is title text, bullets, and table content.",
      "Page size follows the slide ratio, such as 16:9 or 4:3.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are slide images included?",
        answer: "Not yet. Utilo carries over text and tables. If images matter, export a PDF directly from PowerPoint.",
      },
      {
        question: "Is the slide order preserved?",
        answer: "Yes. Utilo reads the slide list in the order stored in the presentation file.",
      },
      {
        question: "Why only text?",
        answer: "So processing stays fast and runs on your device without a heavy rendering engine. The text remains readable and searchable in the PDF.",
      },
    ],
  },
  "xlsx-to-csv": {
    intro: [
      "CSV is easier for other systems to open, upload to portals, or process with scripts. Utilo reads the Excel workbook, lists its sheets, and exports the chosen sheet as a clean CSV.",
      "Dates and numbers are formatted so they stay readable. You can download one sheet as CSV, or every sheet at once as a single ZIP.",
    ],
    when: [
      {
        title: "Upload data to another system",
        text: "Many portals and databases only accept CSV. Take the sheet you need without changing the original Excel file.",
      },
      {
        title: "Process data with scripts",
        text: "Choose comma or tab separation to match the tool that will read the data.",
      },
      {
        title: "Share a summary across teams",
        text: "Send one particular sheet in a lightweight format that opens in any app.",
      },
    ],
    steps: [
      "Select an Excel file (.xlsx).",
      "Choose the sheet to export, or select every sheet.",
      "Pick the column delimiter: comma, semicolon, or tab.",
      "Press Excel to CSV and download. With more than one sheet, the result is a ZIP.",
    ],
    limits: [
      "XLSX only. Re-save legacy .xls files as .xlsx first.",
      "Formulas are replaced by the last saved values; no recalculation is performed.",
      "Charts, images, comments, and visual formatting are not carried into CSV.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which sheet do I get?",
        answer: "Choose a specific sheet or all sheets. With several sheets, each becomes its own CSV file inside a ZIP.",
      },
      {
        question: "Do dates stay readable?",
        answer: "Yes. Date cells are converted to YYYY-MM-DD, with time appended when present.",
      },
      {
        question: "What about decimal separators?",
        answer: "Numbers are written as-is with a dot decimal. Choose the column delimiter that matches your destination app.",
      },
    ],
  },
  "csv-to-xlsx": {
    intro: [
      "If you have raw table data in CSV or TXT, Utilo arranges it into an Excel workbook (.xlsx) that opens in Excel, Google Sheets, or LibreOffice.",
      "The delimiter is detected automatically, numbers stay numeric, and the header row is bold so the sheet is pleasant to read right away.",
    ],
    when: [
      {
        title: "Receive a raw data export",
        text: "Turn a CSV from an older system into Excel so your team can inspect and filter it.",
      },
      {
        title: "Tidy up tab-separated notes",
        text: "Paste tab-separated data into a .txt file, then turn it into a spreadsheet with matching columns.",
      },
      {
        title: "Continue working in Excel",
        text: "Once it is .xlsx, you can add formulas, pivots, and your own formatting.",
      },
    ],
    steps: [
      "Select a CSV or TXT file.",
      "Let the delimiter be detected automatically, or pick it manually.",
      "Decide whether the first row is a header.",
      "Press CSV to Excel, then download the .xlsx file.",
    ],
    limits: [
      "CSV does not store data types, so cells start as text. Simple numbers are recognised automatically; percentages, currencies, and dates stay text.",
      "The sheet name follows the file name and is trimmed to 31 characters.",
      "Very large data is still capped at 50 MB per file.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How is the delimiter detected?",
        answer: "Utilo tries comma, semicolon, tab, and pipe, then picks the most consistent one across rows. You can still choose manually.",
      },
      {
        question: "Are leading zeros kept?",
        answer: "Yes. Values like 0012 stay as text so the leading zeros are preserved.",
      },
      {
        question: "Can I turn off the bold header?",
        answer: "Yes. Turn off the First row is a header option before processing.",
      },
    ],
  },
  "text-to-word": {
    intro: [
      "Notes, drafts, or plain text manuscripts can become Word documents (.docx) without copying line by line into Word. Utilo arranges each line and recognises headings and lists from simple markers.",
      "The result is a .docx that opens in Word, Google Docs, or LibreOffice and edits like any other document.",
    ],
    when: [
      {
        title: "Tidy up meeting notes",
        text: "Paste messy notes, mark headings with # and points with -, then download a neat document.",
      },
      {
        title: "Draft a letter or report",
        text: "Write in the text box, pick font and paper size, then download as .docx.",
      },
      {
        title: "Turn TXT into Word",
        text: "Load a .txt file and turn it into .docx so you can add richer formatting.",
      },
    ],
    steps: [
      "Write or paste text, or load a .txt file.",
      "Choose the font, text size, and paper size.",
      "Keep heading detection on, use # for headings and - for bullets.",
      "Press Text to Word, then download the .docx document.",
    ],
    limits: [
      "Heading markers are only # at the start of a line (#, ##, ###). A leading * also starts a list item rather than italics.",
      "List lines use a bullet character at the start of the paragraph, not Word's automatic numbering.",
      "Images and tables cannot be created from plain text.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I load a .txt file?",
        answer: "Yes. Press Load text file to choose a .txt, .md, or .log file, and its content fills the text box.",
      },
      {
        question: "Are headings created automatically?",
        answer: "Yes, while heading detection is on. Lines starting with # become Heading 1, ## Heading 2, and ### Heading 3.",
      },
      {
        question: "Is text split into pages?",
        answer: "No. Word handles page breaks itself when the document opens, so the text flows to fit.",
      },
    ],
  },
  "csv-to-json": {
    intro: [
      "When table data needs to go into an app, API, or script, JSON is easier to work with than CSV. By default Utilo reads the first row as column names and turns each row into an object; you can switch to arrays of values instead.",
      "The JSON can be downloaded right away, copied, or previewed before saving.",
    ],
    when: [
      {
        title: "Prepare data for an API",
        text: "Turn a spreadsheet export into an array of JSON objects ready to paste into code or a test tool.",
      },
      {
        title: "Move data into a NoSQL database",
        text: "JSON documents feel more natural for document databases than CSV.",
      },
      {
        title: "Inspect table contents",
        text: "Preview tidy JSON to make sure columns and rows were read correctly.",
      },
    ],
    steps: [
      "Select a CSV or TXT file.",
      "Choose the column delimiter.",
      "Pick the output shape: array of objects or array of arrays.",
      "Set the header row and pretty-print options as needed.",
      "Press CSV to JSON, then download the .json file.",
    ],
    limits: [
      "All values are written as strings or simple numbers; dates are not turned into date objects automatically.",
      "In objects mode without a header row, property names use kolom1, kolom2, and so on.",
      "In objects mode, rows with fewer columns still get empty properties so every object has the same shape.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How are property names chosen?",
        answer: "From the first row. Duplicate or empty names get a numeric suffix so they never overwrite each other.",
      },
      {
        question: "Are numbers recognised?",
        answer: "Yes. Values like 42 or 3.14 are written as numbers; everything else stays text.",
      },
      {
        question: "Can the output be an array of arrays?",
        answer:
          "Yes. Pick the Arrays output shape in the settings panel to write each row as an array of values.",
      },
    ],
  },
  "xlsx-to-pdf": {
    intro: [
      "Excel is great for calculations, but PDF is safer to send or print because the layout never shifts. Utilo reads the .xlsx workbook, lays out each sheet as a table on PDF pages, and repeats the header row on every page.",
      "Pick sheets, A4, F4, or Letter paper, orientation, and column scaling. Everything runs in your browser with no upload.",
    ],
    when: [
      {
        title: "Send a report to a manager or client",
        text: "Turn a report sheet into a tidy PDF that looks the same on any device.",
      },
      {
        title: "Print data for an archive",
        text: "Set the paper and orientation so columns fit, then add page numbers.",
      },
      {
        title: "Upload a document to a portal",
        text: "Many portals accept only PDF. Convert the spreadsheet without opening Excel.",
      },
    ],
    steps: [
      "Select an Excel file (.xlsx).",
      "Choose one sheet or all sheets.",
      "Set paper, orientation, column scaling, and page numbers.",
      "Press Excel to PDF and download the result.",
    ],
    limits: [
      "XLSX only. Re-save legacy .xls files as .xlsx first.",
      "Formulas are replaced by their last saved values; nothing is recalculated.",
      "Charts and images are not drawn; only text and number cell content is carried over.",
      "Characters unsupported by the PDF font are simplified, and the count is reported after processing.",
      "Fit to page shrinks all columns to fit the page width; Favor readability uses larger type and may split wide columns across pages.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are formulas recalculated?",
        answer:
          "No. Utilo uses the last saved values in the file. If you just changed formulas, open and save the workbook in Excel first.",
      },
      {
        question: "How is the header row handled?",
        answer:
          "The first row of the sheet is treated as the column header and repeated at the top of every page in bold.",
      },
      {
        question: "Can all sheets be converted at once?",
        answer:
          "Yes. Choose All sheets. Each sheet starts on a new page with the sheet name as its section title.",
      },
    ],
  },
  "xlsx-to-json": {
    intro: [
      "Spreadsheet data often needs to live in an app, API, or script. Utilo reads the .xlsx workbook and turns sheet contents into tidy JSON as an array of objects or an array of arrays.",
      "Pick a sheet, set the header row, preview the JSON, then download the .json file.",
    ],
    when: [
      {
        title: "Prepare data for an API",
        text: "Turn an Excel table into an array of JSON objects ready to paste into code or a test tool.",
      },
      {
        title: "Move data into a NoSQL database",
        text: "JSON documents feel more natural for document databases than spreadsheets.",
      },
      {
        title: "Inspect workbook contents",
        text: "Preview JSON to make sure columns, numbers, and rows were read correctly.",
      },
    ],
    steps: [
      "Select an Excel file (.xlsx).",
      "Choose one sheet or all sheets.",
      "Pick the array of objects or array of arrays shape.",
      "Set the header row and pretty-printing, then press Excel to JSON.",
    ],
    limits: [
      "XLSX only. Re-save legacy .xls files as .xlsx first.",
      "Formulas are replaced by their last saved values; dates stay written as text.",
      "Simple numbers become JSON numbers, while very long numbers stay text so precision is not lost.",
      "When all sheets are selected and more than one has data, the result is a JSON object keyed by sheet name.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How are property names chosen?",
        answer:
          "From the header row. Empty or duplicate names get a numeric suffix so they never overwrite each other.",
      },
      {
        question: "Do dates become date objects?",
        answer:
          "No. Excel dates are written as YYYY-MM-DD text so they never shift because of time zones.",
      },
      {
        question: "Can the output be an array of arrays?",
        answer:
          "Yes. Pick the Array of arrays shape in the settings panel to write each row as an array of values.",
      },
    ],
  },
  "json-to-csv": {
    intro: [
      "JSON suits applications, but CSV is easier to open in Excel or share as a table. Utilo reads a .json file and builds rows and columns that open straight in a spreadsheet.",
      "Supports arrays of objects, arrays of rows, a single object, and lists of values. A CSV preview appears before you download.",
    ],
    when: [
      {
        title: "Open JSON data in Excel or Sheets",
        text: "Turn a JSON export into CSV so your team can inspect, filter, and pivot it.",
      },
      {
        title: "Move data from an API",
        text: "Paste an API response that is an array of objects and download it as a CSV table.",
      },
      {
        title: "Tame nested data",
        text: "Nested objects flatten into dotted column names such as address.city.",
      },
    ],
    steps: [
      "Select a JSON file (.json).",
      "Pick the column delimiter: comma, semicolon, tab, or pipe.",
      "Set the header row and nested object flattening options.",
      "Press JSON to CSV and download the .csv file.",
    ],
    limits: [
      "JSON text is limited to about 8 million characters per file.",
      "JSON must be an array or an object, not a bare string or number.",
      "Null values are written blank, while objects or arrays that are not flattened are written as JSON text.",
      "With flattening off, nested objects are written as JSON text in a single cell.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which JSON shapes are supported?",
        answer:
          "Arrays of objects, arrays of row arrays, a single object, and value lists such as [1, 2, 3]. Each shape is written as a matching table.",
      },
      {
        question: "How are nested objects handled?",
        answer:
          "By default keys are joined with dots, so name.first becomes one column. Turn flattening off to keep nested objects as JSON text.",
      },
      {
        question: "Why do I get an invalid JSON error?",
        answer:
          "Check for trailing commas, missing quotes, or text outside square or curly brackets. Utilo shows a message when the file cannot be parsed as JSON.",
      },
    ],
  },
};
