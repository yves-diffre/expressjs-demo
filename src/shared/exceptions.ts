class Exception extends Error {
  readonly code: string;
  readonly errors?: {
    detail: string;
    parameter?: string;
    pointer?: string;
  }[];
  readonly status: number;
  readonly type: "ERROR" | "WARN";

  constructor(
    code: Exception["code"],
    status: Exception["status"],
    message: Exception["message"],
    options?: {
      cause?: Exception["cause"];
      errors?: Exception["errors"];
    },
  ) {
    super(message, {
      cause: options?.cause,
    });
    this.code = code;
    this.errors = options?.errors;
    this.status = status;
    this.type = status >= 500 ? "ERROR" : "WARN";
  }
}

const AlreadyExistsException = createException("409-01", 409);

const BadGatewayException = createException("502-01", 502);

const BadRequestException = createException("400-01", 400);

const BusinessRuleViolationException = createException("422-01", 422);

const ClientClosedRequestException = createException("499-01", 499);

const ContentTooLargeException = createException("413-01", 413);

const ForbiddenException = createException("403-01", 403);

const GatewayTimeoutException = createException("504-01", 504);

const NotFoundException = createException("404-01", 404);

const ServerErrorException = createException("500-01", 500);

const ServiceUnavailableException = createException("503-01", 503);

const TooManyRequestsException = createException("429-01", 429);

const UnauthorizedException = createException("401-01", 401);

const UnsupportedMediaTypeException = createException("415-01", 415);

const ValidationErrorException = createException("422-02", 422);

function createException(code: Exception["code"], status: Exception["status"]) {
  return class extends Exception {
    constructor(
      message: Exception["message"],
      options?: {
        cause?: Exception["cause"];
        errors?: Exception["errors"];
      },
    ) {
      super(code, status, message, options);
    }
  };
}

export const exceptions = {
  Exception,
  AlreadyExistsException,
  BadGatewayException,
  BadRequestException,
  BusinessRuleViolationException,
  ClientClosedRequestException,
  ContentTooLargeException,
  ForbiddenException,
  GatewayTimeoutException,
  NotFoundException,
  ServerErrorException,
  ServiceUnavailableException,
  TooManyRequestsException,
  UnauthorizedException,
  UnsupportedMediaTypeException,
  ValidationErrorException,
  createException,
};
