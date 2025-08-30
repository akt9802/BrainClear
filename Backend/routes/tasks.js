const express = require('express');
const { body, query } = require('express-validator');
const { protect, checkOwnership } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');
const Task = require('../models/Task');

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @desc    Get all tasks for user
// @route   GET /api/tasks
// @access  Private
router.get('/', [
  query('completed').optional().isBoolean().withMessage('Completed must be a boolean'),
  query('category').optional().isString().withMessage('Category must be a string'),
  query('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('sort').optional().isIn(['createdAt', 'dueDate', 'priority', 'title']).withMessage('Invalid sort field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc')
], validate, asyncHandler(async (req, res) => {
  const { completed, category, priority, search, sort = 'createdAt', order = 'desc' } = req.query;
  
  // Build query
  const query = { user: req.user._id };
  
  if (completed !== undefined) {
    query.completed = completed === 'true';
  }
  
  if (category) {
    query.category = category;
  }
  
  if (priority) {
    query.priority = priority;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Build sort object
  const sortObj = {};
  sortObj[sort] = order === 'asc' ? 1 : -1;
  
  const tasks = await Task.find(query).sort(sortObj);
  
  res.json({
    status: 'success',
    count: tasks.length,
    data: tasks
  });
}));

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
router.get('/:id', checkOwnership(Task), asyncHandler(async (req, res) => {
  res.json({
    status: 'success',
    data: req.resource
  });
}));

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
router.post('/', [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ max: 200 }).withMessage('Title cannot be more than 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot be more than 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot be more than 50 characters'),
  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid date'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string')
    .isLength({ max: 20 }).withMessage('Each tag cannot be more than 20 characters')
], validate, asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.body,
    user: req.user._id
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Task created successfully',
    data: task
  });
}));

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
router.put('/:id', checkOwnership(Task), [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot be more than 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot be more than 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot be more than 50 characters'),
  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid date'),
  body('completed')
    .optional()
    .isBoolean().withMessage('Completed must be a boolean'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string')
    .isLength({ max: 20 }).withMessage('Each tag cannot be more than 20 characters')
], validate, asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  res.json({
    status: 'success',
    message: 'Task updated successfully',
    data: task
  });
}));

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
router.delete('/:id', checkOwnership(Task), asyncHandler(async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  
  res.json({
    status: 'success',
    message: 'Task deleted successfully'
  });
}));

// @desc    Toggle task completion
// @route   PATCH /api/tasks/:id/toggle
// @access  Private
router.patch('/:id/toggle', checkOwnership(Task), asyncHandler(async (req, res) => {
  const task = req.resource;
  
  if (task.completed) {
    await task.markIncomplete();
  } else {
    await task.markComplete();
  }
  
  res.json({
    status: 'success',
    message: `Task marked as ${task.completed ? 'incomplete' : 'complete'}`,
    data: task
  });
}));

// @desc    Add note to task
// @route   POST /api/tasks/:id/notes
// @access  Private
router.post('/:id/notes', checkOwnership(Task), [
  body('content')
    .trim()
    .notEmpty().withMessage('Note content is required')
    .isLength({ max: 500 }).withMessage('Note cannot be more than 500 characters')
], validate, asyncHandler(async (req, res) => {
  const task = req.resource;
  await task.addNote(req.body.content);
  
  res.json({
    status: 'success',
    message: 'Note added successfully',
    data: task
  });
}));

// @desc    Get overdue tasks
// @route   GET /api/tasks/overdue
// @access  Private
router.get('/overdue', asyncHandler(async (req, res) => {
  const tasks = await Task.getOverdueTasks(req.user._id);
  
  res.json({
    status: 'success',
    count: tasks.length,
    data: tasks
  });
}));

// @desc    Get today's tasks
// @route   GET /api/tasks/today
// @access  Private
router.get('/today', asyncHandler(async (req, res) => {
  const tasks = await Task.getTodayTasks(req.user._id);
  
  res.json({
    status: 'success',
    count: tasks.length,
    data: tasks
  });
}));

// @desc    Get tasks by category
// @route   GET /api/tasks/category/:category
// @access  Private
router.get('/category/:category', asyncHandler(async (req, res) => {
  const tasks = await Task.getTasksByCategory(req.user._id, req.params.category);
  
  res.json({
    status: 'success',
    count: tasks.length,
    data: tasks
  });
}));

// @desc    Get task statistics
// @route   GET /api/tasks/stats
// @access  Private
router.get('/stats', asyncHandler(async (req, res) => {
  const totalTasks = await Task.countDocuments({ user: req.user._id });
  const completedTasks = await Task.countDocuments({ user: req.user._id, completed: true });
  const pendingTasks = await Task.countDocuments({ user: req.user._id, completed: false });
  const overdueTasks = await Task.countDocuments({
    user: req.user._id,
    completed: false,
    dueDate: { $lt: new Date() }
  });
  
  const highPriorityTasks = await Task.countDocuments({
    user: req.user._id,
    completed: false,
    priority: 'high'
  });
  
  const categories = await Task.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  
  res.json({
    status: 'success',
    data: {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      overdue: overdueTasks,
      highPriority: highPriorityTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      categories
    }
  });
}));

module.exports = router;
