const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getMyOrders,
    getOrderById,
    updateOrderToDelivered
} = require('../controllers/orderController');

router.route('/')
    .post(addOrderItems)
    .get(getMyOrders);

router.route('/:id')
    .get(getOrderById);

router.route('/:id/deliver')
    .put(updateOrderToDelivered);

module.exports = router;