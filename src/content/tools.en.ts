import type { ToolDefinition, ToolId } from "./tools";
import { OFFICE_TOOLS_EN } from "./officeTools.en";
import { CREATIVE_TOOLS_EN } from "./creativeTools.en";

export type ToolLocalizedFields = Pick<
  ToolDefinition,
  "name" | "wordmark" | "description" | "detail" | "h1" | "seoTitle" | "seoDescription"
>;

export const TOOLS_EN: Record<ToolId, ToolLocalizedFields> = {
  "compress-pdf": {
    name: "Compress PDF",
    wordmark: "Compress",
    description: "Shrink PDFs to 200 KB, 500 KB, 1 MB, or 2 MB.",
    detail:
      "Pick a target size and Utilo finds the smallest readable result for your file.",
    h1: "Compress PDFs to the size you need.",
    seoTitle: "Compress PDF to 200 KB, 500 KB, 1 MB",
    seoDescription:
      "Shrink PDFs to match portal upload limits. Free, no account required, and no download cap.",
  },
  "merge-pdf": {
    name: "Merge PDF",
    wordmark: "Merge",
    description: "Combine multiple PDFs into one file.",
    detail:
      "Reorder files with simple controls, then merge them without altering original pages.",
    h1: "Merge PDFs into a single file.",
    seoTitle: "Merge PDF Online into One File",
    seoDescription:
      "Combine several PDFs into one document. Reorder files, drop extras, then download a single file ready to send.",
  },
  "split-pdf": {
    name: "Split PDF",
    wordmark: "Split",
    description: "Extract specific pages or split every page.",
    detail:
      "Preview thumbnails, pick pages, or enter ranges such as 1-3, 5, 7-9.",
    h1: "Split PDFs and keep only what you need.",
    seoTitle: "Split PDF and Extract Specific Pages",
    seoDescription:
      "Split PDFs per page or extract custom page ranges. Download as a single PDF or ZIP archive.",
  },
  "rotate-pdf": {
    name: "Rotate PDF",
    wordmark: "Rotate",
    description: "Rotate PDF pages by 90, 180, or 270 degrees.",
    detail:
      "Rotate all pages or a specific range and save the result as a new PDF.",
    h1: "Rotate PDF pages so every sheet reads upright.",
    seoTitle: "Rotate PDF Online: 90, 180, 270 Degrees",
    seoDescription:
      "Rotate all or selected PDF pages cleanly and quickly. Pick 90, 180, or 270 degrees.",
  },
  "delete-pages": {
    name: "Delete Pages",
    wordmark: "Delete pages",
    description: "Remove unwanted pages from a PDF.",
    detail:
      "Click page thumbnails to remove them, or enter a page range.",
    h1: "Delete the pages you do not need.",
    seoTitle: "Delete PDF Pages Online",
    seoDescription:
      "Pick unwanted pages and remove them from your PDF while keeping the rest intact.",
  },
  "reorder-pages": {
    name: "Reorder Pages",
    wordmark: "Reorder pages",
    description: "Rearrange PDF pages into the order you want.",
    detail:
      "Move pages up or down in the preview list, or reverse the entire document.",
    h1: "Reorder PDF pages cleanly.",
    seoTitle: "Reorder PDF Pages Online",
    seoDescription:
      "Change the page order of any PDF with up, down, or reverse controls. The new order is ready to download in seconds.",
  },
  "crop-pdf": {
    name: "Crop PDF",
    wordmark: "Crop",
    description: "Trim margins and edges from PDF pages.",
    detail:
      "Adjust top, right, bottom, and left margins with a live crop area preview.",
    h1: "Crop PDF page margins.",
    seoTitle: "Crop PDF: Trim Page Margins",
    seoDescription:
      "Trim margins and edges on PDF pages with a live preview. Adjust each side and download a new PDF.",
  },
  "sign-pdf": {
    name: "Sign PDF",
    wordmark: "Sign",
    description: "Place a signature image onto PDF pages.",
    detail:
      "Upload a photo of your signature, choose position and size, then place it on the pages you pick.",
    h1: "Sign a PDF with your signature image.",
    seoTitle: "Sign PDF Online",
    seoDescription:
      "Place a signature image on a PDF at the position and size you choose. Works for contracts, letters, and forms.",
  },
  "redact-pdf": {
    name: "Redact PDF",
    wordmark: "Redact",
    description: "Cover sensitive data with solid black boxes.",
    detail:
      "Draw boxes over the areas to hide, then save a PDF with those regions covered.",
    h1: "Redact sensitive parts of a PDF.",
    seoTitle: "Redact PDF Online: Hide Sensitive Data",
    seoDescription:
      "Cover ID numbers, account numbers, or personal data with black boxes. Review each page in the preview before you download.",
  },
  "page-numbers": {
    name: "Page Numbers",
    wordmark: "Page numbers",
    description: "Add automatic page numbers to a PDF.",
    detail:
      "Choose position, format, font size, and starting number across all pages.",
    h1: "Add page numbers to your PDF.",
    seoTitle: "Add Page Numbers to PDF",
    seoDescription:
      "Insert automatic page numbers at your chosen position. Customize format, size, and start number.",
  },
  "watermark-pdf": {
    name: "Watermark PDF",
    wordmark: "Watermark",
    description: "Stamp text watermarks across every page.",
    detail:
      "Set watermark text, size, angle, and opacity for drafts or internal copies.",
    h1: "Mark your PDF with a text watermark.",
    seoTitle: "Add Watermark to PDF",
    seoDescription:
      "Add a text watermark to PDF pages for drafts, internal records, or previews.",
  },
  "pdf-to-text": {
    name: "PDF to Text",
    wordmark: "PDF to text",
    description: "Extract text from a PDF and save as TXT.",
    detail:
      "Utilo reads text page by page, previews it for review, and prepares a TXT download.",
    h1: "Extract text from a PDF.",
    seoTitle: "PDF to Text: Copy Document Content",
    seoDescription:
      "Extract selectable text from PDF documents and save it as a plain TXT file.",
  },
  "pdf-to-jpg": {
    name: "PDF to JPG",
    wordmark: "PDF to JPG",
    description: "Convert PDF pages into JPG images.",
    detail:
      "Pick 72, 150, or 300 DPI and download one image or a ZIP of all pages.",
    h1: "Convert PDF pages to JPG.",
    seoTitle: "PDF to JPG: Convert Pages to Images",
    seoDescription:
      "Turn PDF pages into JPG images at 72, 150, or 300 DPI. Download one image or a ZIP archive.",
  },
  "pdf-to-png": {
    name: "PDF to PNG",
    wordmark: "PDF to PNG",
    description: "Convert PDF pages into crisp PNG images.",
    detail:
      "Choose resolution and page range. PNG keeps fine text and lines sharp.",
    h1: "Convert PDF pages to PNG.",
    seoTitle: "PDF to PNG: Sharp Images per Page",
    seoDescription:
      "Render PDF pages into lossless PNG images. Download a single file or a ZIP of all pages.",
  },
  "images-to-pdf": {
    name: "Images to PDF",
    wordmark: "Images to PDF",
    description: "Turn JPG, PNG, and WebP images into a neat PDF.",
    detail:
      "Set A4, F4, or Letter paper size, margins, orientation, and image order.",
    h1: "Turn images into a neat PDF.",
    seoTitle: "Images to PDF: JPG, PNG, WebP",
    seoDescription:
      "Convert JPG, PNG, and WebP photos into a clean PDF with custom paper size, margins, and order.",
  },
  "compress-image": {
    name: "Compress Image",
    wordmark: "Compress image",
    description: "Shrink photos without changing aspect ratio.",
    detail:
      "Set target size, max dimensions, and output format for one or many images.",
    h1: "Compress images without losing key details.",
    seoTitle: "Compress Images to 100 KB, 200 KB",
    seoDescription:
      "Compress JPG, PNG, and WebP to a target file size. Resize and download a single file or ZIP.",
  },
  "convert-image": {
    name: "Convert Image",
    wordmark: "Convert",
    description: "Switch image formats between JPG, PNG, and WebP.",
    detail:
      "Convert one or many images at once and download them as a single file or ZIP.",
    h1: "Convert image formats without the hassle.",
    seoTitle: "Convert Images: JPG, PNG, WebP",
    seoDescription:
      "Batch convert images between JPG, PNG, and WebP on your device. Download one file or ZIP.",
  },
  "resize-image": {
    name: "Resize Image",
    wordmark: "Resize",
    description: "Scale images up or down while keeping aspect ratio.",
    detail:
      "Set the longest side in pixels, pick an output format, and process one or many images.",
    h1: "Resize images to the dimensions you need.",
    seoTitle: "Resize Images Online",
    seoDescription:
      "Resize JPG, PNG, and WebP images proportionally for one file or batches.",
  },
  "rotate-image": {
    name: "Rotate Image",
    wordmark: "Rotate image",
    description: "Rotate and flip photos by 90, 180, or 270 degrees.",
    detail:
      "Rotate one or multiple images at once, with optional horizontal or vertical flip.",
    h1: "Rotate images the right way up.",
    seoTitle: "Rotate Images Online: 90, 180, 270 Degrees",
    seoDescription:
      "Rotate photos 90, 180, or 270 degrees, flip horizontally or vertically, and download one file or ZIP.",
  },
  "qr-code": {
    name: "QR Code",
    wordmark: "QR code",
    description: "Generate QR codes for links, text, or phone numbers.",
    detail:
      "Enter any content, adjust size and error correction, then download PNG or SVG.",
    h1: "Create print-ready QR codes.",
    seoTitle: "QR Code Generator Online: PNG and SVG",
    seoDescription:
      "Generate static QR codes for URLs, text, or numbers. Customize size and error correction, then export PNG or SVG.",
  },
  "pas-photo": {
    name: "ID Photo",
    wordmark: "ID photo",
    description: "Create 2x3, 3x4, and 4x6 cm print-ready ID photos.",
    detail:
      "Crop photos to official ratios, adjust zoom and framing, then export at 300 DPI.",
    h1: "Create ID photos in official print sizes.",
    seoTitle: "Create 2x3, 3x4, 4x6 ID Photos Online",
    seoDescription:
      "Crop portraits into 2x3, 3x4, or 4x6 cm ID photos. Adjust zoom and framing, then download a 300 DPI JPG ready to print.",
  },
  "pdf-to-word": {
    name: "PDF to Word",
    wordmark: "PDF to Word",
    description: "Convert a PDF into an editable Word document (.docx).",
    detail:
      "Utilo extracts text from every PDF page and arranges it into a DOCX file ready to open in Word or Google Docs.",
    h1: "Convert PDF to an editable Word document.",
    seoTitle: "PDF to Word: Convert PDF to DOCX Online",
    seoDescription:
      "Turn a PDF into an editable Word (.docx) document. Text is extracted page by page and laid out neatly. Free, no account, no server upload.",
  },
  "lock-pdf": {
    name: "Lock PDF",
    wordmark: "Lock PDF",
    description: "Password-protect a PDF so only authorised people can open it.",
    detail: "Set an open password and an optional owner password. The locked PDF cannot be opened without the correct password.",
    h1: "Lock a PDF with a password.",
    seoTitle: "Lock PDF with Password Online",
    seoDescription: "Add password protection to a PDF so it cannot be opened by anyone without the password. Processed on your device, no file is uploaded.",
  },
  "crop-image": {
    name: "Crop Image",
    wordmark: "Crop image",
    description: "Crop photos to 1:1, 16:9, or a free ratio.",
    detail:
      "Pick a ratio, adjust zoom and framing, then save the crop in the format you want.",
    h1: "Crop images to fit any frame.",
    seoTitle: "Crop Images Online: 1:1, 16:9, Free",
    seoDescription:
      "Crop images to square, landscape, or portrait ratios. Adjust zoom and position, then download a clean result.",
  },
  "compare-pdf": {
    name: "Compare PDF",
    wordmark: "Compare",
    description: "Find differences between two PDF versions.",
    detail:
      "Utilo checks pages visually and by text, then marks the parts that changed.",
    h1: "Compare two PDFs and see what changed.",
    seoTitle: "Compare PDF: Spot Differences Between Two Versions",
    seoDescription:
      "Compare two PDFs page by page for visual and text differences. Useful for document revisions and contract checks.",
  },
  "flatten-pdf": {
    name: "Flatten PDF",
    wordmark: "Flatten",
    description: "Merge form fields into the page content.",
    detail:
      "Turn form fields and annotations into page content so the result can no longer be edited.",
    h1: "Flatten PDF forms and annotations.",
    seoTitle: "Flatten PDF: Lock Filled Form Fields",
    seoDescription:
      "Flatten form fields and annotations so the PDF looks the same in every viewer and can no longer be edited.",
  },
  "grayscale-pdf": {
    name: "Grayscale PDF",
    wordmark: "Grayscale",
    description: "Turn a color PDF into grayscale or black and white.",
    detail:
      "Choose grayscale or high contrast, set the resolution, then download a print-ready PDF.",
    h1: "Convert a PDF to black and white.",
    seoTitle: "Convert PDF to Grayscale or Black and White",
    seoDescription:
      "Convert color PDFs to grayscale or high-contrast black and white. Choose 150 to 300 DPI for print-ready output.",
  },
  "metadata-pdf": {
    name: "PDF Metadata",
    wordmark: "Metadata",
    description: "Inspect, edit, or remove PDF metadata.",
    detail:
      "Review the title, author, and creator stored in the PDF, then change the values or clear them entirely.",
    h1: "Manage PDF metadata.",
    seoTitle: "Edit PDF Metadata: Title, Author, Keywords",
    seoDescription:
      "Inspect and edit PDF metadata such as title, author, subject, and keywords, or strip it entirely before sending the file.",
  },
  "text-to-pdf": {
    name: "Text to PDF",
    wordmark: "Text to PDF",
    description: "Turn plain text or TXT files into a tidy PDF.",
    detail:
      "Paste text, pick A4, F4, or Letter, then download a PDF ready to send.",
    h1: "Turn plain text into a tidy PDF.",
    seoTitle: "Text to PDF: Convert TXT to PDF",
    seoDescription:
      "Paste text or upload a TXT file, choose a paper size and font, then download a formatted PDF with automatic pagination.",
  },
  "password-generator": {
    name: "Password Generator",
    wordmark: "Password",
    description: "Generate strong random passwords with crypto.getRandomValues.",
    detail:
      "Set length from 8-128 characters, pick letters, numbers, symbols, and check entropy bits.",
    h1: "Generate strong, cryptographically random passwords.",
    seoTitle: "Secure Random Password Generator",
    seoDescription:
      "Generate strong random passwords locally using crypto.getRandomValues with real entropy scoring.",
  },
  "json-formatter": {
    name: "JSON Formatter & Validator",
    wordmark: "JSON",
    description: "Pretty-print, minify, sort keys, and validate JSON syntax.",
    detail:
      "Paste JSON to catch syntax errors, format indentation, sort keys, or download a .json file.",
    h1: "Format and validate JSON cleanly.",
    seoTitle: "JSON Formatter & Validator",
    seoDescription:
      "Format, minify, sort keys, and validate JSON locally with size and nesting depth safeguards.",
  },
  "base64-url": {
    name: "Base64, URL & JWT",
    wordmark: "Encode/Decode",
    description: "UTF-8 Base64, URL encode/decode, and JWT payload inspector.",
    detail:
      "Convert text with full UTF-8 Base64 or URL encoding, and inspect JWT headers and claims.",
    h1: "Encode, decode Base64, URL, and inspect JWTs.",
    seoTitle: "UTF-8 Base64, URL Encoder & JWT Inspector",
    seoDescription:
      "Encode and decode UTF-8 Base64, URL strings, and inspect JWT headers and payloads locally.",
  },
  "hash-generator": {
    name: "Hash & Checksum Generator",
    wordmark: "Hash",
    description: "Compute SHA-256, SHA-384, SHA-512 for text or local files.",
    detail:
      "Generate cryptographic hashes and compare expected checksums to verify file integrity.",
    h1: "Compute SHA-256/512 hashes and verify file checksums.",
    seoTitle: "SHA-256 Hash Generator & Checksum Verifier",
    seoDescription:
      "Compute SHA-256, SHA-384, and SHA-512 hashes for text or local files and compare checksums securely.",
  },
  "word-counter": {
    name: "Word Counter",
    wordmark: "Word counter",
    description: "Count words, characters, sentences, and paragraphs.",
    detail:
      "Paste or type text to see live statistics: words, characters, sentences, paragraphs, lines, and estimated reading time.",
    h1: "Count words and characters in your text.",
    seoTitle: "Word Counter: Count Words, Characters & Paragraphs",
    seoDescription:
      "Count words, characters, sentences, paragraphs, and lines from any text instantly. For writers, students, and editors.",
  },
  "case-converter": {
    name: "Case Converter",
    wordmark: "Case converter",
    description: "Convert text to UPPER, lower, Title Case, camelCase, and more.",
    detail:
      "Convert text to eight formats: UPPER, lower, Title Case, Sentence case, camelCase, PascalCase, snake_case, and kebab-case.",
    h1: "Convert text case instantly.",
    seoTitle: "Case Converter: UPPER, lower, Title, camelCase",
    seoDescription:
      "Convert text to UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, or kebab-case instantly.",
  },
  "timestamp-converter": {
    name: "Unix Timestamp",
    wordmark: "Timestamp",
    description: "Convert Unix timestamps to dates, or dates to timestamps.",
    detail:
      "Enter a Unix timestamp (seconds or milliseconds) to see the matching date, or enter a date to get its timestamp.",
    h1: "Convert Unix timestamps to dates and back.",
    seoTitle: "Unix Timestamp Converter",
    seoDescription:
      "Convert Unix timestamps to human-readable dates, or turn a date into a Unix timestamp in seconds or milliseconds.",
  },
  "color-converter": {
    name: "Color Converter",
    wordmark: "Color",
    description: "Convert colors between HEX, RGB, and HSL.",
    detail:
      "Enter a HEX, RGB, or HSL value and see all equivalent representations instantly. For web designers and developers.",
    h1: "Convert colors between HEX, RGB, and HSL.",
    seoTitle: "Color Converter: HEX to RGB to HSL",
    seoDescription:
      "Convert color codes between HEX, RGB, and HSL instantly on this page. No app installation needed.",
  },
  "unit-converter": {
    name: "Unit Converter",
    wordmark: "Unit converter",
    description: "Convert length, weight, temperature, area, volume, speed, and more.",
    detail:
      "Pick a unit category, enter a value, and see the result converted into every unit at once.",
    h1: "Convert units quickly.",
    seoTitle: "Unit Converter: Length, Weight, Temperature, Volume",
    seoDescription:
      "Convert length, weight, temperature, area, volume, speed, time, and data. All conversions run on this page.",
  },
  "percent-calc": {
    name: "Percentage Calculator",
    wordmark: "Percentage",
    description: "Calculate percentages, % change, add/subtract percent.",
    detail:
      "Five calculation modes: X% of Y, X is what % of Y, % change, add %, and subtract %.",
    h1: "Calculate percentages easily.",
    seoTitle: "Percentage Calculator Online",
    seoDescription:
      "Calculate X% of Y, percentage change, discounts, price increases, and more. Calculation steps are shown.",
  },
  "lorem-ipsum": {
    name: "Lorem Ipsum",
    wordmark: "Lorem ipsum",
    description: "Generate Lorem Ipsum dummy text for designs and prototypes.",
    detail:
      "Set the number of paragraphs, sentences, or words. Live preview appears instantly and can be copied in one click.",
    h1: "Generate Lorem Ipsum dummy text.",
    seoTitle: "Lorem Ipsum Generator: Paragraphs, Sentences, Words",
    seoDescription:
      "Generate Lorem Ipsum text with the exact number of paragraphs, sentences, or words you need. Live preview, copy in one click.",
  },
  "table-to-csv": {
    name: "Table to CSV",
    wordmark: "Table to CSV",
    description: "Convert table data from Excel or Sheets into a CSV file.",
    detail: "Paste data from Excel, Google Sheets, or an HTML table. A live preview appears instantly, then download CSV or copy the result.",
    h1: "Convert a table to CSV.",
    seoTitle: "Table to CSV: Convert Excel Data to CSV Online",
    seoDescription: "Paste data from Excel, Google Sheets, or an HTML table and download it as CSV. Auto-detects the delimiter, live preview, free.",
  },
  "signature-maker": {
    name: "Signature Maker",
    wordmark: "Signature",
    description: "Create a transparent PNG digital signature from drawing, text, or a photo.",
    detail:
      "Draw on a canvas, type your name with a cursive font, or upload a signature photo. Download a transparent PNG ready to use anywhere.",
    h1: "Create a digital signature ready to use.",
    seoTitle: "Free Digital Signature Maker Online",
    seoDescription:
      "Create a transparent PNG digital signature for free. Draw on canvas, type your name, or upload a photo. Ready for PDF, Word, and email.",
  },
  "cv-builder": {
    name: "Resume Builder",
    wordmark: "Resume",
    description: "Build a tidy resume in minutes and download the PDF.",
    detail:
      "Fill in your details, experience, and skills. Pick a template, accent colour, and density, then download a ready-to-send PDF.",
    h1: "Build a tidy resume without fighting the layout.",
    seoTitle: "Resume Builder: Clean PDF Ready to Send",
    seoDescription:
      "Build a CV or resume with tidy templates, a live preview, and PDF output. Add your details, experience, education, and skills, then download.",
  },
  "invoice": {
    name: "Invoice Maker",
    wordmark: "Invoice",
    description: "Build a tidy invoice with four layout choices, then download the PDF.",
    detail:
      "Fill in the sender, client, and line items. Pick a layout, accent colour, and paper size, then download a ready-to-send PDF.",
    h1: "Create a tidy invoice without fighting the layout.",
    seoTitle: "Invoice Maker Online: Clean PDF Ready to Send",
    seoDescription:
      "Create an invoice with layout choices, a live preview, and PDF output. Add the sender, client, and line items, then download.",
  },
  "unlock-pdf": {
    name: "Remove PDF Password",
    wordmark: "Remove password",
    description: "Remove password protection from a PDF you own.",
    detail: "Enter the correct password and Utilo produces a new PDF with no password.",
    h1: "Remove the password from a PDF.",
    seoTitle: "Remove PDF Password Online",
    seoDescription: "Strip password protection from a PDF. Enter the correct password and download an unlocked version. Processed on your device.",
  },
  "clean-text": {
    name: "Clean Text",
    wordmark: "Clean text",
    description:
      "Clean text: remove duplicate and blank lines, extra spaces, and invisible characters.",
    detail:
      "Paste messy text, pick cleaning rules, sort lines if needed, then copy or download as .txt.",
    h1: "Clean messy text into something tidy.",
    seoTitle: "Clean Text Online: Remove Duplicates & Extra Spaces",
    seoDescription:
      "Clean text in your browser: remove duplicate and blank lines, collapse extra spaces, strip invisible characters, sort lines. Free, no upload.",
  },
  "compare-text": {
    name: "Compare Text",
    wordmark: "Compare text",
    description:
      "Compare two texts line by line or word by word and see what changed.",
    detail:
      "Paste the old and new text. Additions are marked green and removals red.",
    h1: "Compare two texts and find the differences.",
    seoTitle: "Compare Text Online: Line & Word Diff",
    seoDescription:
      "Compare two texts to see additions, removals, and unchanged parts by line or by word. Runs in your browser without uploading your text.",
  },
  "remove-photo-metadata": {
    name: "Remove Photo Metadata",
    wordmark: "Remove metadata",
    description:
      "Strip EXIF, GPS location, XMP, and other metadata from photos.",
    detail:
      "Inspect embedded metadata before removing it, then download a clean photo re-saved without metadata.",
    h1: "Remove metadata and GPS location from photos.",
    seoTitle: "Remove Photo Metadata: EXIF & GPS Online",
    seoDescription:
      "Inspect and remove EXIF, GPS location, XMP, comments, and color profiles from JPG, PNG, or WebP photos. Processed in your browser, no upload.",
  },
  "scan-qr": {
    name: "QR Code Reader",
    wordmark: "QR reader",
    description: "Decode QR codes from JPG, PNG, or WebP images offline.",
    detail:
      "Upload a screenshot or photo of a QR code and see its text. http or https links can be opened directly.",
    h1: "Read QR codes from an image.",
    seoTitle: "QR Code Reader Online from Images",
    seoDescription:
      "Scan and decode QR codes from JPG, PNG, or WebP images. Copy or download the text. Processed in your browser with no upload.",
  },
  "date-calculator": {
    name: "Date Calculator",
    wordmark: "Dates",
    description:
      "Calculate date differences, add or subtract days, weeks, months, years, and age.",
    detail:
      "Three modes: difference between two dates, shift a date forward or back, and calculate age including the next birthday.",
    h1: "Calculate date differences, add days, and age.",
    seoTitle: "Date Calculator Online: Difference, Add, Age",
    seoDescription:
      "Calculate the difference between two dates, add or subtract days, weeks, months, or years, and work out age from a birth date. Accurate and browser-based.",
  },
  "discount-calculator": {
    name: "Discount Calculator",
    wordmark: "Discount",
    description: "Calculate prices after discounts, stacked discounts, and tax.",
    detail:
      "Enter the price, main discount, extra discount, and tax. Savings and final price appear instantly.",
    h1: "Calculate the final price after discounts and tax.",
    seoTitle: "Discount Calculator Online: Final Price, Stacked Discounts, Tax",
    seoDescription:
      "Calculate the price after one or stacked discounts plus tax with a full breakdown. Great for online shopping and checkout.",
  },
  "bmi-calculator": {
    name: "BMI Calculator",
    wordmark: "BMI",
    description: "Calculate body mass index (BMI) and healthy weight range.",
    detail:
      "Enter weight in kg and height in cm. See the BMI value, WHO category, healthy range, and weight advice.",
    h1: "Calculate BMI and a healthy weight range.",
    seoTitle: "BMI Calculator Online: Body Mass Index & Healthy Range",
    seoDescription:
      "Calculate BMI from your weight and height, see the WHO category, healthy weight range, and how far you are from it. Free in your browser.",
  },
  ...OFFICE_TOOLS_EN,
  ...CREATIVE_TOOLS_EN,
};