import { z } from 'zod';

const RateLimitConfigSchema = z.object({
  requestsPerMinute: z.number().int().positive(),
  requestsPerHour: z.number().int().positive().optional(),
});

const ParameterDefSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['string', 'number', 'boolean', 'date']),
  required: z.boolean(),
  description: z.string().optional(),
});

const EndpointDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  parameters: z.array(ParameterDefSchema),
});

const DataPluginManifestSchema = z.object({
  pluginId: z.string().min(1).regex(/^[a-z0-9-]+$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  name: z.string().min(1),
  description: z.string().min(1),
  authType: z.enum(['api-key', 'oauth2', 'none']),
  endpoints: z.array(EndpointDefSchema).min(1),
  rateLimits: RateLimitConfigSchema.optional(),
});

type DataPluginManifest = z.infer<typeof DataPluginManifestSchema>;
type EndpointDef = z.infer<typeof EndpointDefSchema>;
type RateLimitConfig = z.infer<typeof RateLimitConfigSchema>;
type ParameterDef = z.infer<typeof ParameterDefSchema>;

export { DataPluginManifestSchema, EndpointDefSchema, RateLimitConfigSchema, ParameterDefSchema };
export type { DataPluginManifest, EndpointDef, RateLimitConfig, ParameterDef };
