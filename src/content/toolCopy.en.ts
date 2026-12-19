import { OFFICE_TOOL_COPY_EN } from "./officeCopy.en";
import { CREATIVE_TOOL_COPY_EN } from "./creativeCopy.en";
import type { FaqItem, ToolCopy } from "./toolCopy";
import type { ToolId } from "./tools";

const PRIVACY_NOTE_EN =
  "Utilo does not store your files after processing finishes. Results are only available while this tab stays open, and your original file is never modified.";

export const TOOL_COPY_EN: Record<ToolId, ToolCopy> = {
  "compress-pdf": {
    intro: [
      "University portals, job applications, and government forms often reject files larger than 200 KB, 500 KB, 1 MB, or 2 MB. Utilo reads your PDF, re-renders pages when needed, and searches for the resolution and quality closest to your target.",
      "The output is ready to download right away. Your original file stays untouched, and no copy is kept once you close this page.",
    ],
    when: [
      {
        title: "Portal rejects your upload",
        text: "Your PDF is ready, but the form says the file exceeds the limit. Pick the target size that matches the portal rule.",
      },
      {
        title: "Send by email or WhatsApp",
        text: "Attachments and chat apps often cap file sizes. Small mode keeps documents readable on phone screens.",
      },
      {
        title: "Archive assignments and scans",
        text: "Scanned PDFs can grow huge. Compress them to 1 MB so they are easy to store and share without losing pages.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Pick a target size and compression mode.",
      "Check the mode note, then press Compress PDF.",
      "Wait until every page finishes processing.",
      "Download the result and verify it uploads cleanly.",
    ],
    limits: [
      "Password-protected or corrupted PDFs cannot be processed.",
      "Sharp, Balanced, and Small modes convert pages to images, so text is no longer selectable or searchable.",
      "Keep text mode keeps text selectable, though file size savings are usually modest.",
      "Already compressed PDFs are harder to shrink further without lowering image clarity.",
      "A target size is not guaranteed. Utilo returns the smallest readable output it can build.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are my files safe?",
        answer:
          "Yes. Files are processed only for the action you request, and Utilo never stores or shares them.",
      },
      {
        question: "Will text remain selectable?",
        answer:
          "Only when using Keep text mode. Sharp, Balanced, and Small modes rasterize pages to images, so text becomes part of the image.",
      },
      {
        question: "Why did the output miss my target?",
        answer:
          "Every PDF is built differently. Files packed with high-resolution photos may stay large. When a target is not met, Utilo gives you the smallest result and suggests another mode.",
      },
      {
        question: "Can I compress multiple PDFs at once?",
        answer:
          "This tool processes one PDF at a time to keep memory stable. For multiple files, process them one after another.",
      },
      {
        question: "Is there a watermark on the result?",
        answer:
          "No stamp or image is placed inside the document, so the PDF content stays clean. Only the output file name is tagged with Utilo so you can recognize it.",
      },
    ],
  },
  "merge-pdf": {
    intro: [
      "Application packets often split into separate CV, transcript, diploma, and certificate files. Utilo combines them into one PDF in the exact order you set.",
      "Pages are copied directly from the original documents without rasterizing, preserving original page sizes and orientation.",
    ],
    when: [
      {
        title: "Combine application documents",
        text: "Put your CV, cover letter, and certificates in the order required by the portal before pressing Merge PDF.",
      },
      {
        title: "Group assignments",
        text: "Join sections from teammates into a single report. Any wrong version can be removed before merging.",
      },
      {
        title: "Campus paperwork",
        text: "Bundle forms, ID scans, and payment receipts into one file so nothing gets missed.",
      },
    ],
    steps: [
      "Select two or more PDF files.",
      "Check page counts and total size.",
      "Adjust file order using the up and down buttons.",
      "Name the output file, then press Merge PDF.",
      "Download the combined PDF and verify the page order.",
    ],
    limits: [
      "Minimum of 2 files and maximum of 50 files per merge.",
      "Total combined input size is capped at 200 MB.",
      "Bookmarks, internal links, and interactive forms are not guaranteed to carry over.",
      "Locked or damaged PDFs are rejected with the specific filename.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How many files can I merge?",
        answer:
          "Up to 50 files totaling 200 MB. For very large documents, merge them in smaller batches.",
      },
      {
        question: "Are bookmarks preserved?",
        answer:
          "Not guaranteed. Utilo copies pages rather than navigation trees, so bookmarks and internal links may be dropped.",
      },
      {
        question: "Can I change the file order?",
        answer:
          "Yes. Use the move up and move down controls on each file row. The list order becomes the page order.",
      },
      {
        question: "Can locked PDFs be merged?",
        answer:
          "No. Unlock the PDF in another app, save a new copy, and add it again.",
      },
      {
        question: "Is the output a single PDF?",
        answer:
          "Yes. All pages from your selected files are saved into one PDF with the filename you choose.",
      },
    ],
  },
  "split-pdf": {
    intro: [
      "Sometimes you only need three pages out of a 40-page report. Utilo shows page thumbnails and extracts only the pages you pick into a new PDF.",
      "You can also split every page into its own PDF and download everything in a ZIP archive without modifying the source file.",
    ],
    when: [
      {
        title: "Extract specific attachments",
        text: "Pull only your ID card and diploma pages from a combined packet to send a smaller PDF.",
      },
      {
        title: "Split scans by chapter",
        text: "Use Every page mode to separate a batch scan into individual pages for filing.",
      },
      {
        title: "Keep only key pages",
        text: "Select the pages worth sharing while leaving the rest out of the new file.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Wait for the page thumbnails to load.",
      "Pick Page range, Select pages, or Every page mode.",
      "Review the count of pages to extract.",
      "Press Split PDF and download the result.",
    ],
    limits: [
      "Page ranges must stay between 1 and the total page count.",
      "Reversed ranges like 5-3 are treated as invalid.",
      "Duplicate page numbers are removed automatically with a notice.",
      "Every page mode outputs a ZIP archive containing one PDF per page.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I extract specific pages?",
        answer:
          "Yes. Enter a range such as 1-3, 5, 7-9 or click thumbnails in Select pages mode.",
      },
      {
        question: "What range format is accepted?",
        answer:
          "Use numbers and hyphens separated by commas. Spaces are ignored, so 1-3, 5 and 1 - 3 , 5 both work.",
      },
      {
        question: "Can I split every page into separate files?",
        answer:
          "Yes. Every page mode creates one PDF per page and packages them inside a ZIP file.",
      },
      {
        question: "Is the download always a ZIP?",
        answer:
          "Only in Every page mode. Page range and Select pages modes download as a single PDF.",
      },
      {
        question: "Does this change my original file?",
        answer:
          "No. Utilo reads your file and writes a new PDF, leaving the original untouched.",
      },
    ],
  },
  "rotate-pdf": {
    intro: [
      "Scanned pages often end up sideways or upside down. Utilo rotates PDF pages without altering text, layout, or image quality.",
      "Rotate every page at once, or enter a page range if only a few sheets need fixing.",
    ],
    when: [
      {
        title: "Sideways scans",
        text: "Fix landscape scans by rotating 90 degrees so text reads upright.",
      },
      {
        title: "Upside-down pages",
        text: "Flip 180-degree pages right side up without rescanning.",
      },
      {
        title: "Mixed orientation",
        text: "Rotate only selected pages so the entire document shares one reading direction.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Select All pages or enter a custom range.",
      "Pick 90, 180, or 270 degrees.",
      "Press Rotate PDF.",
      "Download the new file and check page orientation.",
    ],
    limits: [
      "Rotation updates page display angle only without recompressing images.",
      "Available angles are 90, 180, and 270 degrees.",
      "Locked PDFs must be unlocked first.",
      "Your original file is untouched; output saves as a new PDF.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Does rotation reduce quality?",
        answer:
          "No. Utilo updates the page rotation flag only. Text, vector graphics, and image resolution stay intact.",
      },
      {
        question: "Can I rotate only certain pages?",
        answer:
          "Yes. Choose Page range and enter ranges such as 1-3, 5.",
      },
      {
        question: "Can I flip a page 180 degrees?",
        answer:
          "Yes. Pick 180 degrees to turn upside-down pages upright.",
      },
      {
        question: "Is the original file modified?",
        answer:
          "No. The output downloads as a new PDF file.",
      },
      {
        question: "Are watermarks added?",
        answer:
          "No stamp is placed inside the document; the content stays clean. Only the file name is tagged with Utilo.",
      },
    ],
  },
  "delete-pages": {
    intro: [
      "Reports sometimes include blank trailing pages, duplicate attachments, or internal notes you should not send. Utilo removes those pages and builds a clean PDF without altering the rest.",
      "Pick pages directly from thumbnails or enter a page range. Remaining pages stay in their original order.",
    ],
    when: [
      {
        title: "Blank pages",
        text: "Batch scanners often append blank sheets at the end. Remove them for a tidier packet.",
      },
      {
        title: "Duplicate attachments",
        text: "If a sheet was scanned twice, drop the duplicate without rebuilding the document.",
      },
      {
        title: "Internal notes",
        text: "Strip cover notes or internal sheets before sending a PDF outside your team.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Wait for page thumbnails to render.",
      "Click the pages to delete or enter a range.",
      "Confirm the remaining page count.",
      "Press Delete pages and download the result.",
    ],
    limits: [
      "At least one page must remain in the PDF.",
      "Printed page numbers inside document content do not renumber automatically.",
      "Bookmarks and internal links may shift after pages are removed.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I delete multiple pages at once?",
        answer:
          "Yes. Select multiple thumbnails or enter ranges such as 2-4, 7.",
      },
      {
        question: "Do remaining pages lose quality?",
        answer:
          "No. Kept pages are copied directly without rasterization.",
      },
      {
        question: "Can I undo after processing?",
        answer:
          "Your original PDF is never modified, so you can restart from it anytime.",
      },
      {
        question: "Do printed page numbers update automatically?",
        answer:
          "No. Page numbers already baked into the document text stay as printed.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Files are cleared when you leave the page.",
      },
    ],
  },
  "page-numbers": {
    intro: [
      "Page numbers make formal documents easier to reference, especially when bundled with supporting sheets. Utilo stamps page numbers in the format and position you choose.",
      "Numbers are added as a clean text layer on top of each page without altering existing content.",
    ],
    when: [
      {
        title: "Formal attachments",
        text: "Number combined packets so reviewers can cite exact pages quickly.",
      },
      {
        title: "Reports and proposals",
        text: "Place numbers at bottom center or bottom right using the 1 / N format.",
      },
      {
        title: "Certificate bundles",
        text: "Add sequential numbering across merged certificates.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Pick where the number should appear.",
      "Set the format, starting number, font size, and margin.",
      "Press Add page numbers.",
      "Download the PDF and inspect the first and last pages.",
    ],
    limits: [
      "Numbers apply to every page; skipping specific pages is not yet supported.",
      "Existing printed page numbers are not removed.",
      "Dark page backgrounds may make dark number ink harder to read.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I start numbering from a custom number?",
        answer:
          "Yes. Set Start number to e.g. 5 so page one is labeled 5.",
      },
      {
        question: "Which formats are available?",
        answer:
          "Number only (1), Page 1, or 1 / N. Pick whichever fits your document style.",
      },
      {
        question: "Can I number only selected pages?",
        answer:
          "Currently numbers apply to all pages. Split out a section first if only part of the file needs numbers.",
      },
      {
        question: "Does existing text change?",
        answer:
          "No. Numbers are placed as a new text layer in the page margin.",
      },
      {
        question: "Is a watermark added?",
        answer:
          "No stamp is placed inside the document. Only the page numbers you configure are added, and the file name is tagged with Utilo.",
      },
    ],
  },
  "watermark-pdf": {
    intro: [
      "Watermarks clearly mark drafts, confidential packets, or internal documents. Utilo places a text watermark across every page with custom size, angle, and opacity.",
      "Watermarks are rendered as crisp text layers at 0, 45, or -45 degrees.",
    ],
    when: [
      {
        title: "Draft documents",
        text: "Label work-in-progress files with DRAFT so they are never mistaken for final sign-off.",
      },
      {
        title: "Internal records",
        text: "Stamp INTERNAL or your organization name before sharing across teams.",
      },
      {
        title: "Client previews",
        text: "Add a subtle text mark on sample documents sent for review.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Enter your watermark text.",
      "Adjust font size, angle, and opacity.",
      "Press Add watermark.",
      "Download the PDF and check legibility.",
    ],
    limits: [
      "Text watermarks only; image or logo watermarks are not supported yet.",
      "Existing watermarks inside the PDF are not removed.",
      "Very low opacity may appear faint when printed.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I use an image logo?",
        answer:
          "Only text watermarks are supported in this version.",
      },
      {
        question: "Can the watermark be removed later?",
        answer:
          "The watermark is saved as a text layer on each page. Removing it later requires a PDF editor.",
      },
      {
        question: "Can I adjust the angle?",
        answer:
          "Yes. Choose 0 degrees for horizontal, or 45 and -45 degrees for diagonal marks.",
      },
      {
        question: "Does it apply to all pages?",
        answer:
          "Yes, the watermark is placed on every page in a single pass.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Processing finishes on the page and nothing is stored.",
      },
    ],
  },
  "pdf-to-text": {
    intro: [
      "Sometimes you need to copy text out of a PDF into notes or another document. Utilo reads text page by page, previews it for inspection, and prepares a TXT download.",
      "Scanned PDFs made purely of images contain no text layer, so extraction returns empty and requires OCR.",
    ],
    when: [
      {
        title: "Copy quotes and notes",
        text: "Pull excerpts from reports or articles into your working document.",
      },
      {
        title: "Process plain text",
        text: "Move PDF copy into a word processor or spreadsheet for cleanup.",
      },
      {
        title: "Lightweight text backup",
        text: "Keep a small TXT copy for quick search and reference.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Press Extract text.",
      "Inspect the extracted text in the preview box.",
      "Copy the text or download it as a TXT file.",
      "If the output is empty, check whether the PDF is a scan.",
    ],
    limits: [
      "Image-only scanned PDFs require OCR and cannot be extracted here.",
      "Multi-column or table order may shift during plain-text extraction.",
      "Fonts, colors, and images are not included in TXT output.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Why is the extracted text empty?",
        answer:
          "The PDF likely contains scanned images without an embedded text layer. Utilo reads existing text layers rather than running OCR.",
      },
      {
        question: "Is original formatting preserved?",
        answer:
          "No. Output is plain text, so columns, tables, and styles are not preserved.",
      },
      {
        question: "Does it extract all pages?",
        answer:
          "Yes. Every page is read in order and joined into one text result.",
      },
      {
        question: "Can I copy the text directly?",
        answer:
          "Yes. Use the Copy text button right after extraction finishes.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Text is extracted without uploading the file.",
      },
    ],
  },
  "pdf-to-jpg": {
    intro: [
      "Some chat apps or forms only accept images rather than PDFs. Utilo renders PDF pages into JPG images at the resolution you pick.",
      "Single-page PDFs download as one JPG file, while multi-page selections download as an ordered ZIP archive.",
    ],
    when: [
      {
        title: "Share pages over WhatsApp",
        text: "Convert key pages into JPGs so recipients can view them immediately without a PDF reader.",
      },
      {
        title: "Insert into slides or docs",
        text: "Use 150 DPI for screens and presentations, or 300 DPI for print.",
      },
      {
        title: "Quick visual check",
        text: "Export the first page as an image to inspect scan clarity before sending.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Select DPI resolution and JPG quality.",
      "Pick All pages or a custom range.",
      "Press Convert to JPG.",
      "Download a single JPG or a ZIP of all pages.",
    ],
    limits: [
      "Text inside JPG images cannot be selected or searched.",
      "300 DPI creates larger files and takes longer to render.",
      "If any page fails to render, processing stops cleanly without touching the original file.",
      "Locked PDFs cannot be opened.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I convert all pages?",
        answer:
          "Yes. Choose All pages, or enter a range if you only need specific pages.",
      },
      {
        question: "What resolutions are available?",
        answer:
          "72 DPI for quick previews, 150 DPI for screens and messaging, and 300 DPI for print.",
      },
      {
        question: "Does it download as a ZIP?",
        answer:
          "When more than one page is converted, files are bundled in a ZIP. One page downloads as a single JPG.",
      },
      {
        question: "Can text still be searched?",
        answer:
          "No. JPG is a raster image, so text inside cannot be selected or searched.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Pages are rendered on the fly and cleared when you close the tab.",
      },
    ],
  },
  "pdf-to-png": {
    intro: [
      "PNG uses lossless compression, keeping crisp text and sharp vector lines clean. Utilo renders PDF pages into PNG images at your chosen resolution.",
      "Download a single PNG for one page, or a neatly numbered ZIP archive for multiple pages.",
    ],
    when: [
      {
        title: "Presentation slides",
        text: "Place crisp PDF pages into slides without JPEG compression artifacts.",
      },
      {
        title: "Design layouts",
        text: "Use clean PNG renders inside design tools without blurry text edges.",
      },
      {
        title: "Sharp visual archive",
        text: "Save important pages as lossless PNGs for long-term records.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Pick 72, 150, or 300 DPI resolution.",
      "Select All pages or a custom range.",
      "Press Convert to PNG.",
      "Download a single PNG or a ZIP of all pages.",
    ],
    limits: [
      "PNG files are typically larger than JPG files.",
      "Text inside PNG images cannot be selected or searched.",
      "300 DPI needs more memory and rendering time.",
      "Locked PDFs cannot be opened.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How is PNG different from JPG?",
        answer:
          "PNG avoids lossy compression, so text and fine lines stay sharper at the cost of larger file sizes.",
      },
      {
        question: "Is the background transparent?",
        answer:
          "No. Pages render on a white paper background so documents look true to the original.",
      },
      {
        question: "Can I convert all pages?",
        answer:
          "Yes. Choose All pages or specify a custom range.",
      },
      {
        question: "Does it download as a ZIP?",
        answer:
          "More than one page downloads as a ZIP. A single page downloads directly as a PNG.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Rendering happens locally and nothing is stored.",
      },
    ],
  },
  "images-to-pdf": {
    intro: [
      "Photos of assignments, IDs, certificates, and notes can be turned into a clean PDF. Utilo places each image onto its own page with the paper size, margin, and orientation you pick.",
      "PNG transparency receives a white background, and mobile camera EXIF orientation is respected automatically.",
    ],
    when: [
      {
        title: "Submit photo assignments",
        text: "Place notebook or textbook photos on A4 pages with a 12 pt margin so edges are never clipped.",
      },
      {
        title: "Administrative packets",
        text: "Combine ID photos and supporting documents into a single ready-to-upload PDF.",
      },
      {
        title: "Product catalogs",
        text: "Arrange product images on F4 or Letter pages to send via email or chat.",
      },
    ],
    steps: [
      "Select up to 50 JPG, PNG, or WebP images.",
      "Arrange their order using the up and down buttons.",
      "Pick paper size, orientation, margin, and image fit.",
      "Press Create PDF.",
      "Download and inspect the PDF to confirm every page.",
    ],
    limits: [
      "Maximum of 50 images and 25 MB per image.",
      "Fill page mode crops image edges to cover the sheet. Use Fit all to keep the entire image visible.",
      "Match image size uses each image's aspect ratio and ignores margins.",
      "PDF output places images on pages without editing image content.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which formats are supported?",
        answer:
          "JPG, PNG, and WebP. iPhone HEIC files are not yet supported; export them as JPG first.",
      },
      {
        question: "Can I choose paper size?",
        answer:
          "Yes. Pick A4, F4/Folio, Letter, or Match image. Auto orientation matches each photo.",
      },
      {
        question: "Can I put multiple images in one PDF?",
        answer:
          "Yes, up to 50 images. Each image becomes one page in the list order.",
      },
      {
        question: "Are iPhone photos supported?",
        answer:
          "JPG and PNG photos from iPhone work directly. Convert HEIC files to JPG before adding.",
      },
      {
        question: "Does image quality drop?",
        answer:
          "Images are re-encoded as JPEG. High quality uses 0.92 while Small uses 0.72 for lighter PDFs.",
      },
    ],
  },
  "compress-image": {
    intro: [
      "Product photos and portraits often exceed portal upload limits. Utilo shrinks images toward a target file size, caps max dimensions, or switches formats while preserving aspect ratio.",
      "Process one image or up to 50 at once, then download files individually or bundled in a ZIP.",
    ],
    when: [
      {
        title: "Photos for chat or web",
        text: "Compress to 200 KB and 1280 px max dimension so images load fast and stay crisp.",
      },
      {
        title: "Portal upload limits",
        text: "Shrink photos to 100 KB in JPG format to pass strict form checks.",
      },
      {
        title: "Batch asset cleanup",
        text: "Compress dozens of photos together and download one ZIP archive.",
      },
    ],
    steps: [
      "Select up to 50 images.",
      "Set target size and maximum dimension.",
      "Pick output format and starting quality.",
      "Press Compress images.",
      "Download individual files or a ZIP archive.",
    ],
    limits: [
      "PNG output ignores quality sliders; size shrinks mainly through dimension limits.",
      "Converting transparent images to JPG fills transparent areas with white.",
      "Targets may not always be reached on already tiny or highly detailed images.",
      "EXIF metadata is stripped when images are re-encoded.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I target 100 KB?",
        answer:
          "Yes. Choose the 100 KB preset or enter a custom target. Utilo steps quality and dimensions down to get close to your target.",
      },
      {
        question: "Is EXIF metadata removed?",
        answer:
          "Yes. Re-encoding strips EXIF metadata such as GPS coordinates and camera details.",
      },
      {
        question: "Does PNG transparency stay intact?",
        answer:
          "Yes when output format is PNG or WebP. Transparency turns white only when outputting JPG.",
      },
      {
        question: "Can I compress in batches?",
        answer:
          "Yes, up to 50 images at once. Download them one by one or in a ZIP.",
      },
      {
        question: "Which formats are supported?",
        answer:
          "Input JPG, PNG, and WebP. Output as Original, JPG, PNG, or WebP.",
      },
    ],
  },
  "convert-image": {
    intro: [
      "Different platforms prefer different image formats. Utilo converts JPG, PNG, and WebP into the format you need for one file or an entire batch.",
      "Transparency is preserved for PNG and WebP outputs, while JPG fills transparent pixels with white.",
    ],
    when: [
      {
        title: "Portal requires JPG",
        text: "Turn PNG or WebP screenshots into JPG for older upload forms.",
      },
      {
        title: "WebP for websites",
        text: "Convert photos to WebP for lighter web pages without sacrificing detail.",
      },
      {
        title: "Lossless PNG copies",
        text: "Save images as PNG before further editing or placing onto colored designs.",
      },
    ],
    steps: [
      "Select one or more images.",
      "Choose JPG, PNG, or WebP output format.",
      "Adjust quality for JPG or WebP.",
      "Press Convert images.",
      "Download individual files or a ZIP archive.",
    ],
    limits: [
      "JPG does not support transparency; transparent backgrounds turn white.",
      "Converting to JPG or WebP applies lossy compression.",
      "Camera metadata is removed during re-encoding.",
      "HEIC is not supported yet; convert to JPG first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which formats are supported?",
        answer: "Input JPG, PNG, and WebP. Output JPG, PNG, or WebP.",
      },
      {
        question: "Is transparency preserved?",
        answer:
          "Yes for PNG and WebP outputs. Transparent regions become white when converting to JPG.",
      },
      {
        question: "Can I convert multiple files at once?",
        answer:
          "Yes, up to 50 images per batch, downloadable as a ZIP.",
      },
      {
        question: "Does conversion affect quality?",
        answer:
          "PNG is lossless. JPG and WebP apply compression based on your quality setting.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Conversion runs locally and files are never stored.",
      },
    ],
  },
  "resize-image": {
    intro: [
      "Oversized images slow down web pages and fail upload forms. Utilo scales the longest edge of your image to the pixel size you specify while preserving aspect ratio.",
      "Works for single photos or batches of up to 50 images downloaded as a ZIP.",
    ],
    when: [
      {
        title: "Web-ready photos",
        text: "Scale photos down to 1280 px so pages load faster while staying sharp.",
      },
      {
        title: "Form dimension limits",
        text: "Match portal pixel limits and export directly as JPG.",
      },
      {
        title: "Consistent image sets",
        text: "Resize an entire folder of images to one uniform maximum edge.",
      },
    ],
    steps: [
      "Select one or more images.",
      "Set the longest side in pixels.",
      "Choose output format and quality.",
      "Press Resize images.",
      "Download single files or a ZIP archive.",
    ],
    limits: [
      "Aspect ratio is always locked.",
      "Enlarging a small image cannot add detail missing from the source.",
      "PNG output ignores quality sliders.",
      "EXIF metadata is not carried over.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Does the aspect ratio change?",
        answer:
          "No. Utilo scales the longest side and computes the other side proportionally.",
      },
      {
        question: "Can I resize multiple images at once?",
        answer: "Yes, up to 50 images, with ZIP download support.",
      },
      {
        question: "Does upscaling make photos sharper?",
        answer:
          "No. Upscaling increases pixel dimensions without inventing new fine detail.",
      },
      {
        question: "Which output formats are supported?",
        answer:
          "Original format, JPG, PNG, or WebP. Quality applies to JPG and WebP.",
      },
      {
        question: "Does resizing reduce quality?",
        answer:
          "Downscaling and saving as JPG or WebP may soften tiny details slightly; PNG keeps edges cleaner.",
      },
    ],
  },
  "reorder-pages": {
    intro: [
      "Sometimes page order looks wrong only after a PDF is finished. Utilo copies pages into a new order without altering text, layout, or image quality.",
      "Move pages up or down in the list, or reverse the entire document in one click before saving.",
    ],
    when: [
      {
        title: "Out-of-order packets",
        text: "Place your CV before certificates without merging every file from scratch.",
      },
      {
        title: "Cover sheet at the back",
        text: "Bring a misplaced cover page back to the front of a scan.",
      },
      {
        title: "Cleaner handouts",
        text: "Arrange presentation handouts to match your speaking flow.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Wait for page thumbnails to appear.",
      "Use the up and down buttons to move pages.",
      "Use Reverse order if you want to flip the whole document.",
      "Press Reorder pages and download the result.",
    ],
    limits: [
      "All pages remain in the new PDF. Use Delete Pages to drop unwanted sheets.",
      "Each page appears once per pass.",
      "Bookmarks and internal links may change after reordering.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How do I change the order?",
        answer:
          "Use the move up and move down buttons beside each page row. The top row becomes page 1.",
      },
      {
        question: "Can I reverse all pages at once?",
        answer:
          "Yes. Click Reverse order to flip the sequence, then fine-tune individual pages.",
      },
      {
        question: "Does page content change?",
        answer:
          "No. Pages are copied untouched without rasterization.",
      },
      {
        question: "Can I duplicate a page?",
        answer:
          "Not directly. Each page appears once; export twice and merge if duplicates are needed.",
      },
      {
        question: "Is the original file altered?",
        answer: "No. Utilo builds a new PDF and leaves your source intact.",
      },
    ],
  },
  "crop-pdf": {
    intro: [
      "Scans often leave wide margins, scanner shadows, or blank edges around the content. Utilo trims page margins to the percentages you set.",
      "Adjust each edge independently, check the live crop preview, and download a clean PDF.",
    ],
    when: [
      {
        title: "Wide scan margins",
        text: "Trim extra whitespace so body text looks larger when printed or read on phones.",
      },
      {
        title: "Presentation handouts",
        text: "Remove unused outer borders from slide exports.",
      },
      {
        title: "Tidier attachments",
        text: "Clean up page edges before merging multiple PDFs together.",
      },
    ],
    steps: [
      "Choose one PDF file.",
      "Set top, right, bottom, and left crop margins.",
      "Inspect the preview frame showing the kept area.",
      "Press Crop PDF.",
      "Download the PDF and check the first and last pages.",
    ],
    limits: [
      "Margins are specified as percentages of page dimensions rather than millimeters.",
      "Opposite margins cannot leave less than a minimum visible area.",
      "Content outside the crop box is hidden from view rather than permanently stripped.",
      "Locked PDFs must be unlocked first.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is hidden content deleted?",
        answer:
          "No. Cropping updates the visible page CropBox; content outside the frame is hidden but remains in the file structure.",
      },
      {
        question: "Can I crop just one side?",
        answer:
          "Yes. Adjust only the side you want to trim and leave the other sides at 0.",
      },
      {
        question: "Does the preview match the output?",
        answer:
          "The preview uses page 1 to show exact crop proportions. The same percentages apply across all pages.",
      },
      {
        question: "Can I revert a crop?",
        answer:
          "Your original PDF is never overwritten, so you can always start again from the original file.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Processing stays on your device and files are cleared on tab close.",
      },
    ],
  },
  "rotate-image": {
    intro: [
      "Phone photos sometimes save sideways or upside down. Utilo rotates images by 90, 180, or 270 degrees and optionally flips them horizontally or vertically.",
      "Process a single image or up to 50 files at once and download them individually or as a ZIP.",
    ],
    when: [
      {
        title: "Sideways photos",
        text: "Turn camera scans upright before uploading to portals.",
      },
      {
        title: "Upside-down shots",
        text: "Rotate 180 degrees without reshooting.",
      },
      {
        title: "Mirror and orient",
        text: "Flip images horizontally for layouts or vertically to fix orientation.",
      },
    ],
    steps: [
      "Select one or more images.",
      "Choose the rotation angle.",
      "Enable horizontal or vertical flip if needed.",
      "Pick output format and quality.",
      "Press Rotate images and download the results.",
    ],
    limits: [
      "Available rotation angles are 90, 180, and 270 degrees.",
      "PNG output ignores quality sliders.",
      "Converting to JPG fills transparent regions with white.",
      "EXIF metadata is stripped during export.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I rotate multiple images at once?",
        answer:
          "Yes, up to 50 images per batch, downloadable as a ZIP.",
      },
      {
        question: "Does rotation lower quality?",
        answer:
          "Pixel dimensions stay intact. Lossy compression only applies if you save as JPG or WebP.",
      },
      {
        question: "What is the difference between horizontal and vertical flip?",
        answer:
          "Horizontal flip mirrors left to right. Vertical flip mirrors top to bottom.",
      },
      {
        question: "Does aspect ratio stay the same?",
        answer:
          "Yes. Rotating 90 or 270 degrees swaps width and height proportionally.",
      },
      {
        question: "Which formats are supported?",
        answer:
          "Input JPG, PNG, and WebP. Output Original, JPG, PNG, or WebP.",
      },
    ],
  },
  "qr-code": {
    intro: [
      "QR codes let people open links, save phone numbers, or read short notes without typing. Utilo generates static QR codes from any text and exports them as PNG or SVG.",
      "Customize size, quiet-zone margin, and error correction level. Choose SVG for large prints so edges stay razor sharp at any scale.",
    ],
    when: [
      {
        title: "Shareable links",
        text: "Create a QR code pointing to a form, catalog, or info page for mobile scanning.",
      },
      {
        title: "Menus and flyers",
        text: "Place crisp SVG QR codes on table cards, posters, or brochures.",
      },
      {
        title: "Cards and labels",
        text: "Encode phone numbers, emails, or short instructions for quick scanning.",
      },
    ],
    steps: [
      "Enter the URL or text for your QR code.",
      "Select image size and error correction level.",
      "Inspect the live QR preview.",
      "Download PNG for screens or SVG for print.",
      "Scan the code once to verify before sharing.",
    ],
    limits: [
      "QR codes do not encrypt data. Anyone scanning the code can read its text or URL.",
      "Very long text makes the grid dense and harder to scan from a distance.",
      "High error correction improves durability in print but increases pattern density.",
      "Always test-scan before printing in bulk.",
    ],
    privacy:
      "QR content is never sent anywhere. Codes are generated when you press the button and cleared when the page closes.",
    faq: [
      {
        question: "Are QR codes private?",
        answer:
          "A QR code simply encodes the text or link you enter. Anyone who scans it can read that data, so avoid putting secrets inside.",
      },
      {
        question: "When should I use SVG?",
        answer:
          "Pick SVG for posters, banners, or print materials because vector shapes scale without pixelation. PNG is handy for slides and chat.",
      },
      {
        question: "What is error correction?",
        answer:
          "Error correction lets a QR code remain scannable even if part of it is smudged or covered. Higher levels tolerate more damage with denser patterns.",
      },
      {
        question: "Can I make a QR code for a phone number?",
        answer:
          "Yes. Enter the phone number directly, or prefix it with tel: so phones prompt to call immediately.",
      },
      {
        question: "Do these QR codes expire?",
        answer:
          "No. Static QR codes encode data directly and never depend on an external redirect service.",
      },
    ],
  },
  "pas-photo": {
    intro: [
      "ID photos for job applications, visas, and official forms follow standard print ratios. Utilo crops portraits to 2x3, 3x4, or 4x6 cm and exports at 300 DPI ready for print.",
      "Adjust zoom and framing so your face sits cleanly centered. The original photo is never modified; the result is saved as a JPG.",
    ],
    when: [
      {
        title: "Job applications",
        text: "Prepare 3x4 or 4x6 cm portrait photos matching employer upload requirements.",
      },
      {
        title: "Visas and official forms",
        text: "Create 2x3 cm ID photos for cards, forms, and registrations.",
      },
      {
        title: "Reprints from existing photos",
        text: "Crop an existing portrait neatly and bring the 300 DPI JPG to any print shop.",
      },
    ],
    steps: [
      "Select a clear front-facing portrait photo.",
      "Pick the 2x3, 3x4, or 4x6 cm print size.",
      "Adjust zoom and horizontal/vertical framing.",
      "Check the preview crop.",
      "Press Create ID photo and download the JPG.",
    ],
    limits: [
      "Output clarity depends on your source photo resolution.",
      "Processes one photo at a time.",
      "The original background is kept; use Change Background if you need to replace it.",
      "For official submissions, verify specific agency guidelines.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which print sizes are available?",
        answer:
          "2x3, 3x4, and 4x6 cm, all exported at 300 DPI for crisp printing.",
      },
      {
        question: "Can it replace the background colour?",
        answer:
          "Not on this page. Use the Change Background tool to remove and replace the background.",
      },
      {
        question: "Does it auto-detect faces?",
        answer:
          "No. You control zoom and framing manually using the live preview.",
      },
      {
        question: "What is the output format?",
        answer: "High-quality JPG suitable for both online portals and photo printing.",
      },
      {
        question: "Are my photos safe?",
        answer:
          "Yes. Your photo is never uploaded or stored.",
      },
    ],
  },
  "pdf-to-word": {
    intro: [
      "Need to edit a PDF but don't have Adobe Acrobat? Utilo extracts all the text from your PDF and arranges it into a Word file (.docx) you can open straight away in Microsoft Word, LibreOffice, or Google Docs.",
      "Everything runs on your device. No file is sent to a server and no account is required.",
    ],
    when: [
      {
        title: "Edit a PDF document",
        text: "Download the DOCX, open it in Word or Google Docs, and change the text as needed.",
      },
      {
        title: "Copy content from a report or paper",
        text: "Get all the text out of an academic PDF, report, or contract in an editable format.",
      },
      {
        title: "Build a new document from a PDF template",
        text: "Convert a PDF form or template to Word so you can modify it before printing.",
      },
    ],
    steps: [
      "Select one PDF.",
      "Press Convert to Word.",
      "Wait for text extraction to finish.",
      "Download the DOCX file.",
      "Open in Word, LibreOffice, or Google Docs to start editing.",
    ],
    limits: [
      "Scanned PDFs that contain only images have no text layer, so the DOCX output will be empty.",
      "Visual formatting such as tables, columns, and images is not preserved — only text is extracted.",
      "One PDF is processed at a time.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is the PDF-to-Word conversion perfect?",
        answer:
          "No. The conversion extracts text and organises it page by page, but tables, images, and visual layouts are not carried over. For light editing and copying content, the result is useful enough.",
      },
      {
        question: "Why is the downloaded DOCX empty?",
        answer:
          "The PDF is likely a scanned document — its contents are images, not readable text. Use a PDF with selectable text instead.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The PDF is processed only on your device and is not sent to any server.",
      },
      {
        question: "What format is produced?",
        answer:
          "A standard DOCX file compatible with Microsoft Word 2010 and later, LibreOffice, and Google Docs.",
      },
    ],
  },
  "lock-pdf": {
    intro: [
      "Protect sensitive documents with a password so only authorised people can open them. Ideal for contracts, financial reports, certificates, and other private files.",
      "Encryption runs entirely on your device. No file ever leaves the browser.",
    ],
    when: [
      { title: "Send confidential documents", text: "Lock the PDF before emailing or messaging so only the intended recipient can open it." },
      { title: "Archive important documents", text: "Add a security layer to certificates, deeds, or contracts stored in the cloud or on a USB drive." },
      { title: "Restrict editing", text: "Use an owner password to prevent others from printing or modifying the PDF content." },
    ],
    steps: [
      "Select one PDF.",
      "Enter the open password you want to use.",
      "Enter an owner password to restrict editing (optional).",
      "Press Lock PDF.",
      "Download the locked PDF and store the password somewhere safe.",
    ],
    limits: [
      "PDFs already protected with a password must be unlocked before being locked again.",
      "Encryption uses the standard supported by pdf-lib. For military-grade encryption, use a dedicated tool.",
      "Keep the password safe — Utilo does not store passwords and cannot recover them.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "What is the difference between the open password and the owner password?", answer: "The open password is required to read the PDF. The owner password is required to edit, print, or copy its contents." },
      { question: "Is my password safe?", answer: "Yes. The password is only processed in the browser and is never sent to a server." },
      { question: "What if I forget the password?", answer: "Utilo does not store passwords. If you forget it, the PDF cannot be reopened through Utilo." },
    ],
  },
  "sign-pdf": {
    intro: [
      "Many documents still call for a wet signature, and printing a page just to scan it back feels wasteful. Utilo places a signature image onto the PDF at the page, position, and size you choose, with no extra app.",
      "Sign once on paper, photograph it against a plain background, then reuse that image for every document after it.",
    ],
    when: [
      {
        title: "Contracts and agreements",
        text: "Sign the approval page of an employment, rental, or partnership contract before sending the file on.",
      },
      {
        title: "Official letters",
        text: "Add your signature to a cover letter, permission letter, or power of attorney that must go out as a PDF.",
      },
      {
        title: "Administrative forms",
        text: "Complete registration paperwork that only asks for a signature on one specific page.",
      },
    ],
    steps: [
      "Select the PDF you want to sign.",
      "Upload a signature photo shot against a plain background.",
      "Choose the target pages, position, and size.",
      "Check the summary, then press Sign PDF.",
      "Download the signed PDF and open it to confirm the placement.",
    ],
    limits: [
      "The signature is placed as an image, not a certified digital signature.",
      "The background of your signature photo comes along. Use white paper and even lighting.",
      "Locked or damaged PDFs cannot be processed.",
      "One PDF and one signature image per job.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is this signature legally valid?",
        answer:
          "Utilo only places a signature image onto your document. Whether it is accepted depends on the receiving party's rules, and some transactions still require a certified digital signature.",
      },
      {
        question: "How do I make a signature image?",
        answer:
          "Sign a sheet of white paper with a dark pen, photograph it from directly above in even light, then crop so only the signature remains.",
      },
      {
        question: "Can I reuse the same signature?",
        answer:
          "Yes. Keep the image on your device and upload it again for each new document.",
      },
      {
        question: "Can I sign only certain pages?",
        answer:
          "Yes. Choose all pages, the first page, the last page, or type a range such as 2-3.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The PDF and signature image are used only for this task and are not stored once the page is closed.",
      },
    ],
  },
  "redact-pdf": {
    intro: [
      "When you share a document, some parts rarely need to be read by anyone else: ID numbers, account numbers, a home address, or a salary figure. Utilo covers those parts with a black box so they no longer show on the page.",
      "You draw a box right over the sensitive area in the preview, review the result, then save a new PDF with those regions covered.",
    ],
    when: [
      {
        title: "Receipts and invoices",
        text: "Hide account numbers and balances before sending payment proof to a group chat or to someone else.",
      },
      {
        title: "Identity documents",
        text: "Mask national ID numbers, family card numbers, or addresses on scanned cards before uploading them.",
      },
      {
        title: "Work files",
        text: "Conceal client names, prices, or internal notes on a proposal shared outside the team.",
      },
    ],
    steps: [
      "Select one PDF.",
      "Pick the page you want to redact.",
      "Drag over the preview to draw a black box.",
      "Review each box and delete any you do not want.",
      "Press Save redacted PDF, then download and check the result.",
    ],
    limits: [
      "Boxes are added as a layer on top of the page. The text underneath stays in the file, so this masks the view rather than removing the data from the PDF.",
      "Only the pages you mark are redacted.",
      "Locked or damaged PDFs cannot be processed.",
      "For legal use, double-check the redaction rules the receiving party requires.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is the text under a box really gone?",
        answer:
          "Not entirely. A box covers the visible page, but the original text still lives inside the PDF and can be read by some tools. If the data must be fully removed, rebuild the document without it.",
      },
      {
        question: "Can I redact several pages?",
        answer:
          "Yes. Draw boxes on every page you need, then save them all at once.",
      },
      {
        question: "Can I delete a box I placed by mistake?",
        answer:
          "Yes. Each box can be removed individually before you save.",
      },
      {
        question: "Can boxes be removed after saving?",
        answer:
          "A box becomes part of the PDF page. To remove it, start again from the original file.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The PDF is used only for this task and is not stored once the page is closed.",
      },
    ],
  },
  "crop-image": {
    intro: [
      "Photos often carry unwanted edges: extra background, a table corner, or empty space along the side. Utilo crops the image to the ratio you need so the subject fills more of the frame.",
      "Pick a square ratio for profile photos, a landscape ratio for covers, or free if you only want to trim the edges. Adjust zoom and framing, then save in the format you prefer.",
    ],
    when: [
      {
        title: "Profile photos and uploads",
        text: "Crop to a 1:1 ratio so the photo sits neatly inside a circular or square frame in messaging and social apps.",
      },
      {
        title: "Covers and banners",
        text: "Use a 16:9 or 3:2 ratio for page headers, video thumbnails, and digital banners.",
      },
      {
        title: "Tidying the edges",
        text: "Trim the parts that distract from a shot so the subject stands out.",
      },
    ],
    steps: [
      "Select one image.",
      "Choose a crop ratio.",
      "Adjust zoom and framing in the preview.",
      "Pick the output format and quality.",
      "Press Crop image, then download the result.",
    ],
    limits: [
      "Processes one image at a time.",
      "Any area enlarged past the original size will look softer.",
      "Changing the output format cannot add detail that is not in the original.",
      "Images with transparency are best saved as PNG so the background stays clear.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which ratios are available?",
        answer:
          "Free, 1:1, 4:3, 3:4, 16:9, 9:16, 3:2, and 2:3. Choose Free if you only want to trim edges without changing the shape.",
      },
      {
        question: "Does cropping reduce quality?",
        answer:
          "No, as long as the result is not larger than the original. Utilo crops at the source resolution instead of shrinking and enlarging again.",
      },
      {
        question: "Which output formats can I pick?",
        answer:
          "The original format, JPG, PNG, or WebP. Choose PNG when the image has transparent parts you want to keep.",
      },
      {
        question: "Can I crop several images at once?",
        answer:
          "This page processes one image at a time so the preview stays accurate.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The image is used only for this task and is not stored once the page is closed.",
      },
    ],
  },
  "compare-pdf": {
    intro: [
      "Documents often go through several revisions before they are final, and spotting what changed between two versions by eye is easy to miss. Utilo compares two PDFs page by page, both by appearance and by text.",
      "The result gives one row per page, with a similarity score, text excerpts from both versions, and boxes over the areas that differ most.",
    ],
    when: [
      {
        title: "Document revisions",
        text: "Check whether the latest proposal only changed a number or also shifted other content on the same page.",
      },
      {
        title: "Contract checks",
        text: "Compare a contract draft returned by the other side against the version you sent to see which clauses were touched.",
      },
      {
        title: "Proof of changes",
        text: "Show exactly which pages changed when handing a revised report to a manager or client.",
      },
    ],
    steps: [
      "Pick PDF A as the original or older version.",
      "Pick PDF B as the comparison version.",
      "Press Compare PDFs and wait for the run to finish.",
      "Open a page marked different to see the text and areas that changed.",
      "Use the result to decide which pages still need work.",
    ],
    limits: [
      "Visual comparison uses low-resolution thumbnails, so very small changes can slip past the image even though they still appear in the text comparison.",
      "Scanned PDFs carry no text layer, so the comparison relies on the images alone.",
      "Pages that exist in only one version are flagged as present in a single file.",
      "Neither PDF is modified and nothing is downloaded from this page.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are my PDFs uploaded to a server?",
        answer:
          "No. Both PDFs are read and rendered on this page. Nothing leaves your device.",
      },
      {
        question: "How accurate is the comparison?",
        answer:
          "The text comparison is very accurate because it compares the actual text per page. The visual comparison uses a fixed grid of areas, which is enough to spot shifted regions without reading every character.",
      },
      {
        question: "Why are two pages that look the same flagged as different?",
        answer:
          "There may be a small difference in the text, punctuation, or a hidden layer. Open the page to see the text excerpts from both versions.",
      },
      {
        question: "Can I compare more than two PDFs?",
        answer:
          "This page compares two files at a time. For several versions, compare them in pairs and note which pages changed.",
      },
      {
        question: "Can I download the comparison result?",
        answer:
          "Not yet. The comparison stays on this page. You can copy the visible text excerpts or screenshot it if you need a record.",
      },
    ],
  },
  "flatten-pdf": {
    intro: [
      "PDF forms often store answers as a separate layer on top of the page. Some viewers show them correctly; others lose the values, clip them, or let them be edited. Flattening a PDF merges those answers into the page.",
      "Pick form field mode to lock the form, or full flatten when you also want to clear annotations and page transparency.",
    ],
    when: [
      {
        title: "Locking a form",
        text: "After filling in a registration or application form, flatten it so the recipient can no longer edit the values.",
      },
      {
        title: "Printing and uploads",
        text: "Portals and print shops often ignore the form layer. A flattened PDF looks the same everywhere.",
      },
      {
        title: "Cleaning output",
        text: "Remove links, comments, and sticky notes from the page before sending the file to someone else.",
      },
    ],
    steps: [
      "Pick one PDF.",
      "Choose the mode: form fields or full flatten.",
      "Press Flatten PDF.",
      "Read the result note to see how many fields and annotations were processed.",
      "Download the result and open it in another viewer to confirm it looks identical.",
    ],
    limits: [
      "Flattening form fields is permanent in the output file. The values can no longer be reopened from it.",
      "Full flatten also removes links, comments, and page transparency. Keep the original file if you still need them.",
      "Locked or damaged PDFs cannot be flattened.",
      "Processing runs on your device and never sends the file anywhere.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "What is the difference between the two modes?",
        answer:
          "Form field mode turns form fields into page content and keeps links and comments. Full flatten does the same while also removing other annotations and simplifying transparency.",
      },
      {
        question: "Can the PDF still be edited after flattening?",
        answer:
          "Its form fields can no longer be edited. The page itself is still ordinary PDF content, so you can still add marks or crop it in another app.",
      },
      {
        question: "What if the PDF has no form?",
        answer:
          "Utilo still copies the PDF content and says so in the result note. In full flatten mode, annotations and transparency are still cleaned up.",
      },
      {
        question: "Does text quality change?",
        answer:
          "No. Flattening moves form fields into page content without re-rendering, so text and images stay sharp.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The PDF is used only for this task and is not stored once the page is closed.",
      },
    ],
  },
  "grayscale-pdf": {
    intro: [
      "Not every document needs to be printed in color. For attachments, photocopies, or office archives, a black-and-white version uses less ink and reads well on ordinary printers. Utilo converts each page to grayscale or black and white.",
      "You can pick a grayscale tone that keeps shading, or a high-contrast black and white for text and lines. Resolution is adjustable so the result fits your print needs.",
    ],
    when: [
      {
        title: "Cheaper printing",
        text: "Prepare attachments that stay sharp on a black-and-white printer without using color ink.",
      },
      {
        title: "Submission requirements",
        text: "Follow instructions from agencies or schools that ask for black-and-white document copies.",
      },
      {
        title: "Lighter archives",
        text: "Shrink color PDFs kept for internal archives that are only read occasionally.",
      },
    ],
    steps: [
      "Pick one PDF.",
      "Choose the output tone: grayscale or high contrast.",
      "Pick the resolution you need.",
      "Press Convert to grayscale.",
      "Review the result and download the new PDF.",
    ],
    limits: [
      "Because pages are re-rendered as images, the text layer is lost. The output cannot be searched or selected.",
      "File size follows the chosen resolution. Higher resolution means a larger file.",
      "Elements with similar brightness, such as red and green, will look identical after conversion.",
      "Locked or damaged PDFs cannot be processed.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can text still be copied after conversion?",
        answer:
          "No. Output pages are grayscale or black-and-white images, so there is no text layer inside. If you still need selectable text, use Compress PDF with Keep text mode.",
      },
      {
        question: "Which resolution should I pick?",
        answer:
          "150 DPI is enough for reading on screen, 200 DPI suits office printing, and 300 DPI gives a finer print at a larger file size.",
      },
      {
        question: "What is the difference between grayscale and high contrast?",
        answer:
          "Grayscale keeps the shading of each pixel, while high contrast applies a hard threshold so the result is only black and white. High contrast suits text, but photo detail can be lost.",
      },
      {
        question: "Will a colored background disappear?",
        answer:
          "Yes. Every color becomes a brightness level, so a light colored background will appear very light gray or white.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The PDF is processed when you press the button and is not stored once the page is closed.",
      },
    ],
  },
  "metadata-pdf": {
    intro: [
      "Every PDF carries metadata: title, author, subject, keywords, the app that made it, and dates. These values show up in PDF viewers and can leak your work account name or device name before a file goes out.",
      "Utilo shows the metadata stored inside the PDF, then lets you edit the fields you need or clear it entirely. Page content is left alone.",
    ],
    when: [
      {
        title: "Sending to others",
        text: "Clear your work account name or device name before sending a file to a client, school, or external portal.",
      },
      {
        title: "Tidying the title",
        text: "Replace a generic filename or Untitled title with the real report heading.",
      },
      {
        title: "Archives and catalogs",
        text: "Add author, subject, and keywords so documents are easy to find in a shared file library.",
      },
    ],
    steps: [
      "Pick one PDF.",
      "Review the metadata shown on the page.",
      "Edit the fields you need, or press Remove all metadata.",
      "Press Save new PDF.",
      "Download the result and check it again if needed.",
    ],
    limits: [
      "The metadata shown is what is stored in the PDF info dictionary. Some PDFs do not store every field.",
      "Metadata inside images or watermarks does not change because it is part of the page.",
      "Removing metadata does not remove a digital signature attached to the file.",
      "Locked or damaged PDFs cannot have their metadata updated.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Which fields can I edit?",
        answer:
          "Title, author, subject, keywords, creator, and producer. Dates are shown as-is and only change when you remove all metadata.",
      },
      {
        question: "What happens when I remove all metadata?",
        answer:
          "Title, author, subject, keywords, creator, and producer are cleared, along with the dates. Page content is unchanged.",
      },
      {
        question: "How do I enter keywords?",
        answer:
          "Type them on one line separated by commas. Utilo splits them into a proper keyword list.",
      },
      {
        question: "Can metadata be restored?",
        answer:
          "Yes, as long as you have not overwritten the original. Metadata is only written to a new output file.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. Metadata is read and written when you press save, and no file is sent to a server.",
      },
    ],
  },
  "text-to-pdf": {
    intro: [
      "Sometimes the content is just a few paragraphs: meeting notes, a short list, a brief script, or a message that has to go out as a file. Copying it into a word processor just to export a PDF feels like overkill.",
      "Paste your text, pick a paper size and font, and Utilo wraps it into a tidy PDF with automatic pagination.",
    ],
    when: [
      {
        title: "Meeting notes",
        text: "Turn rough notes into a PDF attachment you can share with the team after the meeting.",
      },
      {
        title: "Short scripts",
        text: "Send a caption or short script by email as a separate file instead of stuffing it into the message body.",
      },
      {
        title: "From a TXT file",
        text: "Upload a TXT file and get a PDF with clean pagination and margins.",
      },
    ],
    steps: [
      "Paste or write text in the box, or upload a TXT file.",
      "Fill in the file name if you want one.",
      "Pick a paper size, font family, and font size.",
      "Press Create PDF.",
      "Download the PDF result.",
    ],
    limits: [
      "Standard PDF fonts only cover the Latin alphabet. Emoji and non-Latin scripts are simplified or dropped, and the count is reported in the result note.",
      "Very long text is split across pages automatically. This page caps text at 200,000 characters.",
      "Formatting such as bold, italics, or tables is not read because the source is plain text.",
      "Locked or damaged PDFs uploaded as TXT are not processed.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Do I need an account?",
        answer:
          "No. Everything runs on your device with no account and no upload to a server.",
      },
      {
        question: "Which paper sizes are available?",
        answer:
          "A4, F4, and Letter. Pick F4 if the document will be printed in Indonesia, and Letter for files sent to the United States.",
      },
      {
        question: "Why do emoji disappear?",
        answer:
          "Standard PDF fonts do not carry emoji glyphs. Characters outside the Latin alphabet are simplified so the job never fails, and the count is reported once processing finishes.",
      },
      {
        question: "Can text be copied from the resulting PDF?",
        answer:
          "Yes. The output contains real text rather than images, so it stays searchable and selectable.",
      },
      {
        question: "Are my files safe?",
        answer:
          "Yes. The text you type never leaves this page, including the contents of any TXT file you upload.",
      },
    ],
  },
  "password-generator": {
    intro: [
      "Strong passwords must be random, long, and unique per account. Utilo uses crypto.getRandomValues with rejection sampling so every character is chosen uniformly without modulo bias.",
      "Generated passwords are never sent to any server and never saved to localStorage.",
    ],
    when: [
      {
        title: "Email, banking, and cloud accounts",
        text: "Generate 16-24 character passwords combining uppercase, lowercase, numbers, and symbols.",
      },
      {
        title: "API keys or internal tokens",
        text: "Adjust length up to 128 characters for local development secrets.",
      },
    ],
    steps: [
      "Choose password length (8-128 characters).",
      "Enable character sets (uppercase, lowercase, numbers, symbols).",
      "Click Generate new password, then copy the result.",
    ],
    limits: [
      "At least one character set must be selected.",
      "Generated passwords are not saved automatically; store them in a password manager.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are generated passwords stored or sent anywhere?",
        answer:
          "No. Passwords are created locally using crypto.getRandomValues and only exist in memory while this tab is open.",
      },
    ],
  },
  "json-formatter": {
    intro: [
      "API responses and config files often arrive minified or with syntax typos. Utilo validates JSON syntax, formats indentation, sorts keys, or minifies output instantly.",
    ],
    when: [
      {
        title: "Inspect API payloads",
        text: "Pretty-print raw JSON strings so nested objects and arrays are easy to read.",
      },
      {
        title: "Validate before deploying",
        text: "Catch missing quotes or trailing commas before shipping configuration files.",
      },
    ],
    steps: [
      "Paste your JSON text into the input field.",
      "Pick indentation (2 spaces, 4 spaces, Tab, or Minify).",
      "Copy the formatted output or download it as a .json file.",
    ],
    limits: [
      "Maximum 2,000,000 characters and 128 nesting levels.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my JSON sent to a server?",
        answer:
          "No. Parsing and formatting finish without sending anything to a server.",
      },
    ],
  },
  "base64-url": {
    intro: [
      "Encode and decode Base64 with full UTF-8 support (including emoji and non-ASCII text), URL encoding, and inspect JWT headers and payloads.",
    ],
    when: [
      {
        title: "Inspect JWT claims",
        text: "Check token claims (sub, exp, iat) and expiration status without pasting tokens into third-party sites.",
      },
      {
        title: "Encode URL parameters or payloads",
        text: "Convert strings safely for query parameters or UTF-8 Base64.",
      },
    ],
    steps: [
      "Select an operation (Base64, URL, or JWT Inspector).",
      "Paste text or a token into the input box.",
      "Copy the live output.",
    ],
    limits: [
      "Maximum input length is 500,000 characters.",
      "JWT Inspector only decodes header and payload; signature verification must still be done on your server.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Does JWT Inspector verify the signature?",
        answer:
          "No. Cryptographic signature verification requires your server secret or public key.",
      },
    ],
  },
  "hash-generator": {
    intro: [
      "Compute cryptographic SHA-256, SHA-384, or SHA-512 digests for text or local files using the Web Crypto API, and compare against official checksums.",
    ],
    when: [
      {
        title: "Verify downloaded files",
        text: "Confirm that an installer or ISO matches the publisher's official SHA-256 checksum.",
      },
      {
        title: "Check text integrity",
        text: "Generate hex digests quickly without installing extra CLI tools.",
      },
    ],
    steps: [
      "Pick Text or File source and choose an algorithm (SHA-256 recommended).",
      "Enter text or drop a file from your device.",
      "Optionally paste an expected checksum to verify a match.",
    ],
    limits: [
      "Maximum file size is 200 MB per check.",
      "SHA-1 is included only for legacy checksum compatibility and is not collision-resistant.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my file uploaded when hashing?",
        answer:
          "No. The file is read locally and the hash is computed with crypto.subtle.digest.",
      },
    ],
  },
  "word-counter": {
    intro: [
      "Paste or type text into the area below and Utilo instantly counts words, characters, sentences, paragraphs, and lines.",
      "Text is never sent to any server.",
    ],
    when: [
      {
        title: "Writing essays or reports",
        text: "Track your word count while writing to meet minimum or maximum requirements.",
      },
      {
        title: "Checking content length",
        text: "Make sure social media captions, product descriptions, or bios stay within character limits.",
      },
    ],
    steps: [
      "Paste or type text into the text area.",
      "Statistics update in real time.",
      "Copy a portion of the text to check a specific section.",
    ],
    limits: [
      "Maximum 100,000 characters.",
      "Sentence counting uses periods, exclamation marks, and question marks as delimiters.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my text saved anywhere?",
        answer:
          "No. Text is never sent to any server.",
      },
    ],
  },
  "case-converter": {
    intro: [
      "Paste text, choose a case format, and copy the result. Conversion happens instantly with no button press required.",
      "Eight formats are available: UPPER, lower, Title Case, Sentence case, camelCase, PascalCase, snake_case, and kebab-case.",
    ],
    when: [
      {
        title: "Clean up copy-pasted text",
        text: "Text copied from PDFs or the web often has inconsistent capitalisation. Use Sentence case to tidy it up.",
      },
      {
        title: "Convert variable names",
        text: "Quickly convert variable names from snake_case to camelCase or any other format.",
      },
    ],
    steps: [
      "Paste or type text.",
      "Pick an output format.",
      "Copy the converted result.",
    ],
    limits: [
      "Maximum 100,000 characters.",
      "Title Case capitalises every word including conjunctions.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is text sent to a server?",
        answer: "No. Values are calculated without sending data to a server.",
      },
    ],
  },
  "timestamp-converter": {
    intro: [
      "Enter a Unix timestamp in seconds or milliseconds to see the matching date and time. Or enter a date to get its Unix timestamp.",
      "Useful for debugging API responses, checking JWT expiry, or reading server log timestamps.",
    ],
    when: [
      {
        title: "Debug API responses",
        text: "Many APIs return created_at or expires_at as Unix timestamps. Convert to a readable date instantly.",
      },
      {
        title: "Check token expiry",
        text: "JWTs and OAuth tokens store exp as a Unix timestamp. Enter the number to find out when it expires.",
      },
    ],
    steps: [
      "Enter a Unix timestamp on the left, or a date on the right.",
      "The conversion appears immediately.",
      "Copy the value you need.",
    ],
    limits: [
      "Supports timestamps up to year 9999.",
      "Negative timestamps (before 1970) are not supported.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "What is the difference between seconds and milliseconds?",
        answer:
          "Unix timestamps in seconds are the common standard. Milliseconds are used by JavaScript (Date.now()) and some databases. Utilo detects the unit automatically.",
      },
    ],
  },
  "color-converter": {
    intro: [
      "Enter a colour in HEX, RGB, or HSL and see the equivalent values in the other formats instantly. All conversions are calculated without sending data.",
      "Handy for web designers moving between Figma, Tailwind CSS, and CSS code.",
    ],
    when: [
      {
        title: "Convert design colours to CSS",
        text: "Figma shows colours as HEX. Modern CSS often uses HSL. Convert without manual calculation.",
      },
      {
        title: "Check colour contrast",
        text: "Use the L (lightness) value in HSL as a quick guide to check whether text has enough contrast against a background.",
      },
    ],
    steps: [
      "Enter a HEX, RGB, or HSL value.",
      "The other formats update immediately.",
      "Copy the format you need.",
    ],
    limits: [
      "Only solid RGB colours are supported. Alpha/opacity is not converted.",
      "HSL values are rounded to whole numbers.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Does it support oklch or lch?",
        answer:
          "Not yet. Utilo currently supports HEX, RGB, and HSL, which are the most common formats for CSS and web design.",
      },
    ],
  },
  "unit-converter": {
    intro: [
      "Pick a unit category, enter a value, and see all conversions at once. Eight categories: length, weight, temperature, area, volume, speed, time, and digital data.",
    ],
    when: [
      { title: "Physics and maths homework", text: "Convert metres to feet, kilograms to pounds, or Celsius to Fahrenheit in seconds." },
      { title: "Cooking and recipes", text: "Convert cups to millilitres, tablespoons to millilitres, or gallons to litres." },
      { title: "IT and networking", text: "Convert MB to GB, or Mbit to Mbit/s for bandwidth and capacity planning." },
    ],
    steps: [
      "Choose a unit category.",
      "Select a source unit and enter a value.",
      "Pick a target unit and see the result.",
      "An all-units conversion table appears automatically below.",
    ],
    limits: [
      "Temperature uses accurate affine conversion, not just a multiplication factor.",
      "Precision is limited by the browser's standard 64-bit floating point.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "Is data sent to a server?", answer: "No. No data is sent to a server." },
    ],
  },
  "percent-calc": {
    intro: [
      "Calculate percentages with five modes: find X% of Y, find what percentage X is of Y, calculate percentage change, add a percentage, and subtract a percentage.",
      "Calculation steps are shown below the result for easy verification.",
    ],
    when: [
      { title: "Calculate a discount", text: "Use Subtract X% mode to find the price after a discount. Example: 500 minus 20% = 400." },
      { title: "Exam scores", text: "Use the 'X is what % of Y' mode to find the percentage from a raw score." },
      { title: "Price or salary change", text: "Use % Change mode to calculate the percentage increase or decrease." },
    ],
    steps: [
      "Choose the calculation mode that fits your question.",
      "Enter values in both fields.",
      "The result and calculation steps appear automatically.",
    ],
    limits: [
      "A total value of zero cannot be used as a divisor.",
      "A starting value of zero cannot be used for percentage change calculations.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "Can I calculate more than one thing at a time?", answer: "Not yet. Each calculation is done one at a time. Switch the mode and values for a different calculation." },
    ],
  },
  "lorem-ipsum": {
    intro: [
      "Generate Lorem Ipsum dummy text for designs, prototypes, layout testing, or development. A live preview updates as you change settings.",
      "Three formats are available: paragraphs, sentences, or words. All text is generated locally.",
    ],
    when: [
      { title: "UI design mockups", text: "Fill text areas with dummy content before real content is available." },
      { title: "Typography testing", text: "See how fonts and text sizes look with realistic content." },
      { title: "Web or document prototypes", text: "Quickly fill text placeholders without writing real content." },
    ],
    steps: [
      "Choose an output format: paragraphs, sentences, or words.",
      "Set the count to match your needs.",
      "A live preview appears in the main panel.",
      "Copy all text with the Copy button, or hit Regenerate for a fresh variation.",
    ],
    limits: [
      "Maximum 50 paragraphs, 200 sentences, or 2,000 words per generation.",
      "Text is generated from a classic Latin word pool and is not meaningful content.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "Is the text different every time?", answer: "Press Regenerate to get a new variation with the same settings." },
    ],
  },
  "table-to-csv": {
    intro: [
      "Have data in Excel or Google Sheets that needs to be a CSV? Just select and copy the whole table, paste it here, and download the result as CSV.",
      "No Excel install, no Google account needed. Everything runs in the browser.",
    ],
    when: [
      { title: "Export Sheets data to another system", text: "Many systems accept data imports as CSV. Convert your Sheets table in one step." },
      { title: "Clean and reformat data", text: "Pick the right delimiter and enable quote-all to ensure text-type data is not corrupted." },
      { title: "Share data in a universal format", text: "CSV can be opened in almost any spreadsheet, database, or data analysis tool." },
    ],
    steps: [
      "Copy data from Excel or Google Sheets.",
      "Paste into the text area.",
      "Check the table preview — adjust the delimiter if needed.",
      "Enter a file name.",
      "Press Download CSV.",
    ],
    limits: [
      "Very large tables (more than 100,000 rows) may slow down the browser.",
      "Special cell formats like colours or formulas are not preserved — only the text values.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "How do I copy from Excel?", answer: "Select the cells you want to convert, press Ctrl+C, then paste into the Utilo text area." },
      { question: "Why does my data look garbled?", answer: "Try changing the delimiter from Auto to Tab or Comma to match your source data." },
      { question: "Is a UTF-8 BOM included?", answer: "Yes. The downloaded CSV includes a UTF-8 BOM so non-Latin characters display correctly in Excel." },
    ],
  },
  "signature-maker": {
    intro: [
      "Create a digital signature three ways: draw on a canvas, type your name and choose a cursive font, or upload an existing signature photo.",
      "The result is a transparent PNG ready to paste into Word documents, PDFs, emails, or presentations. Everything is generated when you press the button.",
    ],
    when: [
      {
        title: "Signing digital documents",
        text: "Create a signature PNG once, then paste it into PDFs via Utilo's Sign PDF tool, or insert it into Word, Excel, or Google Docs.",
      },
      {
        title: "Professional email signatures",
        text: "Add a stylised signature to your email footer as a PNG image.",
      },
      {
        title: "Job applications and official forms",
        text: "Create a clean typed signature and paste it onto PDF forms or Word documents.",
      },
    ],
    steps: [
      "Choose a creation method: Draw, Type, or Upload.",
      "Draw: sign on the canvas. Type: enter your name and pick a font. Upload: drop in a signature photo.",
      "Set the ink colour and PNG output size.",
      "Press Create Signature to generate the PNG file.",
      "Download the transparent PNG or copy it straight to your clipboard.",
    ],
    limits: [
      "Draw mode requires a device that supports pointer events (mouse, stylus, or touch screen).",
      "Upload mode removes white backgrounds automatically; coloured backgrounds are not removed.",
      "This is not a certified electronic signature (it has no cryptographic certificate).",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my signature sent to a server?",
        answer:
          "No. The image is never uploaded and never sent anywhere.",
      },
      {
        question: "How do I use the PNG in a PDF?",
        answer:
          "Download the PNG first, then open Utilo's Sign PDF tool and upload the PNG as your signature.",
      },
    ],
  },
  "cv-builder": {
    intro: [
      "The resume builder handles the layout for you. Fill in your details, experience, education, and skills, then choose a template, accent colour, and content density.",
      "The preview follows the paper width you select. The final output is a PDF you can attach to an email or upload to an application portal.",
    ],
    when: [
      {
        title: "Applying through a job portal",
        text: "Many portals ask for a resume as a PDF with tidy layout. Fill in your details, download, then upload to the portal.",
      },
      {
        title: "Tidying up an old resume",
        text: "If your old resume got messy after adding new roles, rebuild it here with a clearer order.",
      },
      {
        title: "Applying by email",
        text: "The PDF uses consistent margins and a clear file name, so recruiters can identify it quickly.",
      },
    ],
    steps: [
      "Fill in your full name and the contact details you want to show.",
      "Write a short summary, then add experience, education, skills, languages, and certifications.",
      "Pick a template, accent colour, paper size, margin, and density.",
      "Check the preview, then turn off sections you have not filled in.",
      "Press Create resume PDF and download the result.",
    ],
    limits: [
      "Resumes use standard PDF fonts, so characters outside the Latin alphabet such as emoji and non-Latin scripts are simplified.",
      "The preview follows the paper width. The exact page count appears once the PDF is built.",
      "Your details are kept as a draft on this device. Use the Clear draft button on a shared computer.",
      "The photo is cropped into a circle and kept only as a draft. It is never sent anywhere.",
      "This resume is not a hiring assessment. The content and order remain your decision.",
    ],
    privacy:
      "Your resume details are kept as a draft on this device so they survive a page reload. The PDF is built when you press the button and is not stored after the session ends.",
    faq: [
      {
        question: "Can I edit the resume again?",
        answer:
          "Yes. Your details stay as a draft as long as site data is not cleared. Open this page again, change what you need, then build a new PDF.",
      },
      {
        question: "Is there a watermark in the PDF?",
        answer:
          "There is no stamp or watermark inside the document. The Utilo name only appears in the download file name.",
      },
      {
        question: "Which paper sizes are available?",
        answer:
          "A4, F4, and Letter. A4 is the most common choice for job applications in Indonesia.",
      },
      {
        question: "Is a photo required?",
        answer:
          "No. The photo is optional and appears as a circle in the top right corner. The resume stays tidy without one.",
      },
    ],
  },
  "invoice": {
    intro: [
      "The invoice maker handles the layout for you. Fill in the sender, client, and line items, then choose a layout, accent colour, and paper size.",
      "The preview follows the paper width you select. The final output is a PDF you can send straight to your customer.",
    ],
    when: [
      {
        title: "Billing a client",
        text: "Send a tidy invoice after a job or order is done, without arranging a table by hand.",
      },
      {
        title: "Small businesses and freelancers",
        text: "Create repeat invoices with your own number and date, then keep the PDF as a record.",
      },
      {
        title: "Tidying up transaction records",
        text: "An invoice PDF with clear figures is easier to reconcile when you do your bookkeeping.",
      },
    ],
    steps: [
      "Enter your business or sender name with the address and contact.",
      "Add the client name and details.",
      "Set the invoice number, issue date, due date, and currency.",
      "List the items or services with quantity and unit price.",
      "Pick a layout, accent colour, and paper size, then download the PDF.",
    ],
    limits: [
      "Invoices use standard PDF fonts, so characters outside the Latin alphabet such as emoji and non-Latin scripts are simplified.",
      "The preview follows the paper width. The exact page count appears once the PDF is built.",
      "Amounts are calculated from the numbers you enter. Thousand separators are ignored, so 1,500,000 and 1500000 are treated the same.",
      "Your details are kept as a draft on this device. Use the Clear draft button on a shared computer.",
      "This invoice is not an official tax document. The content and format remain your decision.",
    ],
    privacy:
      "Your invoice details are kept as a draft on this device so they survive a page reload. The PDF is built when you press the button and is not stored after the session ends.",
    faq: [
      {
        question: "Can I edit the invoice again?",
        answer:
          "Yes. Your details stay as a draft as long as site data is not cleared. Open this page again, change what you need, then build a new PDF.",
      },
      {
        question: "Is there a watermark in the PDF?",
        answer:
          "There is no stamp or watermark inside the document. The Utilo name only appears in the download file name.",
      },
      {
        question: "How are tax and discount calculated?",
        answer:
          "The discount is subtracted from the subtotal first, then tax is calculated on the remainder. Enter the discount as an amount, not a percentage.",
      },
      {
        question: "Which currency can I use?",
        answer:
          "Any. You can type Rp, USD, or another code. Utilo formats thousands separators following the page language.",
      },
    ],
  },
  "unlock-pdf": {
    intro: [
      "Have a locked PDF you want to remove protection from for easier access? Enter the correct password and Utilo produces an unlocked copy.",
      "Everything runs on your device. The PDF and password are never sent to a server.",
    ],
    when: [
      { title: "Open an old PDF you kept locked", text: "If you still remember the password, remove protection so you don't need to type it every time." },
      { title: "Share a PDF with many people", text: "Remove the password so recipients can open it without needing to know it." },
      { title: "Process a locked PDF with other tools", text: "Some tools reject password-protected PDFs. Remove the password first, then process." },
    ],
    steps: [
      "Select a locked PDF.",
      "Enter the PDF password.",
      "Press Remove Password.",
      "Download the unlocked PDF.",
    ],
    limits: [
      "You must know the correct password — Utilo cannot guess or brute-force passwords.",
      "PDFs without protection do not need to be processed here.",
      "One PDF is processed at a time.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      { question: "Can Utilo open a PDF without a password?", answer: "No. Utilo requires the correct password. This is not a password cracking tool." },
      { question: "Is my password sent to a server?", answer: "No. The password is processed only in the browser and never leaves your device." },
      { question: "What happens if the password is wrong?", answer: "The process fails and Utilo shows an error message. Try again with the correct password." },
    ],
  },
  "clean-text": {
    intro: [
      "Text copied from PDFs, websites, or spreadsheets often carries double spaces, blank lines, duplicate rows, and even invisible characters that wreck the layout. Utilo cleans it all as soon as you paste.",
      "Pick the rules you want, watch the output and statistics update live, then copy the result or download it as a .txt file.",
    ],
    when: [
      {
        title: "Tidy a list from a spreadsheet",
        text: "Duplicate rows and extra spaces from Excel or Google Sheets can be cleaned in one pass, then sorted A-Z.",
      },
      {
        title: "Clean meeting notes or transcripts",
        text: "Paste notes or a transcript, remove blank lines and extra spaces, and make them easy to read again.",
      },
      {
        title: "Strip invisible characters",
        text: "Zero-width spaces and bidi marks from web pages often break formatting. Turn on remove invisible characters to clear them.",
      },
    ],
    steps: [
      "Paste or type text into the input box.",
      "Tick the cleaning rules you want and choose a line sort order.",
      "Check the result and the counts of lines, duplicates, and removed characters.",
      "Copy the result or download it as .txt.",
    ],
    limits: [
      "Up to 100,000 characters per run so the page stays responsive.",
      "Sorting uses Indonesian collation rules that are numeric-aware and ignore letter case.",
      "Duplicates are matched exactly after trailing edge spaces are trimmed.",
      "All rules are enabled by default. Turn one off if those lines need to stay.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I change the line order?",
        answer:
          "Yes. Pick A-Z or Z-A in the settings panel. Choose None to keep the original order.",
      },
      {
        question: "Why did some lines disappear?",
        answer:
          "Remove blank lines and remove duplicates are on by default. Turn either off if you want to keep those lines.",
      },
      {
        question: "Is it always safe to remove invisible characters?",
        answer:
          "Only control and invisible format characters such as zero-width spaces and bidi marks are removed. Letters, numbers, punctuation, and emoji stay intact.",
      },
    ],
  },
  "compare-text": {
    intro: [
      "Comparing two versions of a document, note, or snippet by eye makes it easy to miss small edits. Utilo marks what was added and removed, and keeps matching parts visible for context.",
      "Use line mode for code and lists, or word mode for paragraphs. Every comparison runs in your browser without sending your text anywhere.",
    ],
    when: [
      {
        title: "Review document revisions",
        text: "Paste an old draft and a new draft to see which sentences or bullets appeared and disappeared.",
      },
      {
        title: "Diff code or configuration",
        text: "Line mode shows added and removed lines like a diff, which suits scripts and lists.",
      },
      {
        title: "Spot small edits in paragraphs",
        text: "Word mode highlights changed words or spaces without marking an entire paragraph.",
      },
    ],
    steps: [
      "Paste the original text in the left box and the new text in the right box.",
      "Choose line or word mode.",
      "Read the green and red differences together with the summary.",
      "Copy the summary if you need it.",
    ],
    limits: [
      "The combined text is limited to 200,000 characters and 12,000 tokens.",
      "Word mode splits text on whitespace, so spacing and line-break changes show up too.",
      "The comparison marks additions and removals; it does not detect moved blocks.",
      "Texts with very different lengths still compare, but the output can be long and dense.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "What is the difference between line and word mode?",
        answer:
          "Line mode compares whole lines and shows old and new line numbers. Word mode marks changed words inside paragraphs, underlining additions and striking through removals.",
      },
      {
        question: "Is my text sent to a server?",
        answer:
          "No. The comparison runs in your browser and your text is never stored or uploaded.",
      },
      {
        question: "Can I copy a summary of the differences?",
        answer:
          "Yes. The Copy summary button copies the number of additions, removals, and unchanged parts in lines or words.",
      },
    ],
  },
  "remove-photo-metadata": {
    intro: [
      "Photos from phones and cameras often store EXIF, GPS coordinates, camera model, capture time, and even comments inside the file. Shared as-is, your location and device details travel with them.",
      "Utilo inspects the embedded metadata, then redraws the photo onto a canvas and saves it again without metadata.",
    ],
    when: [
      {
        title: "Share photos in groups or on social media",
        text: "Strip GPS coordinates before sharing pictures of your home, children, or private events.",
      },
      {
        title: "Apply for jobs or send a portfolio",
        text: "Make sure location and device details do not ride along in photo attachments.",
      },
      {
        title: "Inspect metadata before uploading",
        text: "See which metadata is found, such as EXIF, GPS, XMP, comments, or color profiles, before removing it.",
      },
    ],
    steps: [
      "Select one JPG, PNG, or WebP photo.",
      "Review the list of metadata detected in the image.",
      "Press Remove metadata.",
      "Check the before and after report, then download the clean photo.",
    ],
    limits: [
      "One photo per run, up to 25 MB.",
      "The image is re-encoded so visual quality changes slightly; JPG uses 92% quality and WebP 95%.",
      "PNG is saved without its color profile (ICC) so the file is completely clean.",
      "Recognized metadata includes EXIF, GPS, XMP, comments, PNG text, timestamps, and ICC profiles. Anything outside that list is gone too because the image is rewritten.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is GPS location really removed?",
        answer:
          "Yes. The photo is rewritten from canvas pixels, so no metadata, including GPS, is carried over. The After report confirms no metadata remains.",
      },
      {
        question: "Why does the file size change?",
        answer:
          "Because the photo is re-encoded. The size can end up smaller or larger depending on the format and image content.",
      },
      {
        question: "Can I strip metadata from several photos at once?",
        answer:
          "Currently one photo is processed per run so the before and after report stays clear.",
      },
    ],
  },
  "scan-qr": {
    intro: [
      "QR codes in screenshots, packaging photos, or posters can be read without uploading the image to an outside service. Utilo scans images in your browser with jsQR.",
      "Pick a JPG, PNG, or WebP image, then copy the text, download it as .txt, or open it directly when it contains an http or https link.",
    ],
    when: [
      {
        title: "Read a QR from a screenshot",
        text: "Grab a screenshot of a QR code sent in chat and read it without installing another app.",
      },
      {
        title: "Copy a link from a poster or package",
        text: "Open the link encoded in a QR code without typing a long address by hand.",
      },
      {
        title: "Inspect QR content before opening",
        text: "Read the full text first so you know where a link leads before opening it.",
      },
    ],
    steps: [
      "Select one image containing a QR code.",
      "Press Decode QR code.",
      "Copy the decoded text, download it as .txt, or open a detected link.",
    ],
    limits: [
      "Reads QR codes only, not one-dimensional barcodes.",
      "Blurry, cropped, or covered images may fail and show a QR not found message.",
      "Large images are scaled down automatically and small images are enlarged several times so the QR code is readable.",
      "One image per run, up to 25 MB.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my image sent to a server?",
        answer:
          "No. Decoding runs entirely in your browser and neither the image nor the QR content is sent anywhere.",
      },
      {
        question: "Why is my QR code not detected?",
        answer:
          "Make sure the whole QR pattern is visible, not too skewed, and contrasts with the background. Try a brighter or closer photo of the code.",
      },
      {
        question: "Do links open automatically?",
        answer:
          "No. A link is only shown as a button. You decide whether to open it in a new tab.",
      },
    ],
  },
  "date-calculator": {
    intro: [
      "Find out how many days sit between two dates, what date comes 30 days or 3 months later, or calculate a full age including the birth weekday and next birthday.",
      "Every calculation uses the Gregorian calendar and UTC midnight so time zones never shift the result.",
    ],
    when: [
      {
        title: "Work out a deadline or contract date",
        text: "Find the due date by adding days, weeks, months, or years to a start date.",
      },
      {
        title: "Calculate age",
        text: "Enter a birth date and a reference date to see age in years, months, and days.",
      },
      {
        title: "Check the weekday",
        text: "See which weekday the result lands on and how many days remain until the next birthday.",
      },
    ],
    steps: [
      "Pick a mode: date difference, add / subtract, or age.",
      "Fill in the dates you need. Use a negative amount to count backwards.",
      "The result appears automatically together with the weekday name.",
    ],
    limits: [
      "Supported dates run from year 1 to year 9999.",
      "Adding months or years clamps to month end: January 31 plus one month becomes February 28 or 29.",
      "The reference date for age must be on or after the birth date.",
      "A February 29 birthday falls on February 28 in non-leap years.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are weekends excluded?",
        answer:
          "No. Every calendar day is counted, including Saturdays, Sundays, and public holidays.",
      },
      {
        question: "What happens when adding one month to January 31?",
        answer:
          "The result is February 28 in a regular year or February 29 in a leap year, following the number of days in the target month.",
      },
      {
        question: "Are the dates I enter stored?",
        answer:
          "No. Calculations run in your browser and dates are never sent to a server.",
      },
    ],
  },
  "discount-calculator": {
    intro: [
      "Calculate the final price after a single discount, stacked discounts, and tax. An extra discount applies to the already-discounted price instead of being added on top.",
      "Enter the price, discount percentages, and optional tax. The full step-by-step breakdown appears instantly.",
    ],
    when: [
      {
        title: "Check a sale price",
        text: "Verify the cart total against the advertised discount before paying.",
      },
      {
        title: "Work out stacked discounts",
        text: "A 20% voucher followed by a 10% member discount is calculated in sequence, the way stores apply them.",
      },
      {
        title: "Add tax",
        text: "Enter the tax percentage to see the final total after all discounts.",
      },
    ],
    steps: [
      "Enter the original price.",
      "Fill in the main discount, extra discount, and tax if any.",
      "Review the savings breakdown and final price.",
      "Copy the price summary if needed.",
    ],
    limits: [
      "Discount and tax percentages are capped at 0-100%; the price cannot be negative.",
      "Input accepts comma or dot decimals, including Indonesian-style thousands separators.",
      "Results are shown with up to two decimal places and no currency symbol.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Are stacked discounts added together?",
        answer:
          "No. The extra discount applies to the price after the main discount. A 20% discount then 10% gives an effective 28% discount, not 30%.",
      },
      {
        question: "In what order is tax applied?",
        answer:
          "Tax is calculated from the subtotal after all discounts, then added to the final price.",
      },
      {
        question: "Can I use commas for decimals?",
        answer:
          "Yes. Both comma and dot decimals work, including thousands formats like 250,000.50 or 250.000,50.",
      },
    ],
  },
  "bmi-calculator": {
    intro: [
      "BMI (body mass index) is a rough estimate for comparing weight with height. Utilo calculates it from weight in kilograms and height in centimetres.",
      "The result shows the BMI value, the WHO adult category, your healthy weight range, and how many kilograms lie between you and that range.",
    ],
    when: [
      {
        title: "Track weight changes",
        text: "Record how your weight moves over time and where it sits in the WHO categories.",
      },
      {
        title: "Check your BMI category",
        text: "Find out whether your BMI falls in the underweight, normal, overweight, or obese range.",
      },
      {
        title: "Find a healthy weight range",
        text: "See the lower and upper healthy weight bounds for your height.",
      },
    ],
    steps: [
      "Enter your weight in kilograms.",
      "Enter your height in centimetres.",
      "Review the BMI value, category, healthy range, and weight advice.",
      "Copy the summary if you need it.",
    ],
    limits: [
      "Weight accepts 1-1,000 kg and height accepts 30-300 cm.",
      "The categories are the WHO adult categories: below 18.5 underweight; 18.5-24.9 normal; 25-29.9 overweight; 30 or above obese.",
      "BMI does not distinguish muscle from fat, and adult categories do not apply to children, teens, pregnant people, or athletes.",
      "The result is a rough estimate, not a medical diagnosis.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How is BMI calculated?",
        answer:
          "Weight in kilograms divided by height in metres squared. For example, 70 kg at 1.75 m gives a BMI of about 22.9.",
      },
      {
        question: "Is BMI accurate for everyone?",
        answer:
          "No. BMI does not distinguish muscle from fat and does not apply to children, teens, pregnant people, or athletes. Talk to a health professional for a proper assessment.",
      },
      {
        question: "Is my weight and height data stored?",
        answer:
          "No. Calculations run in your browser and your data is never sent to a server.",
      },
    ],
  },
  ...OFFICE_TOOL_COPY_EN,
  ...CREATIVE_TOOL_COPY_EN,
};

export const HOME_FAQ_EN: FaqItem[] = [
  {
    question: "Are my files safe?",
    answer:
      "Yes. Files are processed only for what you ask Utilo to do, and are never stored or shared.",
  },
  {
    question: "Is Utilo free?",
    answer:
      "Yes. All tools are free with no account required. The file content stays clean; only the output file name is tagged with Utilo.",
  },
  {
    question: "Does compression reduce quality?",
    answer:
      "It depends on the mode. Sharp and Balanced modes convert pages to images for smaller sizes. Keep text mode keeps text selectable with lighter savings.",
  },
  {
    question: "Which formats are supported?",
    answer:
      "PDF, JPG, PNG, and WebP. Convert iPhone HEIC files to JPG first before uploading.",
  },
  {
    question: "Are there file size limits?",
    answer:
      "Up to 100 MB per PDF on desktop and 50 MB on mobile, plus 25 MB per image. For huge files, split them into smaller parts first.",
  },
];
