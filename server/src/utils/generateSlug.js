
const generateSlug = (value, options = {}) => {
  const {
    lowercase = true,
    separator = "-",
    maxLength = 50,
  } = options;

  if (typeof value !== "string" || !value.trim()) {
    throw new Error("A valid string is required to generate a slug.");
  }

  if (
    typeof separator !== "string" ||
    !separator.length ||
    /[a-zA-Z0-9]/.test(separator)
  ) {
    throw new Error("Separator must contain only non-alphanumeric characters.");
  }

  if (!Number.isInteger(maxLength) || maxLength < 1 || maxLength > 200) {
    throw new Error("maxLength must be between 1 and 200.");
  }

  let slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (lowercase) {
    slug = slug.toLowerCase();
  }

  const escapedSeparator = separator.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  slug = slug
    .replace(/[^a-zA-Z0-9]+/g, separator)
    .replace(new RegExp(`${escapedSeparator}+`, "g"), separator)
    .replace(new RegExp(`^${escapedSeparator}|${escapedSeparator}$`, "g"), "")
    .slice(0, maxLength)
    .replace(new RegExp(`${escapedSeparator}+$`), "");

  if (!slug) {
    throw new Error("Unable to generate a valid slug from the supplied value.");
  }

  return slug;
};

export default generateSlug;
