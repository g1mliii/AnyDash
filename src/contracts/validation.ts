import type { ZodError, ZodSchema } from 'zod';
import { WidgetInstanceSchema } from './widget-contract';

interface ValidationSuccess<T> {
  success: true;
  data: T;
}

interface ValidationFailure {
  success: false;
  errors: ZodError;
}

type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

function validateSchema<T>(schema: ZodSchema<T>, data: unknown): ValidationResult<T> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

function validateWidgetPayload(raw: unknown) {
  return validateSchema(WidgetInstanceSchema, raw);
}

export { validateWidgetPayload, validateSchema };
export type { ValidationResult };
