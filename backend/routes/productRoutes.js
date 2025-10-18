const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProductReview
} = require('../controllers/productController');

router.route('/')
    .get(getProducts);

router.route('/:id')
    .get(getProductById);

router.route('/:id/reviews')
    .post(createProductReview);

module.exports = router;