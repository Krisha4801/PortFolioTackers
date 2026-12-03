export const requestLogger = (req, _res, next) => {
  console.info(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
};

export const errorHandler = (error, _req, res) => {
  console.error(error);
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message });
};
