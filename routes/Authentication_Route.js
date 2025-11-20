const express = require('express');
const router = express.Router();
const { signupUser } = require('../controller/Signup_Controller');
const { signinUser } = require('../controller/Signin_Controller');

/*Signup Routes*/
router.post('/signup', signupUser);
/*Signin Routes*/
router.post('/signin', signinUser);

module.exports = router; 