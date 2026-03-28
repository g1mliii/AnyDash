import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { describe, expect, it } from 'vitest';
import { WidgetInstanceSchema } from '../../src/contracts/widget-contract';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface Fixture {
  _description?: string;
  [key: string]: unknown;
}

interface Fixtures {
  valid: Fixture[];
  invalid: Fixture[];
}

const fixtures: Fixtures = JSON.parse(
  readFileSync(join(__dirname, '..', 'fixtures', 'widget_fixtures.json'), 'utf-8')
) as Fixtures;

describe('Schema parity: Zod validates shared fixtures', () => {
  it.each(fixtures.valid.map((f, i) => [i, f.widgetType, f]))(
    'accepts valid fixture %i (%s)',
    (_i, _type, fixture) => {
      const result = WidgetInstanceSchema.safeParse(fixture);
      expect(result.success).toBe(true);
    }
  );

  it.each(fixtures.invalid.map((f, i) => [i, f._description, f]))(
    'rejects invalid fixture %i (%s)',
    (_i, _desc, fixture) => {
      const result = WidgetInstanceSchema.safeParse(fixture);
      expect(result.success).toBe(false);
    }
  );
});
