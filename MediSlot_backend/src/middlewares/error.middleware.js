
const errorHandler = (error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.status || error.statusCode || 500;

    console.error('API Error:', error.message);

    res.status(statusCode).json({
        success: false,
        message: error.message || 'Internal server error'
    });
};

export default errorHandler;
