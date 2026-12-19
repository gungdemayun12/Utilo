import type { ToolLocalizedFields } from "./tools.en";
import type { CreativeToolId } from "./creativeTools";

export const CREATIVE_TOOLS_EN: Record<CreativeToolId, ToolLocalizedFields> = {
  "twibbon-maker": {
    name: "Twibbon Maker",
    wordmark: "Twibbon",
    description:
      "Place a photo inside a twibbon frame, adjust it, and download PNG or JPG.",
    detail:
      "Upload your own PNG frame or pick a built-in style. Adjust zoom, rotation, canvas size, background color, and transparency.",
    h1: "Make a twibbon with your own frame or a built-in one.",
    seoTitle: "Twibbon Maker Online: Put a Photo in a Frame, PNG",
    seoDescription:
      "Create a twibbon from a photo and your own PNG frame. Adjust position, zoom, rotation, transparent background, and canvas size, then download PNG or JPG. Free in your browser with no upload.",
  },
  "photo-collage": {
    name: "Photo Collage & Photostrip",
    wordmark: "Collage",
    description:
      "Arrange multiple photos into a collage or photostrip with themes and text.",
    detail:
      "Add up to 16 photos, set the grid, theme, frames, and name or date text. Great for photostrips, greetings, and albums.",
    h1: "Build tidy photo collages and photostrips.",
    seoTitle: "Photo Collage & Photostrip Maker: Grid, Themes, Text",
    seoDescription:
      "Create a collage or photostrip from up to 16 photos. Pick a grid, floral or minimal theme, set gaps, borders, name and date text, then download PNG or JPG.",
  },
  "image-to-gif": {
    name: "Image to GIF",
    wordmark: "GIF",
    description:
      "Turn several images into an animated GIF with per-frame timing.",
    detail:
      "Set frame order, each frame's duration, size, colors, background, and looping. Preview live, then download the GIF.",
    h1: "Turn a set of images into an animated GIF.",
    seoTitle: "Image to GIF Maker Online: Frames, Delay, Loop",
    seoDescription:
      "Create a GIF from up to 50 images. Set order, per-frame delay, size, color count, background, and looping. Live preview and GIF download with no upload.",
  },
  "greeting-card": {
    name: "Greeting Card & Quote",
    wordmark: "Card",
    description:
      "Design greeting cards, invitations, or quotes with full theme and text controls.",
    detail:
      "Pick a theme, pattern, ratio, background photo, border, and typography. Set the label, title, body, and footer, then download PNG or JPG.",
    h1: "Create greeting cards and quotes ready to share.",
    seoTitle: "Greeting Card & Quote Maker Online: Themes, Photo, Fonts",
    seoDescription:
      "Make greeting cards, invitations, or quotes with 10 themes, pattern backgrounds, dimmed photos, font choices, and borders. Download PNG or JPG, processed in your browser.",
  },
  "image-watermark": {
    name: "Image Watermark",
    wordmark: "Watermark",
    description: "Add a text or logo watermark to one image or a whole batch.",
    detail:
      "Set font, color, opacity, rotation, shadow, position, or repeating tiles. Process up to 50 images and download a ZIP.",
    h1: "Watermark images without installing an app.",
    seoTitle: "Image Watermark Online: Text, Logo, Batch & ZIP",
    seoDescription:
      "Add a text or logo watermark to images. Set position, size, opacity, rotation, outline, shadow, and tiled patterns. Process a batch of up to 50 images with ZIP download.",
  },
};
