import type { ZodTypeAny } from 'zod';

interface FieldMeta {
  key: string;
  label: string;
  type: 'boolean' | 'string' | 'number' | 'enum';
  isOptional: boolean;
  enumValues?: string[];
  min?: number;
  max?: number;
}

function camelToTitle(str: string): string {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function unwrapOptional(field: ZodTypeAny): { inner: ZodTypeAny; isOptional: boolean } {
  const def = field._def as Record<string, unknown>;
  if (def.typeName === 'ZodOptional' || def.typeName === 'ZodNullable') {
    return { inner: def.innerType as ZodTypeAny, isOptional: true };
  }
  
  if (def.typeName === 'ZodDefault') {
    return { inner: def.innerType as ZodTypeAny, isOptional: false };
  }
  return { inner: field, isOptional: false };
}

function getFieldMeta(key: string, field: ZodTypeAny): FieldMeta | null {
  const { inner, isOptional } = unwrapOptional(field);
  const innerDef = inner._def as Record<string, unknown>;
  const typeName = innerDef.typeName as string;
  const label = (inner as { description?: string }).description ?? camelToTitle(key);

  switch (typeName) {
    case 'ZodBoolean':
      return { key, label, type: 'boolean', isOptional };
    case 'ZodString':
      return { key, label, type: 'string', isOptional };
    case 'ZodNumber': {
      const checks = (innerDef.checks as { kind: string; value?: number }[] | undefined) ?? [];
      const minCheck = checks.find((c) => c.kind === 'min');
      const maxCheck = checks.find((c) => c.kind === 'max');
      return {
        key,
        label,
        type: 'number',
        isOptional,
        min: minCheck?.value,
        max: maxCheck?.value,
      };
    }
    case 'ZodEnum':
      return {
        key,
        label,
        type: 'enum',
        isOptional,
        enumValues: innerDef.values as string[],
      };
    default:
      return null;
  }
}

export { getFieldMeta, camelToTitle };
export type { FieldMeta };
