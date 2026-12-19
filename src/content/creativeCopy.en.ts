import type { ToolCopy } from "./toolCopy";
import type { CreativeToolId } from "./creativeTools";

const PRIVACY_NOTE_EN =
  "Utilo does not store your files after processing finishes. Results are only available while this tab stays open, and your original file is never modified.";

export const CREATIVE_TOOL_COPY_EN: Record<CreativeToolId, ToolCopy> = {
  "twibbon-maker": {
    intro: [
      "Twibbons are used for campaigns, graduations, seminars, and community events so everyone's profile photo looks uniform. Utilo layers a transparent frame over your photo without a design app, and includes built-in frames if you do not have your own PNG yet.",
      "Upload a photo, add a PNG frame if you have one, then adjust position, zoom, rotation, and canvas size until it fits. Everything runs in your browser and the result downloads as a transparent PNG or a JPG.",
    ],
    when: [
      {
        title: "Event profile photos",
        text: "Make graduation, seminar, or campaign twibbons with your community PNG frame and download a ready-to-use PNG.",
      },
      {
        title: "No frame file yet",
        text: "Pick one of the built-in frames, change its color to match the event identity, then position the photo inside it.",
      },
      {
        title: "Transparent background needed",
        text: "Use a photo with a plain background, turn on the transparent background, and save as PNG so the frame stays clean wherever it is placed.",
      },
    ],
    steps: [
      "Select a photo, then add a custom PNG frame if you have one.",
      "Pick a built-in frame or adjust the uploaded custom frame.",
      "Set the canvas size, background, zoom, position, and rotation of the photo.",
      "Adjust the frame's opacity and color, then choose PNG or JPG output.",
      "Click Make twibbon and download the result.",
    ],
    limits: [
      "One photo and one frame are processed each time you make a twibbon.",
      "Images can be up to 25 MB per file, and the canvas is 256–4096 px per side.",
      "A custom frame works best as a transparent PNG so the photo stays visible.",
      "A transparent background is only saved with PNG; JPG always uses the solid background color.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Is my PNG frame uploaded?",
        answer:
          "No. The photo and frame are only read on your device and drawn onto a browser canvas. No file is sent to a server.",
      },
      {
        question: "Can I make a twibbon without a PNG frame?",
        answer:
          "Yes. Nine built-in frames are available, including classic, floral, polaroid, ribbon, gold, and campus, and their color can be changed freely.",
      },
      {
        question: "Which format is best for a profile photo?",
        answer:
          "Choose PNG if you are using a transparent background. Choose JPG for a smaller file with a full colored background.",
      },
      {
        question: "Does a custom frame always replace the built-in frame?",
        answer:
          "Yes. Once a custom frame file is attached, that frame is drawn over the photo. Remove the file to go back to built-in frames.",
      },
    ],
  },
  "photo-collage": {
    intro: [
      "Collages and photostrips are a fast way to sum up many moments in one image. Utilo arranges your photos into a tidy grid with color themes and pattern backgrounds you can change, including floral, minimal, and film styles.",
      "Choose a grid layout or set your own columns and rows up to 16 cells, then add a title, name, caption, and date. Everything is processed in your browser and downloads as PNG or JPG.",
    ],
    when: [
      {
        title: "Event and school photostrips",
        text: "Arrange three or four photos in a vertical strip, add a name and date, then print or share it as an image.",
      },
      {
        title: "Greetings and memory albums",
        text: "Use a floral or dark elegant theme for greeting cards, birthdays, and trip recaps with friends.",
      },
      {
        title: "Social media content",
        text: "Pick a square, portrait, or story canvas so the collage fits right into posts and stories.",
      },
    ],
    steps: [
      "Select several photos, then reorder them with the up and down buttons.",
      "Choose a grid layout or enter custom columns and rows.",
      "Pick a theme and pattern, and override colors if you want.",
      "Adjust gaps, photo corners, borders, shadows, and the title, caption, and date text.",
      "Select a photo to adjust its zoom and position, then download PNG or JPG.",
    ],
    limits: [
      "Up to 16 photos and 16 grid cells (1–8 columns and rows).",
      "Images can be up to 25 MB per file and 200 MB total per run.",
      "Custom canvas sizes range from 256–4096 px per side.",
      "If there are more photos than cells, only the first photos in order are used.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can I adjust each photo separately?",
        answer:
          "Yes. Select a photo in the photo list in the settings panel, then move its zoom, horizontal position, and vertical position just for that photo.",
      },
      {
        question: "Can I change the pattern background outside the theme?",
        answer:
          "Yes. The pattern selector includes follow theme or specific patterns such as solid, dots, stripes, floral, leaves, confetti, stars, and waves.",
      },
      {
        question: "What is the maximum grid cell count?",
        answer:
          "Total cells are capped at 16 so photos stay readable. You can choose presets up to 4 × 2 or set custom combinations like 1 × 4 and 2 × 4.",
      },
      {
        question: "Does the collage output always have a full background?",
        answer:
          "Yes. The background is always filled with the theme colors and pattern, so both JPG and PNG results look tidy without transparent areas.",
      },
    ],
  },
  "image-to-gif": {
    intro: [
      "GIFs are handy for small animations, stickers, step guides, or sequences of image jokes. Utilo turns a stack of images into an animated GIF right in your browser without uploading anything to a server.",
      "Set frame order and per-frame durations if they need to differ, choose the output size, color count, background, and how many times the animation loops. The preview plays live on the page before you download the .gif file.",
    ],
    when: [
      {
        title: "Sequential animation",
        text: "Combine several images or screenshots into an animation with easy-to-tune timing.",
      },
      {
        title: "Stickers and reactions",
        text: "Make a small square GIF for chat stickers with a plain background and fewer colors to save size.",
      },
      {
        title: "Short tutorials",
        text: "Show steps as ordered frames, add a longer pause on important steps, then share the GIF.",
      },
    ],
    steps: [
      "Select several images; reorder frames with the up and down buttons.",
      "Pick a uniform delay or turn on a custom duration per frame.",
      "Set the size, fit mode, background color, color count, and looping.",
      "Play the preview to check the order and pacing of the animation.",
      "Click Make GIF and download the .gif file.",
    ],
    limits: [
      "One to 50 frames per GIF, each up to 25 MB.",
      "Each frame's delay is 20–10,000 ms and rounded to 10 ms steps as required by the GIF format.",
      "Output sides range from 32–1600 px; color counts are 64, 128, or 256.",
      "GIFs use a limited color palette, so smooth gradients can show banding.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Can every frame have a different duration?",
        answer:
          "Yes. Turn off the uniform delay option, then enter a duration in milliseconds for each frame in the frame list.",
      },
      {
        question: "What do original, square, and custom size options mean?",
        answer:
          "Original follows the first image's shape with a longest side up to 1600 px. Number presets create a square canvas, while custom lets you set width and height freely.",
      },
      {
        question: "How does looping work?",
        answer:
          "Choose loop forever for an endless animation, play once for no repeat, or 2, 3, and 5 times as needed.",
      },
      {
        question: "Why is a GIF larger than the original images?",
        answer:
          "A GIF stores many frames. Reduce the frame count, shrink the size, or use 64–128 colors to lower the file size.",
      },
    ],
  },
  "greeting-card": {
    intro: [
      "Greeting cards, invitations, and quotes feel more personal when colors, patterns, and typography match. Utilo offers ten ready-made themes with pattern backgrounds, from elegant cream and floral to starry night and festive confetti.",
      "Write a label, title, body, and footer, pick fonts and text sizes, then add a background photo with a dim effect if you like. The card can be downloaded as PNG or JPG in square, portrait, story, or landscape ratio.",
    ],
    when: [
      {
        title: "Birthday and wedding greetings",
        text: "Pick a floral or classic theme, write your message, and place a photo of the couple in the background with a soft dim effect.",
      },
      {
        title: "Inspirational quotes",
        text: "Make branded quote cards with script or serif typography, a large quote mark, and an ornate border.",
      },
      {
        title: "Digital invitations",
        text: "Lay out the event label, title, time details, and footer in portrait or story format ready to send to guests.",
      },
    ],
    steps: [
      "Choose a theme, pattern background, and canvas ratio.",
      "Add a background photo if needed, then adjust the dim level.",
      "Write the label, title, body, and footer, then pick fonts and sizes.",
      "Set alignment, uppercase, quote mark, padding, border, and colors.",
      "Choose PNG or JPG, click Make card, and download the result.",
    ],
    limits: [
      "The card still works without a background photo.",
      "Background photos can be up to 25 MB per file; custom canvases are 256–4096 px per side.",
      "Very long text can be clipped or push the body block down; keep sentences concise when needed.",
      "Only PNG and JPG formats are available for cards.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "How many themes are available?",
        answer:
          "There are ten themes: Elegant, Floral Rose, Sage, Midnight, Sunset, Ocean, Lavender, Terracotta, Mono, and Festive. Each has its own pattern background and color palette.",
      },
      {
        question: "Can I use a photo as the background?",
        answer:
          "Yes. Upload one photo, then move the dim slider to blend the photo with the theme background color so text stays easy to read.",
      },
      {
        question: "Can theme colors be overridden?",
        answer:
          "Yes. Set background, accent, and text colors separately. Press the reset to theme button to return to the default colors.",
      },
      {
        question: "Do script fonts need an internet connection?",
        answer:
          "No. All available fonts are bundled with this page so cards can still be made offline.",
      },
    ],
  },
  "image-watermark": {
    intro: [
      "Watermarks protect photos from unauthorized use and clarify the owner of the work. Utilo can stamp text or a logo with full controls: font, color, opacity, rotation, outline, shadow, and a repeating pattern across the whole image.",
      "For many files at once, select up to 50 images. The same settings apply to every image with its own orientation and proportions; results can be downloaded one by one or as a single ZIP file.",
    ],
    when: [
      {
        title: "Product and portfolio photos",
        text: "Add a studio name or logo to the bottom corner, then process a whole catalog at once.",
      },
      {
        title: "Client drafts",
        text: "Use large, semi-transparent, rotated text to mark preview images.",
      },
      {
        title: "Full-coverage protection",
        text: "Turn on the repeating pattern with tight spacing so the watermark spreads across the whole image.",
      },
    ],
    steps: [
      "Select one or more images, then choose text or logo mode.",
      "Type the text or upload a PNG logo, then set font, size, color, and opacity.",
      "Set rotation, outline, shadow, and the position or repeating pattern.",
      "Pick the output format and quality, then check the preview.",
      "Click process, then download a single file or all results as a ZIP.",
    ],
    limits: [
      "Up to 50 images per run, each up to 25 MB, with 200 MB total.",
      "Original image dimensions are preserved; no resizing happens.",
      "Logo mode works best with a transparent PNG logo, though JPG can also be used.",
      "WebP output depends on browser canvas support.",
    ],
    privacy: PRIVACY_NOTE_EN,
    faq: [
      {
        question: "Do dimensions or image quality change?",
        answer:
          "Image dimensions stay the same. Quality only affects output saved as JPG or WebP; PNG and the original format are saved according to your choice.",
      },
      {
        question: "How do I make the watermark spread across the image?",
        answer:
          "Turn on the repeating pattern option, then set the spacing between watermarks. The pattern automatically repeats the text or logo across the whole image.",
      },
      {
        question: "Can all batch images be downloaded at once?",
        answer:
          "Yes. When more than one image is processed, Utilo provides a Download all (ZIP) button containing every result.",
      },
      {
        question: "Can I place the watermark freely instead of nine fixed spots?",
        answer:
          "Yes. Choose the Custom position, then set horizontal and vertical positions as percentages of the image width and height.",
      },
    ],
  },
};
