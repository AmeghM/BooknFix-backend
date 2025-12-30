const jwt = require("jsonwebtoken");

const workerMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  try {
    const jwtResponse = jwt.verify(token, process.env.JWTSecretKey);
    console.log("JWT decoded:", jwtResponse);

    req.payload = jwtResponse.workerEmail;
    req.role = jwtResponse.role;
    if (jwtResponse.role == "worker") {
      next();
    } else {
      res.status(400).json("Unauthorized user");
    }
  } catch (error) {
    res.status(401).json("Invalid Token");
  }
};

module.exports = workerMiddleware;
