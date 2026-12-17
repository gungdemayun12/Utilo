// Lorem ipsum generator — classic latin word pool + paragraph structure.

const WORDS = [
  "lorem","ipsum","dolor","sit","amet","consectetur","adipiscing","elit",
  "sed","do","eiusmod","tempor","incididunt","ut","labore","et","dolore",
  "magna","aliqua","enim","ad","minim","veniam","quis","nostrud",
  "exercitation","ullamco","laboris","nisi","aliquip","ex","ea","commodo",
  "consequat","duis","aute","irure","in","reprehenderit","voluptate",
  "velit","esse","cillum","fugiat","nulla","pariatur","excepteur","sint",
  "occaecat","cupidatat","non","proident","sunt","culpa","qui","officia",
  "deserunt","mollit","anim","id","est","laborum","curabitur","pretium",
  "tincidunt","lacus","nunc","pulvinar","sapien","ligula","eget","massa",
  "aliquet","porttitor","lacinia","risus","quis","blandit","condimentum",
  "semper","feugiat","nibh","sed","pulvinar","proin","gravida","hendrerit",
  "lectus","a","fringilla","volutpat","diam","erat","viverra","accumsan",
  "orci","cursus","vitae","congue","mauris","rhoncus","aenean","vel","elite",
  "tristique","adipiscing","duis","ultricies","lacus","sed","turpis",
  "tincidunt","erat","pellentesque","diam","volutpat","commodo","sed",
  "egestas","egestas","fringilla","phasellus","faucibus","scelerisque",
  "eleifend","donec","pretium","vulputate","sapien","nec","sagittis","aliquam",
  "malesuada","bibendum","arcu","vitae","elementum","curabitur","vitae",
  "nunc","sed","velit","dignissim","sodales","ut","eu","sem","integer",
];

// Seeded PRNG (xorshift32) for reproducibility without randomness issues
function makeRng(seed: number) {
  let state = seed >>> 0 || 0x12345678;
  return function next(max: number): number {
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    return ((state >>> 0) % max);
  };
}

function pickWord(rng: (max: number) => number): string {
  return WORDS[rng(WORDS.length)] ?? "lorem";
}

function sentence(rng: (max: number) => number): string {
  const len = 8 + rng(12); // 8-19 words
  const words: string[] = [];
  for (let i = 0; i < len; i++) words.push(pickWord(rng));
  if (words.length === 0) return "";
  words[0] = (words[0] ?? "").charAt(0).toUpperCase() + (words[0] ?? "").slice(1);
  return words.join(" ") + ".";
}

function paragraph(rng: (max: number) => number, sentencesPerPara: number): string {
  const count = Math.max(1, sentencesPerPara);
  const sents: string[] = [];
  for (let i = 0; i < count; i++) sents.push(sentence(rng));
  return sents.join(" ");
}

export type LoremFormat = "paragraphs" | "sentences" | "words";

export type LoremOptions = {
  format: LoremFormat;
  count: number;
  sentencesPerPara: number;
  startWithLorem: boolean;
  seed?: number;
};

export const LOREM_MAX: Record<LoremFormat, number> = {
  paragraphs: 50,
  sentences: 200,
  words: 2000,
};

export function generateLorem(options: LoremOptions): string {
  const { format, count, sentencesPerPara, startWithLorem, seed } = options;
  const rng = makeRng(seed ?? 42);

  const safeCount = Math.max(1, Math.min(count, LOREM_MAX[format]));

  if (format === "words") {
    const words: string[] = [];
    for (let i = 0; i < safeCount; i++) words.push(pickWord(rng));
    if (startWithLorem && words.length >= 2) {
      words[0] = "Lorem";
      words[1] = "ipsum";
    } else if (startWithLorem && words.length === 1) {
      words[0] = "Lorem";
    }
    return words.join(" ") + ".";
  }

  if (format === "sentences") {
    const sents: string[] = [];
    for (let i = 0; i < safeCount; i++) sents.push(sentence(rng));
    if (startWithLorem && sents.length > 0) {
      sents[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
    }
    return sents.join(" ");
  }

  // paragraphs
  const paras: string[] = [];
  for (let i = 0; i < safeCount; i++) paras.push(paragraph(rng, sentencesPerPara));
  if (startWithLorem && paras.length > 0) {
    paras[0] =
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat." +
      (sentencesPerPara > 2 ? " " + paragraph(rng, sentencesPerPara - 2) : "");
  }
  return paras.join("\n\n");
}

export function countGeneratedWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}
