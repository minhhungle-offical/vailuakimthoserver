import jwt from "jsonwebtoken";

export const checkAuth = (req, res, next) => {
  try {
    // 1. Retrieve the Authorization header from the request
    const authHeader = req.headers.authorization;

    // 2. Check if the header exists and follows the "Bearer <token>" format
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized: Missing token" });
    }

    // 3. Extract the JWT token from the header
    const token = authHeader.split(" ")[1];

    // 4. Verify the token using the secret key from environment variables
    const secret = process.env.JWT_SECRET || "your_jwt_secret";
    const decoded = jwt.verify(token, secret);

    // 5. Attach decoded payload (user info) to req.user for downstream middleware/routes
    req.user = decoded;

    // 6. Proceed to the next middleware or route handler
    next();
  } catch (error) {
    // 7. If token verification fails, respond with 401 Unauthorized
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};
