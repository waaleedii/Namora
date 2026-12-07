/** Thrown by Pakistan PaymentProvider stubs until merchant agreements exist. */
export class NotImplementedError extends Error {
  readonly code = 'not_implemented' as const;

  constructor(message = 'needs merchant agreement') {
    super(message);
    this.name = 'NotImplementedError';
  }
}
