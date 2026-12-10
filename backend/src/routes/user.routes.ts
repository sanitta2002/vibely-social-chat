import { Router } from 'express';
import {
  getMyProfile,
  getProfileById,
  listUsers,
  updateMyProfile,
} from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.use(protect);

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.get('/', listUsers);
router.get('/:id', getProfileById);

export default router;
