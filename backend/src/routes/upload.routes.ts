import { Router } from 'express';
import { uploadFileHandler, getDocumentsHandler, deleteDocumentHandler, viewDocumentHandler } from '../controllers/upload.controller';
import { protect } from '../middleware/auth.middleware';
import { uploadMiddleware } from '../middleware/upload.middleware';

const router = Router();

router.use(protect);

router.get('/view/:id', viewDocumentHandler);
router.post('/', uploadMiddleware.single('file'), uploadFileHandler);
router.get('/', getDocumentsHandler);
router.delete('/:id', deleteDocumentHandler);

export default router;
