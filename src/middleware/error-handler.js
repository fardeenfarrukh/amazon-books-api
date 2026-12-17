const errorHandler = (err, req, res, next) => {
    let statusCode =
    err.statusCode ||
    err.status ||
    res.statusCode ||
    500;
    let message = "Internal Server Error";

    // Handle PostgreSQL errors safely.
    switch (err.code) {
        case "23505":
            statusCode = 409;
            message = "A record with this value already exists";
            break;

        case "23502":
            statusCode = 400;
            message = "A required database field is missing";
            break;

        case "23503":
            statusCode = 400;
            message = "A referenced record does not exist";
            break;

        case "23514":
            statusCode = 400;
            message = "The provided data violates a validation rule";
            break;

        case "22P02":
            statusCode = 400;
            message = "Invalid identifier format";
            break;

        case "22001":
            statusCode = 400;
            message = "A provided field exceeds its allowed length";
            break;

        default:
            if (statusCode === 404) {
                message = "Route not found";
            } else if (statusCode === 400) {
                message = "Bad request";
            } else if (statusCode === 409) {
                message = "Conflict";
            }
    }

    if (statusCode < 400 || statusCode > 599) {
        statusCode = 500;
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
};

export default errorHandler;
