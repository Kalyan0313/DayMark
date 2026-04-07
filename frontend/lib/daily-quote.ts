import quotesData from "@/data/quotes.json";

export type Quote = {
  text: string;
  author?: string;
};

const quotes = quotesData as Quote[];

function hash32(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Same quote for a given user for the whole calendar day (local date string). */
export function getDailyQuote(userId: string, date: string): Quote {
  if (quotes.length === 0) {
    return { text: "Keep going.", author: "" };
  }
  const index = hash32(`${userId}|${date}`) % quotes.length;
  return quotes[index];
}
