const fs = require('fs');
const path = require('path');

const inputPath = path.join(process.cwd(), 'contents/quotes_processed.jsonl');
const outputPath = path.join(process.cwd(), 'data/quotes.ts');

try {
    const content = fs.readFileSync(inputPath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const quotes = lines.map((line, index) => {
        try {
            return JSON.parse(line);
        } catch (e) {
            console.error(`Error parsing line ${index + 1}:`, e);
            return null;
        }
    }).filter(q => q !== null);

    const tsContent = `export interface Quote {
  id: number;
  author: string;
  content: string;
  source_url: string;
  mood: string;
  tags: string[];
}

export const quotesData: Quote[] = ${JSON.stringify(quotes, null, 2)};
`;

    fs.writeFileSync(outputPath, tsContent);
    console.log(`Successfully converted ${quotes.length} quotes from ${inputPath} to ${outputPath}`);
} catch (error) {
    console.error("Error converting quotes:", error);
    process.exit(1);
}
