import axios, { AxiosInstance, Method } from 'axios';
import AppError from '../common/errors/AppError';
import { AppRequest } from '../common/types/AppRequest';
import { INTERNAL_API_KEY, JAVA_SERVICE_BASE_URL, JAVA_SERVICE_TIMEOUT } from '../config/env';
import logger from '../config/logger';

interface JavaError {
  errorCode?: string;
  message?: string;
  details?: string[];
}

export class JavaClient {
  private readonly client: AxiosInstance = axios.create({
    baseURL: JAVA_SERVICE_BASE_URL,
    timeout: JAVA_SERVICE_TIMEOUT,
  });

  get<TRes>(req: AppRequest, path: string): Promise<TRes> {
    return this.call<TRes>(req, 'GET', path);
  }

  post<TRes>(req: AppRequest, path: string, body: unknown): Promise<TRes> {
    return this.call<TRes>(req, 'POST', path, body);
  }

  delete(req: AppRequest, path: string): Promise<void> {
    return this.call<void>(req, 'DELETE', path);
  }

  private async call<TRes>(req: AppRequest, method: Method, path: string, data?: unknown): Promise<TRes> {
    const headers: Record<string, string> = { 'X-Internal-Api-Key': INTERNAL_API_KEY };
    if (req.correlationId) headers['X-Correlation-Id'] = req.correlationId;

    try {
      const response = await this.client.request<TRes>({ method, url: path, data, headers });
      return response.data;
    } catch (err) {
      if (!axios.isAxiosError<JavaError>(err)) throw err;
      const status = err.response?.status;
      // Pass on what the client can fix. A 401 here means our own key is wrong, not the user's token.
      if (status && status >= 400 && status < 500 && status !== 401) {
        const body = err.response?.data;
        throw new AppError(body?.errorCode ?? 'BAD_REQUEST', body?.message ?? 'Request rejected', status, body?.details);
      }
      logger.error('Core call failed', { correlationId: req.correlationId, method, path, status, error: err.message });
      throw new AppError('CORE_UNAVAILABLE', 'Service temporarily unavailable', 502);
    }
  }
}

export const javaClient = new JavaClient();
