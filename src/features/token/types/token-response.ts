export interface TokenResponse {
  success: true;
  message: string;
  data: {
    token: string;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}
