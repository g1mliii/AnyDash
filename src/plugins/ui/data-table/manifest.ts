import { z } from 'zod';
import type { WidgetManifest, DataTablePayload } from '../../../contracts/widget-contract';
import { DataTablePayloadSchema } from '../../../contracts/widget-contract';

const examplePayload: DataTablePayload = {
  columns: [
    { key: 'id', label: 'ID', type: 'number', sortable: true },
    { key: 'title', label: 'Title', type: 'string', sortable: true },
    { key: 'status', label: 'Status', type: 'string', sortable: true },
  ],
  rows: [
    { id: 1, title: 'Fix login bug', status: 'open' },
    { id: 2, title: 'Add dark mode', status: 'closed' },
    { id: 3, title: 'Update dependencies', status: 'open' },
    { id: 4, title: 'Write tests', status: 'in-progress' },
  ],
};

const dataTableManifest: WidgetManifest & { widgetType: 'data-table'; examplePayload: DataTablePayload } = {
  widgetType: 'data-table',
  version: '1.0.0',
  title: 'Data Table',
  description: 'Sortable data table with typed columns',
  examplePayload,
};

const uiStateSchema = z.object({
  striped: z.boolean().describe('Striped Rows').optional(),
  compact: z.boolean().describe('Compact Mode').optional(),
  maxRows: z.number().int().min(1).describe('Max Rows').optional(),
});

export { dataTableManifest, examplePayload, DataTablePayloadSchema as payloadSchema, uiStateSchema };
