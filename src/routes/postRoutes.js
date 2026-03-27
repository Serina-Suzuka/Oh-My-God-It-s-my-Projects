const { Router } = require('express');
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/auth');
const { validatePost } = require('../middleware/validate');

const router = Router();

router.post('/', authMiddleware, validatePost, postController.create);
router.get('/', postController.getList);
router.get('/:id', postController.getDetail);
router.put('/:id', authMiddleware, postController.update);
router.delete('/:id', authMiddleware, postController.remove);

module.exports = router;
