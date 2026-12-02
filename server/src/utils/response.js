export function sendSuccess(res, statusCode, data, meta = undefined) {
  const payload = { data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

export function sendError(res, statusCode, code, message, fields = undefined) {
  const error = { code, message };
  if (fields !== undefined) {
    error.fields = fields;
  }
  return res.status(statusCode).json({ error });
}
