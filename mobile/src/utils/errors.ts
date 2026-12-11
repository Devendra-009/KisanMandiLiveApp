import axios from 'axios';

export class AppError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
  constructor(message: string, status?: number, code?: string, details?: unknown) {
    super(message); this.name = 'AppError'; this.status = status; this.code = code; this.details = details;
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data: any = error.response?.data;
    const message = data?.message || data?.error || (status === 401 ? 'Your session has expired. Please sign in again.' :
      status === 403 ? 'You do not have permission to perform this action.' :
      status === 404 ? 'The requested resource was not found. Check the API route configuration.' :
      status && status >= 500 ? 'The server encountered an error. Please try again later.' :
      error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' :
      !error.response ? 'Cannot connect to KisanMandi Live server. Check your internet and API URL.' : 'Request failed. Please try again.');
    return new AppError(message, status, error.code, data);
  }
  if (error instanceof Error) return new AppError(error.message);
  return new AppError('An unexpected error occurred. Please try again.');
}
