/**
 * Usage:
 *
 * validateRequest({
 *   body: createUserSchema,
 *   params: userParamsSchema,
 *   query: paginationSchema
 * })
 */

const validateRequest = (schemas = {}) => {
  return async (req, res, next) => {
    try {
      const locations = ["body", "params", "query"];

      for (const location of locations) {
        const schema = schemas[location];

        if (!schema) continue;

        const result = await schema.safeParseAsync(req[location]);

        if (!result.success) {
          return res.status(400).json({
            success: false,
            message: "Request validation failed.",
            errors: result.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
            })),
          });
        }

        if (location === "body") {
          req.body = result.data;
        } else if (location === "params") {
          Object.assign(req.params, result.data);
        } else if (location === "query") {
          req.validatedQuery = result.data;
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validateRequest;