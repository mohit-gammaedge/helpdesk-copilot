export type LlmErrorCode = 'timeout' | 'rate_limit' | 'invalid_output' | 'provider';

export class LlmError extends Error {
  constructor(
    public readonly code: LlmErrorCode,
    message: string,
    cause?: unknown,
  ) {
    super(message, { cause });
    this.name = 'LlmError';
  }
}