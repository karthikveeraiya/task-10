const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const User = require('../models/User');

// @desc    Get all posts with filtering and pagination
// @route   GET /api/blog/posts
// @access  Public
const getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = 'publishedAt',
      order = 'desc',
      category,
      author,
      status = 'published'
    } = req.query;

    // Build query
    let query = {};

    // Filter by status
    if (status === 'published') {
      query.isPublished = true;
      query.status = 'published';
    } else if (req.user && req.user.role === 'admin') {
      // Admin can see all posts
      if (status !== 'all') {
        query.status = status;
      }
    } else if (req.user) {
      // Authenticated users can see their own drafts
      query.$or = [
        { status: 'published', isPublished: true },
        { author: req.user._id }
      ];
    } else {
      // Public users can only see published posts
      query.status = 'published';
      query.isPublished = true;
    }

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by author
    if (author) {
      query.author = author;
    }

    // Sorting
    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;

    // Pagination
    const skip = (page - 1) * parseInt(limit);

    // Execute query with population
    const posts = await Post.find(query)
      .populate('author', 'username firstName lastName avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    // Get total count for pagination
    const totalPosts = await Post.countDocuments(query);

    res.json({
      success: true,
      data: posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
        hasNext: skip + parseInt(limit) < totalPosts,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve posts'
    });
  }
};

// @desc    Get single post by ID or slug
// @route   GET /api/blog/posts/:id
// @access  Public
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find by ID first, then by slug
    let post = await Post.findById(id)
      .populate('author', 'username firstName lastName avatar bio')
      .populate('comments.author', 'username firstName lastName avatar');

    if (!post) {
      post = await Post.findOne({ slug: id })
        .populate('author', 'username firstName lastName avatar bio')
        .populate('comments.author', 'username firstName lastName avatar');
    }

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Post not found'
      });
    }

    // Check if user can view this post
    if (post.status !== 'published' || !post.isPublished) {
      if (!req.user) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Post not found'
        });
      }

      if (req.user.role !== 'admin' && req.user._id.toString() !== post.author._id.toString()) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: 'Post not found'
        });
      }
    }

    // Increment view count for published posts
    if (post.status === 'published' && post.isPublished) {
      await post.incrementViews();
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error('Get post by ID error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve post'
    });
  }
};

// @desc    Create new post
// @route   POST /api/blog/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Please check your input',
        details: errors.array()
      });
    }

    const { title, content, category, tags, status = 'draft', featuredImage, seoTitle, seoDescription } = req.body;

    // Create post
    const post = await Post.create({
      title,
      content,
      category,
      tags: tags || [],
      status,
      featuredImage,
      seoTitle,
      seoDescription,
      author: req.user._id
    });

    // Populate author information
    await post.populate('author', 'username firstName lastName avatar');

    res.status(201).json({
      success: true,
      data: post,
      message: 'Post created successfully'
    });
  } catch (error) {
    console.error('Create post error:', error);

    // Handle duplicate slug error
    if (error.code === 11000 && error.keyPattern && error.keyPattern.slug) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'A post with this title already exists. Please choose a different title.'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to create post'
    });
  }
};

// @desc    Update post
// @route   PUT /api/blog/posts/:id
// @access  Private
const updatePost = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Please check your input',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const { title, content, category, tags, status, featuredImage, seoTitle, seoDescription } = req.body;

    // Find post
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Post not found'
      });
    }

    // Check ownership or admin role
    if (req.user.role !== 'admin' && req.user._id.toString() !== post.author.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You can only edit your own posts'
      });
    }

    // Update post
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        title,
        content,
        category,
        tags: tags || [],
        status,
        featuredImage,
        seoTitle,
        seoDescription
      },
      { new: true, runValidators: true }
    ).populate('author', 'username firstName lastName avatar');

    res.json({
      success: true,
      data: updatedPost,
      message: 'Post updated successfully'
    });
  } catch (error) {
    console.error('Update post error:', error);

    // Handle duplicate slug error
    if (error.code === 11000 && error.keyPattern && error.keyPattern.slug) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'A post with this title already exists. Please choose a different title.'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to update post'
    });
  }
};

// @desc    Delete post
// @route   DELETE /api/blog/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    // Find post
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Post not found'
      });
    }

    // Check ownership or admin role
    if (req.user.role !== 'admin' && req.user._id.toString() !== post.author.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You can only delete your own posts'
      });
    }

    // Delete post
    await Post.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to delete post'
    });
  }
};

// @desc    Search posts
// @route   GET /api/blog/posts/search/:query
// @access  Public
const searchPosts = async (req, res) => {
  try {
    const { query } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Build search query
    const searchQuery = {
      $text: { $search: query },
      status: 'published',
      isPublished: true
    };

    // Execute search with text score
    const posts = await Post.find(searchQuery, { score: { $meta: 'textScore' } })
      .populate('author', 'username firstName lastName avatar')
      .sort({ score: { $meta: 'textScore' } })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalResults = await Post.countDocuments(searchQuery);

    res.json({
      success: true,
      data: posts,
      query,
      totalResults,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalResults / limit),
        hasNext: (page * limit) < totalResults,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Search posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Search failed'
    });
  }
};

// @desc    Get posts by tag
// @route   GET /api/blog/posts/tag/:tag
// @access  Public
const getPostsByTag = async (req, res) => {
  try {
    const { tag } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const posts = await Post.findByTag(tag.toLowerCase())
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const totalPosts = await Post.countDocuments({
      tags: tag.toLowerCase(),
      status: 'published',
      isPublished: true
    });

    res.json({
      success: true,
      data: posts,
      tag,
      totalPosts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalPosts / limit),
        hasNext: (page * limit) < totalPosts,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get posts by tag error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve posts by tag'
    });
  }
};

// @desc    Get all tags
// @route   GET /api/blog/tags
// @access  Public
const getAllTags = async (req, res) => {
  try {
    const tags = await Post.distinct('tags', {
      status: 'published',
      isPublished: true
    });

    // Count occurrences of each tag
    const tagCounts = {};
    const posts = await Post.find({
      status: 'published',
      isPublished: true
    }).select('tags');

    posts.forEach(post => {
      post.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    const tagsWithCounts = tags.map(tag => ({
      name: tag,
      count: tagCounts[tag] || 0
    })).sort((a, b) => b.count - a.count);

    res.json({
      success: true,
      data: tagsWithCounts,
      totalTags: tags.length
    });
  } catch (error) {
    console.error('Get all tags error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve tags'
    });
  }
};

// @desc    Get blog statistics
// @route   GET /api/blog/stats
// @access  Public
const getBlogStats = async (req, res) => {
  try {
    const [
      totalPosts,
      publishedPosts,
      totalComments,
      totalAuthors,
      postsByCategory,
      recentPosts
    ] = await Promise.all([
      Post.countDocuments(),
      Post.countDocuments({ status: 'published', isPublished: true }),
      Post.aggregate([{ $group: { _id: null, total: { $sum: { $size: '$comments' } } } }]),
      User.countDocuments({ isActive: true }),
      Post.aggregate([
        { $match: { status: 'published', isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Post.find({ status: 'published', isPublished: true })
        .sort({ publishedAt: -1 })
        .limit(5)
        .select('title publishedAt')
    ]);

    const totalWords = await Post.aggregate([
      { $match: { status: 'published', isPublished: true } },
      {
        $group: {
          _id: null,
          totalWords: {
            $sum: {
              $size: {
                $split: [{ $replaceAll: { input: '$content', find: '<[^>]*>', replacement: '' } }, ' ']
              }
            }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalPosts,
        publishedPosts,
        draftPosts: totalPosts - publishedPosts,
        totalComments: totalComments[0]?.total || 0,
        totalAuthors,
        totalWords: totalWords[0]?.totalWords || 0,
        postsByCategory,
        recentPosts
      }
    });
  } catch (error) {
    console.error('Get blog stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve blog statistics'
    });
  }
};

// @desc    Add comment to post
// @route   POST /api/blog/posts/:id/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Comment content is required'
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Post not found'
      });
    }

    const commentData = {
      content: content.trim(),
      author: req.user._id,
      post: id
    };

    await post.addComment(commentData);

    // Populate the new comment
    await post.populate('comments.author', 'username firstName lastName avatar');

    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({
      success: true,
      data: newComment,
      message: 'Comment added successfully'
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to add comment'
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/blog/posts/:postId/comments/:commentId
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Post not found'
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Comment not found'
      });
    }

    // Check if user owns the comment or is admin
    if (req.user.role !== 'admin' && req.user._id.toString() !== comment.author.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'You can only delete your own comments'
      });
    }

    await post.removeComment(commentId);

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to delete comment'
    });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  searchPosts,
  getAllTags,
  getPostsByTag,
  getBlogStats,
  addComment,
  deleteComment
};
