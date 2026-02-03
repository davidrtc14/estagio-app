import express from 'express';
import reportController from '../controllers/reportController.js';
import reportMiddleware from '../middlewares/reportMiddleware.js';
import verifyTokenMiddleware from '../middlewares/verifyTokenMiddleware.js';

const router = express.Router();

router.post('/report', verifyTokenMiddleware.verificarToken,reportMiddleware.verifyReport, reportController.CreateNewReport);
router.get('/reports', verifyTokenMiddleware.verificarToken, reportController.getAllReports);
router.get('/reports/:setor_id', verifyTokenMiddleware.verificarToken, reportController.searchForDepartment);
router.get('/user-reports/:usuario_id', verifyTokenMiddleware.verificarToken, reportController.searchForUser);
router.get('/report/:id', verifyTokenMiddleware.verificarToken, reportController.searchReport);
router.get('/filtred-reports', verifyTokenMiddleware.verificarToken, reportController.filterReports);
router.put('/finish-report/:id', verifyTokenMiddleware.verificarToken, reportController.finishReport);

export default router;