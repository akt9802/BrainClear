const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');
const User = require('../models/User');
const Task = require('../models/Task');
const Link = require('../models/Link');

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', asyncHandler(async (req, res) => {
  res.json({
    status: 'success',
    data: {
      user: req.user.profile
    }
  });
}));

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('avatar')
    .optional()
    .isURL().withMessage('Avatar must be a valid URL'),
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark']).withMessage('Theme must be light or dark'),
  body('preferences.notifications')
    .optional()
    .isBoolean().withMessage('Notifications must be a boolean value')
], validate, asyncHandler(async (req, res) => {
  const { name, avatar, preferences } = req.body;

  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (avatar) user.avatar = avatar;
  if (preferences) {
    if (preferences.theme) user.preferences.theme = preferences.theme;
    if (typeof preferences.notifications === 'boolean') {
      user.preferences.notifications = preferences.notifications;
    }
  }

  await user.save();

  res.json({
    status: 'success',
    message: 'Profile updated successfully',
    data: {
      user: user.profile
    }
  });
}));

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
router.put('/change-password', [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
], validate, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  // Check current password
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({
      status: 'error',
      message: 'Current password is incorrect'
    });
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    status: 'success',
    message: 'Password changed successfully'
  });
}));

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
router.get('/dashboard', asyncHandler(async (req, res) => {
  // Get task statistics
  const totalTasks = await Task.countDocuments({ user: req.user._id });
  const completedTasks = await Task.countDocuments({ user: req.user._id, completed: true });
  const pendingTasks = await Task.countDocuments({ user: req.user._id, completed: false });
  const overdueTasks = await Task.countDocuments({
    user: req.user._id,
    completed: false,
    dueDate: { $lt: new Date() }
  });

  // Get link statistics
  const totalLinks = await Link.countDocuments({ user: req.user._id, isArchived: false });
  const favoriteLinks = await Link.countDocuments({ user: req.user._id, isFavorite: true, isArchived: false });

  // Get recent tasks
  const recentTasks = await Task.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(5);

  // Get recent links
  const recentLinks = await Link.find({ user: req.user._id, isArchived: false })
    .sort({ createdAt: -1 })
    .limit(5);

  // Get today's tasks
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
  
  const todayTasks = await Task.find({
    user: req.user._id,
    dueDate: { $gte: startOfDay, $lte: endOfDay }
  }).sort({ priority: -1, dueDate: 1 });

  res.json({
    status: 'success',
    data: {
      stats: {
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          overdue: overdueTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        },
        links: {
          total: totalLinks,
          favorites: favoriteLinks
        }
      },
      recentTasks,
      recentLinks,
      todayTasks
    }
  });
}));

// @desc    Get user activity
// @route   GET /api/users/activity
// @access  Private
router.get('/activity', asyncHandler(async (req, res) => {
  const { limit = 20 } = req.query;

  // Get recent tasks and links combined
  const recentTasks = await Task.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .limit(parseInt(limit) / 2);

  const recentLinks = await Link.find({ user: req.user._id, isArchived: false })
    .sort({ updatedAt: -1 })
    .limit(parseInt(limit) / 2);

  // Combine and sort by updatedAt
  const activity = [...recentTasks, ...recentLinks]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, parseInt(limit));

  res.json({
    status: 'success',
    count: activity.length,
    data: activity
  });
}));

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
router.delete('/account', [
  body('password')
    .notEmpty().withMessage('Password is required to confirm account deletion')
], validate, asyncHandler(async (req, res) => {
  const { password } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  // Verify password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(400).json({
      status: 'error',
      message: 'Password is incorrect'
    });
  }

  // Delete all user's tasks and links
  await Task.deleteMany({ user: req.user._id });
  await Link.deleteMany({ user: req.user._id });

  // Delete user account
  await User.findByIdAndDelete(req.user._id);

  res.json({
    status: 'success',
    message: 'Account deleted successfully'
  });
}));

// @desc    Export user data
// @route   GET /api/users/export
// @access  Private
router.get('/export', asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id });
  const links = await Link.find({ user: req.user._id, isArchived: false });

  const exportData = {
    user: req.user.profile,
    exportDate: new Date().toISOString(),
    tasks: tasks.map(task => ({
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
      completed: task.completed,
      dueDate: task.dueDate,
      tags: task.tags,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    })),
    links: links.map(link => ({
      title: link.title,
      url: link.url,
      description: link.description,
      category: link.category,
      isFavorite: link.isFavorite,
      tags: link.tags,
      visitCount: link.visitCount,
      createdAt: link.createdAt,
      updatedAt: link.updatedAt
    }))
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="brainclear-export-${Date.now()}.json"`);
  
  res.json(exportData);
}));

module.exports = router;
