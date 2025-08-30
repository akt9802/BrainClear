const express = require('express');
const { body, query } = require('express-validator');
const { protect, checkOwnership } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errorHandler');
const Link = require('../models/Link');

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @desc    Get all links for user
// @route   GET /api/links
// @access  Private
router.get('/', [
  query('category').optional().isString().withMessage('Category must be a string'),
  query('isFavorite').optional().isBoolean().withMessage('isFavorite must be a boolean'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('sort').optional().isIn(['createdAt', 'updatedAt', 'visitCount', 'title']).withMessage('Invalid sort field'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('Order must be asc or desc')
], validate, asyncHandler(async (req, res) => {
  const { category, isFavorite, search, sort = 'createdAt', order = 'desc' } = req.query;
  
  // Build query
  const query = { user: req.user._id, isArchived: false };
  
  if (category) {
    query.category = category;
  }
  
  if (isFavorite !== undefined) {
    query.isFavorite = isFavorite === 'true';
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }
  
  // Build sort object
  const sortObj = {};
  sortObj[sort] = order === 'asc' ? 1 : -1;
  
  const links = await Link.find(query).sort(sortObj);
  
  res.json({
    status: 'success',
    count: links.length,
    data: links
  });
}));

// @desc    Get single link
// @route   GET /api/links/:id
// @access  Private
router.get('/:id', checkOwnership(Link), asyncHandler(async (req, res) => {
  res.json({
    status: 'success',
    data: req.resource
  });
}));

// @desc    Create new link
// @route   POST /api/links
// @access  Private
router.post('/', [
  body('title')
    .trim()
    .notEmpty().withMessage('Link title is required')
    .isLength({ max: 200 }).withMessage('Title cannot be more than 200 characters'),
  body('url')
    .trim()
    .notEmpty().withMessage('URL is required')
    .isURL().withMessage('Please provide a valid URL'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot be more than 1000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot be more than 50 characters'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string')
    .isLength({ max: 20 }).withMessage('Each tag cannot be more than 20 characters'),
  body('isFavorite')
    .optional()
    .isBoolean().withMessage('isFavorite must be a boolean')
], validate, asyncHandler(async (req, res) => {
  const link = await Link.create({
    ...req.body,
    user: req.user._id
  });
  
  res.status(201).json({
    status: 'success',
    message: 'Link created successfully',
    data: link
  });
}));

// @desc    Update link
// @route   PUT /api/links/:id
// @access  Private
router.put('/:id', checkOwnership(Link), [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot be more than 200 characters'),
  body('url')
    .optional()
    .trim()
    .isURL().withMessage('Please provide a valid URL'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot be more than 1000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Category cannot be more than 50 characters'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString().withMessage('Each tag must be a string')
    .isLength({ max: 20 }).withMessage('Each tag cannot be more than 20 characters'),
  body('isFavorite')
    .optional()
    .isBoolean().withMessage('isFavorite must be a boolean')
], validate, asyncHandler(async (req, res) => {
  const link = await Link.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  
  res.json({
    status: 'success',
    message: 'Link updated successfully',
    data: link
  });
}));

// @desc    Delete link
// @route   DELETE /api/links/:id
// @access  Private
router.delete('/:id', checkOwnership(Link), asyncHandler(async (req, res) => {
  await Link.findByIdAndDelete(req.params.id);
  
  res.json({
    status: 'success',
    message: 'Link deleted successfully'
  });
}));

// @desc    Toggle favorite status
// @route   PATCH /api/links/:id/favorite
// @access  Private
router.patch('/:id/favorite', checkOwnership(Link), asyncHandler(async (req, res) => {
  const link = req.resource;
  await link.toggleFavorite();
  
  res.json({
    status: 'success',
    message: `Link ${link.isFavorite ? 'added to' : 'removed from'} favorites`,
    data: link
  });
}));

// @desc    Increment visit count
// @route   PATCH /api/links/:id/visit
// @access  Private
router.patch('/:id/visit', checkOwnership(Link), asyncHandler(async (req, res) => {
  const link = req.resource;
  await link.incrementVisit();
  
  res.json({
    status: 'success',
    message: 'Visit count updated',
    data: link
  });
}));

// @desc    Add note to link
// @route   POST /api/links/:id/notes
// @access  Private
router.post('/:id/notes', checkOwnership(Link), [
  body('content')
    .trim()
    .notEmpty().withMessage('Note content is required')
    .isLength({ max: 500 }).withMessage('Note cannot be more than 500 characters')
], validate, asyncHandler(async (req, res) => {
  const link = req.resource;
  await link.addNote(req.body.content);
  
  res.json({
    status: 'success',
    message: 'Note added successfully',
    data: link
  });
}));

// @desc    Get favorite links
// @route   GET /api/links/favorites
// @access  Private
router.get('/favorites', asyncHandler(async (req, res) => {
  const links = await Link.getFavoriteLinks(req.user._id);
  
  res.json({
    status: 'success',
    count: links.length,
    data: links
  });
}));

// @desc    Get links by category
// @route   GET /api/links/category/:category
// @access  Private
router.get('/category/:category', asyncHandler(async (req, res) => {
  const links = await Link.getLinksByCategory(req.user._id, req.params.category);
  
  res.json({
    status: 'success',
    count: links.length,
    data: links
  });
}));

// @desc    Get most visited links
// @route   GET /api/links/most-visited
// @access  Private
router.get('/most-visited', [
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], validate, asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const links = await Link.getMostVisitedLinks(req.user._id, limit);
  
  res.json({
    status: 'success',
    count: links.length,
    data: links
  });
}));

// @desc    Search links
// @route   GET /api/links/search
// @access  Private
router.get('/search', [
  query('q').notEmpty().withMessage('Search query is required')
], validate, asyncHandler(async (req, res) => {
  const links = await Link.searchLinks(req.user._id, req.query.q);
  
  res.json({
    status: 'success',
    count: links.length,
    data: links
  });
}));

// @desc    Get link statistics
// @route   GET /api/links/stats
// @access  Private
router.get('/stats', asyncHandler(async (req, res) => {
  const totalLinks = await Link.countDocuments({ user: req.user._id, isArchived: false });
  const favoriteLinks = await Link.countDocuments({ user: req.user._id, isFavorite: true, isArchived: false });
  const totalVisits = await Link.aggregate([
    { $match: { user: req.user._id, isArchived: false } },
    { $group: { _id: null, total: { $sum: '$visitCount' } } }
  ]);
  
  const categories = await Link.aggregate([
    { $match: { user: req.user._id, isArchived: false } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  
  const topDomains = await Link.aggregate([
    { $match: { user: req.user._id, isArchived: false } },
    { $group: { _id: '$metadata.domain', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);
  
  res.json({
    status: 'success',
    data: {
      total: totalLinks,
      favorites: favoriteLinks,
      totalVisits: totalVisits[0]?.total || 0,
      categories,
      topDomains
    }
  });
}));

module.exports = router;
