const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Build role-specific response data
const buildResponseData = (user, token) => {
  const data = {
    _id: user._id,
    role: user.role,
    token,
  };

  if (user.role === 'student') {
    data.phone = user.phone;
    data.name = user.name;
    data.collegeName = user.collegeName;
    data.course = user.course;
    data.year = user.year;
  }

  if (user.role === 'tpc') {
    data.tpcId = user.tpcId;
    data.tpcName = user.tpcName;
    data.collegeName = user.collegeName;
  }

  if (user.role === 'company') {
    data.companyUniqueId = user.companyUniqueId;
    data.companyName = user.companyName;
  }

  return data;
};

// @desc    Register a new user (Sign Up)
// @route   POST /api/auth/signup
// @access  Public
exports.signup = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map((err) => err.msg),
      });
    }

    const { phone, password, role, name, collegeName, course, year, tpcId, tpcName, companyUniqueId, companyName } = req.body;
    const userRole = role || 'student';

    // Check if user already exists based on role
    let existingUser;
    if (userRole === 'tpc') {
      existingUser = await User.findOne({ tpcId, role: 'tpc' });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'A TPC account with this TPC ID already exists',
        });
      }
    } else if (userRole === 'company') {
      existingUser = await User.findOne({ companyUniqueId, role: 'company' });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'A company account with this Unique ID already exists',
        });
      }
    } else {
      existingUser = await User.findOne({ phone, role: userRole });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: `An account with this phone number already exists as a ${userRole}`,
        });
      }
    }

    // Build user data
    const userData = { password, role: userRole };

    if (userRole === 'student') {
      userData.phone = phone;
      if (name) userData.name = name;
      if (collegeName) userData.collegeName = collegeName;
      if (course) userData.course = course;
      if (year) userData.year = year;
    }

    if (userRole === 'tpc') {
      userData.tpcId = tpcId;
      if (tpcName) userData.tpcName = tpcName;
      if (collegeName) userData.collegeName = collegeName;
    }

    if (userRole === 'company') {
      userData.companyUniqueId = companyUniqueId;
      if (companyName) userData.companyName = companyName;
    }

    // Create user
    const user = await User.create(userData);

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: buildResponseData(user, token),
    });
  } catch (error) {
    console.error('Signup Error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with these credentials already exists',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.',
    });
  }
};

// @desc    Authenticate user (Sign In)
// @route   POST /api/auth/signin
// @access  Public
exports.signin = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array().map((err) => err.msg),
      });
    }

    const { phone, password, role, tpcId, companyUniqueId } = req.body;

    // Build query based on role
    let query = {};
    if (role === 'tpc') {
      query = { tpcId, role: 'tpc' };
    } else if (role === 'company') {
      query = { companyUniqueId, role: 'company' };
    } else {
      query = { phone };
      if (role) query.role = role;
    }

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: role === 'tpc' ? 'Invalid TPC ID or password' : role === 'company' ? 'Invalid Company ID or password' : 'Invalid phone number or password',
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: role === 'tpc' ? 'Invalid TPC ID or password' : role === 'company' ? 'Invalid Company ID or password' : 'Invalid phone number or password',
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Signed in successfully',
      data: buildResponseData(user, token),
    });
  } catch (error) {
    console.error('Signin Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.',
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error.',
    });
  }
};
