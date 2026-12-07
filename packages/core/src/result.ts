export type Ok<T> = { ok: true; value: T };
export type Err<E = AppError> = { ok: false; error: E };

export type Result<T, E = AppError> = Ok<T> | Err<E>;

export type AppError = {
  code: string;
  message: string;
  providerCode?: string;
  requestId?: string;
};

export function ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

export function err(error: AppError): Err {
  return { ok: false, error };
}

export function isOk<T>(r: Result<T>): r is Ok<T> {
  return r.ok;
}
