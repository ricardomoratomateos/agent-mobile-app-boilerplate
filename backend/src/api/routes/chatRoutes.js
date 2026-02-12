'use strict';

const { Router } = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { chat } = require('../controllers/chatController');

const router = Router();

router.post('/', authMiddleware, upload.single('image'), chat);

module.exports = router;
