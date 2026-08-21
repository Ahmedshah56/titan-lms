import {Router} from 'express';
import {protect,roles} from '../middleware/auth.js';
import {listAttendance,markAttendance,attendanceSummary} from '../controllers/attendanceController.js';
const r=Router();r.use(protect);r.get('/',listAttendance);r.get('/summary',attendanceSummary);r.post('/mark',roles('teacher','admin'),markAttendance);export default r;
