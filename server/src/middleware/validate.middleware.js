import { AppError } from '../utils/AppError.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join('.') : '_body';
        if (!fields[key]) {
          fields[key] = issue.message;
        }
      }
      return next(
        new AppError(400, 'VALIDATION_ERROR', 'Please check the highlighted fields.', fields)
      );
    }
    req.validatedBody = result.data;
    return next();
  };
}
