import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

export const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

export const comparePassword = async (
  password,
  hashedPassword
) => {
  return await bcrypt.compare(
    password,
    hashedPassword
  );
};

export const getTokenFromHeader = (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) return null;

  return authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;
};

export const verifyToken = (token) => { 
  return jwt.verify(
    token,
    process.env.JWT_SECRET
  );
};

export const getUserIdFromToken = (token) => {
  if (!token) return null;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    return decoded?.id || null;
  } catch (error) {
    return null;
  }
};