
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {

        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                message: "No Token Found"
            });
        }

        req.user = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid Token"
        });

    }
};

module.exports = authMiddleware;
