require('dotenv').config();
const cors = require('cors');

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var formRouter = require('./routes/Form_Route');
var authenticationRouter = require('./routes/Authentication_Route');
var reportRouter = require('./routes/Report_Route');
var modifyRouter = require('./routes/Modify_Route');
var savingRouter = require('./routes/Saving_Route');
var visualizationRouter = require('./routes/Visualization_Route');

var app = express();

// Always load allowed origin from a safe .env variable, marked FRONTEND_ORIGIN
// For development, you might set: FRONTEND_ORIGIN=http://localhost:4200
const allowedOrigin = process.env.FRONTEND_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin, credentials: true }));

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

/*other entry point*/
app.use('/', indexRouter);
app.use('/users', usersRouter);

/*api entry point*/
app.use('/api', formRouter);
app.use('/api', authenticationRouter);
app.use('/api', reportRouter);
app.use('/api', modifyRouter);
app.use('/api', savingRouter);
app.use('/api', visualizationRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

console.log("Running in Port: "  +  process.env.Port);

module.exports = app;
