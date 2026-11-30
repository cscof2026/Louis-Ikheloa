import { Router } from 'express';
import { getDocuments, getDocumentById, uploadDocument, reviewDocument } from '../controllers/document.controller.js';

const router = Router();

router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.post('/', uploadDocument);
router.put('/:id/review', reviewDocument);

export default router;
