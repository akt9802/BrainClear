const { validationResult } = require('express-validator');

// Middleware to check for validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

// Common validation rules
const commonValidations = {
  // User validation rules
  user: {
    name: {
      notEmpty: { errorMessage: 'Name is required' },
      isLength: { 
        options: { min: 2, max: 50 },
        errorMessage: 'Name must be between 2 and 50 characters'
      }
    },
    email: {
      isEmail: { errorMessage: 'Please provide a valid email' },
      normalizeEmail: true
    },
    password: {
      isLength: { 
        options: { min: 6 },
        errorMessage: 'Password must be at least 6 characters long'
      }
    }
  },

  // Task validation rules
  task: {
    title: {
      notEmpty: { errorMessage: 'Task title is required' },
      isLength: { 
        options: { max: 200 },
        errorMessage: 'Title cannot be more than 200 characters'
      }
    },
    description: {
      optional: true,
      isLength: { 
        options: { max: 1000 },
        errorMessage: 'Description cannot be more than 1000 characters'
      }
    },
    priority: {
      isIn: { 
        options: [['low', 'medium', 'high']],
        errorMessage: 'Priority must be low, medium, or high'
      }
    },
    category: {
      optional: true,
      isLength: { 
        options: { max: 50 },
        errorMessage: 'Category cannot be more than 50 characters'
      }
    },
    dueDate: {
      optional: true,
      isISO8601: { errorMessage: 'Due date must be a valid date' }
    }
  },

  // Link validation rules
  link: {
    title: {
      notEmpty: { errorMessage: 'Link title is required' },
      isLength: { 
        options: { max: 200 },
        errorMessage: 'Title cannot be more than 200 characters'
      }
    },
    url: {
      isURL: { errorMessage: 'Please provide a valid URL' },
      normalizeUrl: true
    },
    description: {
      optional: true,
      isLength: { 
        options: { max: 1000 },
        errorMessage: 'Description cannot be more than 1000 characters'
      }
    },
    category: {
      optional: true,
      isLength: { 
        options: { max: 50 },
        errorMessage: 'Category cannot be more than 50 characters'
      }
    }
  }
};

module.exports = {
  validate,
  commonValidations
};
