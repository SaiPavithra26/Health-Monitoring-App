const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get profile
router.get('/profile', userController.getProfile);

// Update profile
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2 }),
    body('age').optional().isInt({ min: 1, max: 120 }),
    body('phone').optional().trim(),
  ],
  validate,
  userController.updateProfile
);

// Change password
router.post(
  '/change-password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
  validate,
  userController.changePassword
);

module.exports = router;