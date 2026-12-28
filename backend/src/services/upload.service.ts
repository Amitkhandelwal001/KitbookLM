import fs from 'fs';
import { findUserById } from '../repositories/user.repository';
import { createDocument, getDocumentsByUser, getDocumentById, deleteDocument } from '../repositories/document.repository';
import { AppError } from '../utils/AppError';
import prisma from '../utils/prisma';
import cloudinary from '../config/cloudinary.config';
import { extractDocumentText, indexDocumentText } from './documentProcessor.service';
import { deleteCloudinaryFile, getSignedFileUrl } from '../utils/cloudinaryFile';

const MAX_STORAGE_LIMIT = 100 * 1024 * 1024; // 100MB

export const processFileUpload = async (userId: string, file: Express.Multer.File) => {
  try {
    return await storeFile(userId, file);
  } finally {
    // The local copy is only needed while uploading
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
  }
};

const storeFile = async (userId: string, file: Express.Multer.File) => {
  const user = await findUserById(userId);
  if (!user) throw new AppError('User not found', 404);

  const newTotalStorage = user.storageUsed + file.size;
  if (newTotalStorage > MAX_STORAGE_LIMIT) {
    throw new AppError('Upload limit of 100MB exceeded.', 400);
  }

  const fileType = file.mimetype.split('/')[0] === 'image' ? 'IMAGE' : 'DOCUMENT';

  const [text, fileUrl] = await Promise.all([
    extractDocumentText(file.path, file.originalname),
    cloudinary.uploader
      .upload(file.path, { resource_type: 'auto', folder: `kitbooklm/users/${user.id}` })
      .then((result) => result.secure_url)
      .catch((error) => {
        console.error('Cloudinary upload error:', error);
        throw new AppError('Could not store the file. Please try again.', 502);
      }),
  ]);

  // Transaction to update user storage and create document
  const document = await prisma.$transaction(async (tx) => {
    const doc = await tx.document.create({
      data: {
        title: file.originalname,
        type: fileType,
        url: fileUrl,
        size: file.size,
        userId: user.id,
      },
    });

    await tx.user.update({
      where: { id: user.id },
      data: { storageUsed: newTotalStorage },
    });

    return doc;
  });

  // Fire and forget: indexing can take a while for long documents
  if (text) indexDocumentText(document.id, user.id, text);

  return { document, textFound: text.length > 0 };
};

export const fetchUserDocuments = async (userId: string) => {
  return getDocumentsByUser(userId);
};

export const getDocumentUrl = async (documentId: string, userId: string) => {
  const doc = await getDocumentById(documentId, userId);
  if (!doc) throw new AppError('Document not found', 404);

  const isLocal = doc.url.startsWith('/') || doc.url.includes('/uploads/');
  return { url: isLocal ? doc.url : getSignedFileUrl(doc.url), isLocal };
};

export const removeDocument = async (documentId: string, userId: string) => {
  // Get document first to clean up local file if needed
  const doc = await getDocumentById(documentId, userId);
  if (!doc) throw new AppError('Document not found', 404);

  // Delete local file if it exists
  if (doc.url && (doc.url.startsWith('/') || doc.url.includes('/uploads/'))) {
    try {
      if (fs.existsSync(doc.url)) fs.unlinkSync(doc.url);
    } catch (e) {
      console.warn('Could not delete local file:', e);
    }
  } else {
    await deleteCloudinaryFile(doc.url).catch((e) => console.warn('Could not delete Cloudinary file:', e));
  }

  // Delete related Qdrant vectors
  try {
    const { qdrantClient, COLLECTION_NAME } = require('../config/qdrant.config');
    await qdrantClient.delete(COLLECTION_NAME, {
      filter: {
        must: [
          { key: 'documentId', match: { value: documentId } },
          { key: 'userId', match: { value: userId } },
        ],
      },
    });
  } catch (e) {
    console.warn('Could not delete Qdrant vectors:', e);
  }

  // Update storage used
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { storageUsed: { decrement: doc.size } },
    });
  } catch (e) {
    console.warn('Could not update storage:', e);
  }

  return deleteDocument(documentId, userId);
};
