import fs from 'fs/promises';
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

export const extractTextFromPdf = async (filePath: string): Promise<string> => {
  // pdf-parse fails on small files when given Node's Buffer directly, so hand it a plain copy
  const pdfData = await pdfParse(new Uint8Array(await fs.readFile(filePath)));
  return pdfData.text;
};

export const extractTextFromDocx = async (filePath: string): Promise<string> => {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
};

export const extractTextFromRaw = async (filePath: string): Promise<string> => fs.readFile(filePath, 'utf8');
