export function asyncHandler(handler) {
  return (request, response, next) =>
    Promise.resolve(handler(request, response, next)).catch(next)
}

export function errorHandler(error, _request, response, _next) {
  console.error(error)
  const status = Number(error.statusCode || error.status || 500)
  response.status(status).json({
    success: false,
    message: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  })
}
