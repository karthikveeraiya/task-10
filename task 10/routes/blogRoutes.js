const express = require('express');
const { body, param, validationResult } = require('express-validator');
const blogController = require('../controllers/blogController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateBlogPost = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Content is required'),
  body('category')
    .isIn(['technology', 'lifestyle', 'travel', 'food', 'health', 'business', 'education', 'entertainment'])
    .withMessage('Please select a valid category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Invalid status'),
  body('seoTitle')
    .optional()
    .isLength({ max: 60 })
    .withMessage('SEO title cannot exceed 60 characters'),
  body('seoDescription')
    .optional()
    .isLength({ max: 160 })
    .withMessage('SEO description cannot exceed 160 characters')
];

const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

const validateComment = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      message: 'Please check your input data',
      details: errors.array()
    });
  }
  next();
};

// Routes

/**
 * @route   GET /api/blog/posts
 * @desc    Get all posts with filtering and pagination
 * @access  Public
 */
router.get('/posts', optionalAuth, blogController.getAllPosts);

/**
 * @route   GET /api/blog/posts/:id
 * @desc    Get single post by ID or slug
 * @access  Public
 */
router.get('/posts/:id', optionalAuth, blogController.getPostById);

/**
 * @route   POST /api/blog/posts
 * @desc    Create new post
 * @access  Private
 */
router.post('/posts', protect, validateBlogPost, handleValidationErrors, blogController.createPost);

/**
 * @route   PUT /api/blog/posts/:id
 * @desc    Update post
 * @access  Private
 */
router.put('/posts/:id', protect, validateObjectId.concat(validateBlogPost), handleValidationErrors, blogController.updatePost);

/**
 * @route   DELETE /api/blog/posts/:id
 * @desc    Delete post
 * @access  Private
 */
router.delete('/posts/:id', protect, validateObjectId, handleValidationErrors, blogController.deletePost);

/**
 * @route   GET /api/blog/posts/search/:query
 * @desc    Search posts
 * @access  Public
 */
router.get('/posts/search/:query', blogController.searchPosts);

/**
 * @route   GET /api/blog/posts/tag/:tag
 * @desc    Get posts by tag
 * @access  Public
 */
router.get('/posts/tag/:tag', blogController.getPostsByTag);

/**
 * @route   GET /api/blog/tags
 * @desc    Get all tags
 * @access  Public
 */
router.get('/tags', blogController.getAllTags);

/**
 * @route   GET /api/blog/stats
 * @desc    Get blog statistics
 * @access  Public
 */
router.get('/stats', blogController.getBlogStats);

/**
 * @route   POST /api/blog/posts/:id/comments
 * @desc    Add comment to post
 * @access  Private
 */
router.post('/posts/:id/comments', protect, validateObjectId.concat(validateComment), handleValidationErrors, blogController.addComment);

/**
 * @route   DELETE /api/blog/posts/:postId/comments/:commentId
 * @desc    Delete comment
 * @access  Private
 */
router.delete('/posts/:postId/comments/:commentId', protect, [
  param('postId').isMongoId().withMessage('Invalid post ID'),
  param('commentId').isMongoId().withMessage('Invalid comment ID')
], handleValidationErrors, blogController.deleteComment);

module.exports = router;
