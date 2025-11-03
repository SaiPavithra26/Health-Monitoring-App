const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const cacheService = require('../services/cacheService');
const logger = require('../services/logger');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const cacheKey = `user:${req.userId}`;
    
    let user = cacheService.get(cacheKey);

    if (!user) {
      user = await User.findById(req.userId);
      cacheService.set(cacheKey, user, 600);
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message,
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, age, phone } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Store old values
    const oldValues = {
      name: user.name,
      age: user.age,
      phone: user.phone,
    };

    // Update fields
    if (name) user.name = name;
    if (age) user.age = age;
    if (phone) user.phone = phone;

    await user.save();

    // Create audit log
    await AuditLog.create({
      userId: req.userId,
      action: 'UPDATE',
      resource: 'user',
      resourceId: user._id.toString(),
      changes: {
        before: oldValues,
        after: { name, age, phone },
      },
    });

    // Invalidate cache
    cacheService.del(`user:${req.userId}`);

    logger.info(`Profile updated for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Create audit log
    await AuditLog.create({
      userId: req.userId,
      action: 'UPDATE',
      resource: 'password',
      resourceId: user._id.toString(),
    });

    logger.info(`Password changed for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message,
    });
  }
};