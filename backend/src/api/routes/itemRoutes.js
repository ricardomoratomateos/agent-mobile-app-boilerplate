'use strict';

const { Router } = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { getItems, createItem, updateItem, deleteItem } = require('../controllers/itemController');

const router = Router();

router.use(authMiddleware);

router.get('/', getItems);
router.post('/', createItem);
router.put('/:id', updateItem);
router.delete('/:id', deleteItem);

module.exports = router;
