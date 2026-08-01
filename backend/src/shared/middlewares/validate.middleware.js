"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const app_error_1 = require("../errors/app-error");
function validate(schema, part = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      throw new app_error_1.ValidationError(message);
    }
    req[part] = result.data;
    next();
  };
}
