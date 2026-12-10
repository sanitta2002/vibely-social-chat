import { HTTP_STATUS } from '../constants/httpStatus';

export type HttpStatusCode = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];

export interface ApiResponse<T = undefined> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
}
