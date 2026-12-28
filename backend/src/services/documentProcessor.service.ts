import path from 'path';
import { extractTextFromDocx, extractTextFromPdf, extractTextFromRaw } from './textExtraction.service';
import { splitTextIntoChunks } from '../utils/textSplitter';
import { generateEmbeddingsBatch } from './embedding.service';
import { upsertVectors } from './vectorDb.service';

const EXTRACTORS: Record<string, (filePath: string) => Promise<string>> = {
  '.pdf': extractTextFromPdf,
  '.docx': extractTextFromDocx,
  '.txt': extractTextFromRaw,
  '.md': extractTextFromRaw,
  '.csv': extractTextFromRaw,
};

// Returns '' when there is no readable text: images, scanned PDFs, damaged files
export const extractDocumentText = async (filePath: string, fileName: string): Promise<string> => {
  const extract = EXTRACTORS[path.extname(fileName).toLowerCase()];
  if (!extract) return '';

  try {
    return (await extract(filePath)).trim();
  } catch (error) {
    console.error(`Could not read text from ${path.extname(fileName)} file:`, error);
    return '';
  }
};

// Splits the text into chunks and stores their embeddings in Qdrant, for search, notes and chat
export const indexDocumentText = async (documentId: string, userId: string, text: string) => {
  try {
    const chunks = await splitTextIntoChunks(text, 1000, 200);

    // Process in batches of 100 to avoid hitting API limits
    const BATCH_SIZE = 100;
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batchChunks = chunks.slice(i, i + BATCH_SIZE);
      const embeddings = await generateEmbeddingsBatch(batchChunks);

      const payloads = batchChunks.map((chunkText, index) => ({
        documentId,
        userId,
        chunkIndex: i + index,
        text: chunkText,
      }));

      await upsertVectors(embeddings, payloads);
    }

    console.log(`Indexed document ${documentId} (${chunks.length} chunks)`);
  } catch (error) {
    console.error(`Error indexing document ${documentId}:`, error);
  }
};
