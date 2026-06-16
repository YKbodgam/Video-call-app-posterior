export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON() {
    return {
      success: false,
      message: this.message,
      ...(this.errors && { errors: this.errors }),
    };
  }
}

export class ValidationError extends AppError {
  constructor(errors: Record<string, string[]>) {
    super(400, 'Validation failed', errors);
    this.name = 'ValidationError';
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(500, message);
    this.name = 'InternalServerError';
  }
}

export class LiveKitError extends AppError {
  constructor(message: string) {
    super(500, `Token generation failed: ${message}`);
    this.name = 'LiveKitError';
  }
}
