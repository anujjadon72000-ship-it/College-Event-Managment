

const jwt = require( 'jsonwebtoken');

// admin authentication middleware
const authAdmin = async (req, res, next) => {
  try {
    // ✅ Read from Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.json({ success: false, message: 'Not Authorized Login Again' });
    }

    const token = authHeader.split(" ")[1];
    const token_decode = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Ensure only the correct admin can access
    if (token_decode.email !== process.env.ADMIN_EMAIL) {
      return res.json({ success: false, message: 'Not Authorized Login Again' });
    }

    req.admin = token_decode;
    next();
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
}

module.exports = authAdmin;

