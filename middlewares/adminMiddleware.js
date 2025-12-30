const jwt = require("jsonwebtoken");

const adminMiddleware = (req, res, next) => {
  console.log("Inside admin middleware");
  const token = req.headers.authorization.split(" ")[1];

  try {
    const jwtResponse = jwt.verify(token, process.env.JWTSecretKey);
    req.payload = jwtResponse.userMail;
    req.role = jwtResponse.role;
    console.log("JWT RESPONSE:", jwtResponse);
    if (jwtResponse.role == "admin") {
      next();
    } else {
      res.status(400).json("Unauthorized user");
    }
  } catch (error) {
    res.status(500).json(error);
  }
};

module.exports = adminMiddleware;
