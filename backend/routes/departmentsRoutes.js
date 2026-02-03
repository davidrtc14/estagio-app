import express from 'express';
import departmentsController from "../controllers/departmentsController.js";

const router = express.Router();

router.get('/departments', departmentsController.getAllDepartments);
router.get('/departments/:id', departmentsController.getDepartmentInfo);

export default router;