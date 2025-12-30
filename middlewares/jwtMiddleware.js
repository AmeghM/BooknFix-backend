const jwt = require("jsonwebtoken");

const jwtMiddleware = (req, res, next) => {
  console.log("inside jwt middleware");

  const token = req.headers.authorization.split(" ")[1];
  console.log(token);

  try {
    const jwtResponse = jwt.verify(token, process.env.JWTSecretKey);
    console.log(jwtResponse);
    req.payload = jwtResponse.userMail;
    console.log(req.payload);
    next();
  } catch {
    res.status(401).json("Invalid token");
  }
};

module.exports = jwtMiddleware;
