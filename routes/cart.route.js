const express = require("express");
const {
  addToCart,
  clearCart,
  updateQuantity,
  removeItem,
  getCart,
  getCarts,
  updatePrice,
} = require("../services/cart.service");
const router = express.Router();
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post('/', addToCart)
router.get('/all', authenticate, authorize('admin'), getCarts)
router.get('/', getCart)
router.put('/price', updatePrice)
router.put('/quantity', updateQuantity)
router.put('/:productId', removeItem)
router.delete('/', clearCart)

module.exports = router;
