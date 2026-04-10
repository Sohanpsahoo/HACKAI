const express = require('express');
const { body } = require('express-validator');
const { signup, signin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules for signup
const signupValidation = [
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['student', 'tpc', 'company'])
    .withMessage('Role must be student, tpc, or company'),

  // Student-specific validations
  body('phone')
    .if(body('role').equals('student'))
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\d{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
  body('name')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Name is required for students'),
  body('collegeName')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('College name is required for students'),
  body('course')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Course is required for students'),
  body('year')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Year is required for students'),

  // TPC-specific validations
  body('tpcId')
    .if(body('role').equals('tpc'))
    .trim()
    .notEmpty()
    .withMessage('TPC ID is required'),
  body('tpcName')
    .if(body('role').equals('tpc'))
    .notEmpty()
    .withMessage('TPC Name is required'),
  body('collegeName')
    .if(body('role').equals('tpc'))
    .notEmpty()
    .withMessage('College name is required for TPC'),

  // Company-specific validations
  body('companyUniqueId')
    .if(body('role').equals('company'))
    .trim()
    .notEmpty()
    .withMessage('Company Unique ID is required'),
  body('companyName')
    .if(body('role').equals('company'))
    .notEmpty()
    .withMessage('Company Name is required'),
];

// Validation rules for signin
const signinValidation = [
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Routes
router.post('/signup', signupValidation, signup);
router.post('/signin', signinValidation, signin);
router.get('/me', protect, getMe);

module.exports = router;
