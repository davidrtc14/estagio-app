import express from 'express';
import requestController from '../controllers/requestController.js';
import verifyTokenMiddleware from '../middlewares/verifyTokenMiddleware.js';
import requestMiddleware from '../middlewares/requestMiddleware.js';

const router = express.Router();

router.post('/request', verifyTokenMiddleware.verificarToken, requestMiddleware.verifyRequest, requestController.createNewRequest);
router.get('/request/:id', verifyTokenMiddleware.verificarToken, requestController.getRequest);
router.get('/requests', verifyTokenMiddleware.verificarToken, requestController.getAllRequests);
router.get('/requests/:setor_id', verifyTokenMiddleware.verificarToken, requestController.getDepartmentRequest);
router.get('/user-requests/:requerente_id', verifyTokenMiddleware.verificarToken, requestController.getUserRequests);
router.get('/requests/:id/docx', requestController.exportDocxFile);
router.get('/requests/:id/pdf', requestController.exportPdfFile);
router.get('/filtred-requests', verifyTokenMiddleware.verificarToken, requestController.filterRequests);
router.put('/finish-request/:id', verifyTokenMiddleware.verificarToken, requestController.finishRequest);

export default router;