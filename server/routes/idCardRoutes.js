import {Router} from 'express';
import {protect,roles} from '../middleware/auth.js';
import {getMyCard,getStudentCard,generateIdCardPdf} from '../controllers/idCardController.js';
const r=Router();r.use(protect);r.get('/me',roles('student'),getMyCard);r.get('/generate/:studentId',roles('student','teacher','admin'),generateIdCardPdf);r.get('/:studentId',roles('teacher','admin'),getStudentCard);export default r;
