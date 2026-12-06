import bcrypt from "bcryptjs";
import crypto from "crypto";

const SALT_ROUNDS = 12;

export const validatePassword = (password) => {
  const errors = [];

  if (typeof password !== "string") {
    return {
      valid: false,
      errors: ["Password must be a string."],
    };
  }

  if (password.length < 8) {
    errors.push("Password must contain at least 8 characters.");
  }

  if (password.length > 128) {
    errors.push("Password cannot exceed 128 characters.");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain an uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain a lowercase letter.");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain a number.");
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Password must contain a special character.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const hashPassword = async (password) => {
  const validation = validatePassword(password);

  if (!validation.valid) {
    throw new Error(validation.errors.join(" "));
  }

  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (password, passwordHash) => {
  if (
    typeof password !== "string" ||
    typeof passwordHash !== "string"
  ) {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
};

export const generateTemporaryPassword = (length = 16) => {
  if (!Number.isInteger(length) || length < 12 || length > 64) {
    throw new Error("Password length must be between 12 and 64.");
  }

  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";

  const required = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%&*",
  ];

  const randomCharacter = (set) =>
    set[crypto.randomInt(0, set.length)];

  const result = required.map(randomCharacter);

  while (result.length < length) {
    result.push(randomCharacter(characters));
  }

  // Cryptographically secure Fisher-Yates shuffle.
  for (let i = result.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result.join("");
};

export default {
  validatePassword,
  hashPassword,
  comparePassword,
  generateTemporaryPassword,
};