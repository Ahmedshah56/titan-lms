import {Router} from 'express';
import {protect,roles} from '../middleware/auth.js';
import {listFees,createFee,updateFee,bulkCreateFees,listPayments,sendDueReminders} from '../controllers/feeController.js';
import {generateFeeReceipt} from '../controllers/feeReceiptController.js';
const r=Router();r.use(protect);r.get('/',listFees);r.post('/',roles('admin'),createFee);r.post('/bulk',roles('admin'),bulkCreateFees);r.post('/reminders',roles('admin'),sendDueReminders);r.get('/:id/payments',roles('admin','student'),listPayments);r.get('/receipt/:receiptId',roles('admin','student'),generateFeeReceipt);r.patch('/:id',roles('admin'),updateFee);export default r;
