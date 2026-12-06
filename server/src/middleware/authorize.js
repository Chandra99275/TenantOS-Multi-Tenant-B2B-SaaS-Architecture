/**
 * Usage:
 * authorize("users", "create")
 * authorize("billing", "read")
 * authorize("projects", "update")
 */

const authorize = (subject, action, resource = "all") => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      const roles = req.user.roles || [];

      const permissions = roles.flatMap((role) =>
        role.isActive ? role.permissions || [] : []
      );

      const hasPermission = permissions.some((permission) => {
        if (typeof permission === "string") {
          return (
            permission === "*" ||
            permission === `${subject}:*` ||
            permission === `${subject}:${action}`
          );
        }

        const subjectMatches =
          permission.subject === "*" || permission.subject === subject;

        const actionMatches =
          permission.action === "*" || permission.action === action;

        const resourceMatches =
          permission.resource === "all" ||
          permission.resource === "*" ||
          permission.resource === resource;

        return subjectMatches && actionMatches && resourceMatches;
      });

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action.",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default authorize;