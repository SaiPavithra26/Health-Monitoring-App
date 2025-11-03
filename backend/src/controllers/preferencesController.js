const Preferences = require('../models/Preferences');
const AuditLog = require('../models/AuditLog');
const cacheService = require('../services/cacheService');
const logger = require('../services/logger');

// Create audit log
const createAuditLog = async (userId, action, resource, changes = {}) => {
  try {
    await AuditLog.create({
      userId,
      action,
      resource,
      resourceId: changes.resourceId,
      changes,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.error('Audit log creation failed:', error);
  }
};

// Get preferences
exports.getPreferences = async (req, res) => {
  try {
    const cacheKey = `preferences:${req.userId}`;
    
    // Check cache first
    let preferences = cacheService.get(cacheKey);

    if (!preferences) {
      preferences = await Preferences.findOne({ userId: req.userId });

      if (!preferences) {
        return res.status(404).json({
          success: false,
          message: 'Preferences not found',
        });
      }

      // Cache for 10 minutes
      cacheService.set(cacheKey, preferences, 600);
    }

    res.json({
      success: true,
      data: preferences,
    });
  } catch (error) {
    logger.error('Get preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get preferences',
      error: error.message,
    });
  }
};

// Create preferences
exports.createPreferences = async (req, res) => {
  try {
    // Check if preferences already exist
    const existing = await Preferences.findOne({ userId: req.userId });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Preferences already exist',
      });
    }

    const preferences = await Preferences.create({
      userId: req.userId,
      ...req.body,
    });

    // Create audit log
    await createAuditLog(req.userId, 'CREATE', 'preferences', {
      resourceId: preferences._id.toString(),
      changes: req.body,
    });

    // Cache the new preferences
    const cacheKey = `preferences:${req.userId}`;
    cacheService.set(cacheKey, preferences, 600);

    logger.info(`Preferences created for user: ${req.userId}`);

    res.status(201).json({
      success: true,
      message: 'Preferences created successfully',
      data: preferences,
    });
  } catch (error) {
    logger.error('Create preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create preferences',
      error: error.message,
    });
  }
};

// Update preferences
exports.updatePreferences = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Find preferences
    const preferences = await Preferences.findOne({ 
      _id: id, 
      userId: req.userId 
    });

    if (!preferences) {
      return res.status(404).json({
        success: false,
        message: 'Preferences not found',
      });
    }

    // Store old values for audit log
    const oldValues = {};
    Object.keys(updates).forEach(key => {
      oldValues[key] = preferences[key];
    });

    // Update preferences
    Object.keys(updates).forEach(key => {
      preferences[key] = updates[key];
    });

    await preferences.save();

    // Create audit log
    await createAuditLog(req.userId, 'UPDATE', 'preferences', {
      resourceId: preferences._id.toString(),
      changes: {
        before: oldValues,
        after: updates,
      },
    });

    // Invalidate cache
    const cacheKey = `preferences:${req.userId}`;
    cacheService.del(cacheKey);

    logger.info(`Preferences updated for user: ${req.userId}`);

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: preferences,
    });
  } catch (error) {
    logger.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update preferences',
      error: error.message,
    });
  }
};

// Update notification settings
exports.updateNotifications = async (req, res) => {
  try {
    const { pushNotifications, emailNotifications, smsNotifications } = req.body;

    const preferences = await Preferences.findOne({ userId: req.userId });

    if (!preferences) {
      return res.status(404).json({
        success: false,
        message: 'Preferences not found',
      });
    }

    // Store old values
    const oldValues = {
      pushNotifications: preferences.pushNotifications,
      emailNotifications: preferences.emailNotifications,
      smsNotifications: preferences.smsNotifications,
    };

    // Update notification settings
    if (pushNotifications !== undefined) {
      preferences.pushNotifications = pushNotifications;
    }
    if (emailNotifications !== undefined) {
      preferences.emailNotifications = emailNotifications;
    }
    if (smsNotifications !== undefined) {
      preferences.smsNotifications = smsNotifications;
    }

    await preferences.save();

    // Create audit log
    await createAuditLog(req.userId, 'UPDATE', 'notifications', {
      resourceId: preferences._id.toString(),
      changes: {
        before: oldValues,
        after: { pushNotifications, emailNotifications, smsNotifications },
      },
    });

    // Invalidate cache
    const cacheKey = `preferences:${req.userId}`;
    cacheService.del(cacheKey);

    logger.info(`Notifications updated for user: ${req.userId}`);

    res.json({
      success: true,
      message: 'Notification settings updated successfully',
      data: preferences,
    });
  } catch (error) {
    logger.error('Update notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notifications',
      error: error.message,
    });
  }
};

// Delete preferences
exports.deletePreferences = async (req, res) => {
  try {
    const { id } = req.params;

    const preferences = await Preferences.findOneAndDelete({ 
      _id: id, 
      userId: req.userId 
    });

    if (!preferences) {
      return res.status(404).json({
        success: false,
        message: 'Preferences not found',
      });
    }

    // Create audit log
    await createAuditLog(req.userId, 'DELETE', 'preferences', {
      resourceId: preferences._id.toString(),
    });

    // Invalidate cache
    const cacheKey = `preferences:${req.userId}`;
    cacheService.del(cacheKey);

    logger.info(`Preferences deleted for user: ${req.userId}`);

    res.json({
      success: true,
      message: 'Preferences deleted successfully',
    });
  } catch (error) {
    logger.error('Delete preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete preferences',
      error: error.message,
    });
  }
};