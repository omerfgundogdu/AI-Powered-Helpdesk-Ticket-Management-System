using System.Net;

namespace HelpDesk.API.Middleware
{
    public sealed class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(
            RequestDelegate next,
            ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception exception)
            {
                if (context.Response.HasStarted)
                {
                    _logger.LogError(
                        exception,
                        "An unhandled exception occurred after the response started.");

                    throw;
                }

                await HandleExceptionAsync(context, exception);
            }
        }

        private Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            var statusCode = GetStatusCode(exception);

            _logger.LogError(
                exception,
                "Unhandled exception while processing {Method} {Path}. Returning {StatusCode}.",
                context.Request.Method,
                context.Request.Path,
                statusCode);

            context.Response.Clear();
            context.Response.StatusCode = statusCode;
            context.Response.ContentType = "application/json";

            var response = new ErrorResponse
            {
                StatusCode = statusCode,
                Message = statusCode == (int)HttpStatusCode.InternalServerError
                    ? "An unexpected error occurred."
                    : exception.Message,
                Timestamp = DateTimeOffset.UtcNow
            };

            return context.Response.WriteAsJsonAsync(response);
        }

        private static int GetStatusCode(Exception exception)
        {
            return exception switch
            {
                InvalidOperationException => (int)HttpStatusCode.BadRequest,
                ArgumentException => (int)HttpStatusCode.BadRequest,
                UnauthorizedAccessException => (int)HttpStatusCode.Unauthorized,
                KeyNotFoundException => (int)HttpStatusCode.NotFound,
                _ => (int)HttpStatusCode.InternalServerError
            };
        }

        private sealed class ErrorResponse
        {
            public int StatusCode { get; init; }

            public string Message { get; init; } = string.Empty;

            public DateTimeOffset Timestamp { get; init; }
        }
    }
}
