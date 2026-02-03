import express from 'express';
import registerController, { upload } from '../controllers/registerController.js';
import registerMiddleware from '../middlewares/registerMiddleware.js';
import tokenMiddleware from '../middlewares/verifyTokenMiddleware.js';

const router = express.Router();

router.get('/users', tokenMiddleware.verificarToken, registerController.getAllUsers);
router.post('/register',registerMiddleware.verifyRegister,registerController.registerUser);
router.post('/upload-pfp', registerController.updatePfp);
router.put('/register/:id', tokenMiddleware.verificarToken, registerController.updateUserInfo);

export default router;

