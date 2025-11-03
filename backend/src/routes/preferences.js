const express = require('express');
const { body, param } = require('express-validator');
const preferencesController = require('../controllers/preferencesController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validation');
const { updateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get preferences
router.get('/', preferencesController.getPreferences);

// Create preferences
router.post(
  '/',
  [
    body('dataSharing').optional().isBoolean(),
    body('pushNotifications').optional().isBoolean(),
    body('emailNotifications').optional().isBoolean(),
    body('smsNotifications').optional().isBoolean(),
    body('reminderFrequency').optional().isIn(['hourly', 'daily', 'weekly']),
    body('preferredMetrics').optional().isArray(),
  ],
  validate,
  preferencesController.createPreferences
);

// Update preferences
router.patch(
  '/:id',
  updateLimiter,
  [
    param('id').isMongoId().withMessage('Invalid preference ID'),
    body('dataSharing').optional().isBoolean(),
    body('pushNotifications').optional().isBoolean(),
    body('emailNotifications').optional().isBoolean(),
    body('smsNotifications').optional().isBoolean(),
    body('reminderFrequency').optional().isIn(['hourly', 'daily', 'weekly']),
    body('preferredMetrics').optional().isArray(),
  ],
  validate,
  preferencesController.updatePreferences
);

// Update notification settings
router.patch(
  '/notifications',
  updateLimiter,
  [
    body('pushNotifications').optional().isBoolean(),
    body('emailNotifications').optional().isBoolean(),
    body('smsNotifications').optional().isBoolean(),
  ],
  validate,
  preferencesController.updateNotifications
);

// Delete preferences
router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid preference ID')],
  validate,
  preferencesController.deletePreferences
);

module.exports = router;