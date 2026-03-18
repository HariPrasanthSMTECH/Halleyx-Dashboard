import React, { useEffect, useState } from 'react';
import { WidgetConfig, ORDER_FIELDS } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  widget: WidgetConfig;
  onUpdate: (updates: Partial<WidgetConfig>) => void;
  onClose: () => void;
}

export default function WidgetConfigPanel({ widget, onUpdate, onClose }: Props) {
  const dataFields = ORDER_FIELDS;
  const [draft, setDraft] = useState<WidgetConfig>(widget);

  React.useEffect(() => {
    setDraft(widget);
  }, [widget]);

  const updateDraft = (updates: Partial<WidgetConfig>) => {
    setDraft(prev => ({ ...prev, ...updates }));
  };

  const handleSave = () => {
    onUpdate(draft);
    onClose();
  };

  return (
    <div className="widget-card p-0">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-sm text-foreground">Widget Settings</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 space-y-4 max-h-[calc(100vh-260px)] overflow-y-auto">
        {/* Common */}
        <Field label="Title">
          <Input value={draft.title} onChange={e => updateDraft({ title: e.target.value })} />
        </Field>
        <Field label="Description">
          <Input value={draft.description || ''} onChange={e => updateDraft({ description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Width (cols)">
            <Input
              type="number"
              min={1}
              max={12}
              value={draft.w}
              onChange={e => updateDraft({ w: Math.min(12, Math.max(1, parseInt(e.target.value) || 1)) })}
            />
          </Field>
          <Field label="Height">
            <Input
              type="number"
              min={1}
              max={8}
              value={draft.h}
              onChange={e => updateDraft({ h: Math.min(8, Math.max(1, parseInt(e.target.value) || 1)) })}
            />
          </Field>
        </div>

        {/* KPI */}
        {draft.type === 'kpi' && (
          <>
            <Field label="Metric">
              <Select value={draft.metric || ''} onValueChange={v => updateDraft({ metric: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dataFields.filter(f => ['quantity', 'unitPrice', 'totalAmount'].includes(f.key)).map(f => (
                    <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Aggregation">
              <Select value={draft.aggregation || 'sum'} onValueChange={v => updateDraft({ aggregation: v as any })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Format">
              <Select value={draft.dataFormat || 'number'} onValueChange={v => updateDraft({ dataFormat: v as any })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="currency">Currency</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Decimal Precision">
              <Input type="number" min={0} max={4} value={draft.decimalPrecision ?? 2} onChange={e => updateDraft({ decimalPrecision: parseInt(e.target.value) || 0 })} />
            </Field>
          </>
        )}

        {/* Chart (bar, line, area, scatter) */}
        {['bar', 'line', 'area', 'scatter'].includes(draft.type) && (
          <>
            <Field label="X-Axis">
              <Select value={draft.xAxis || ''} onValueChange={v => updateDraft({ xAxis: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dataFields.map(f => <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Y-Axis">
              <Select value={draft.yAxis || ''} onValueChange={v => updateDraft({ yAxis: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dataFields.filter(f => ['quantity', 'unitPrice', 'totalAmount'].includes(f.key)).map(f => (
                    <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Chart Color">
              <Input type="color" value={draft.chartColor || '#6366F1'} onChange={e => updateDraft({ chartColor: e.target.value })} className="h-10 p-1" />
            </Field>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Show Data Labels</Label>
              <Switch checked={draft.showDataLabels || false} onCheckedChange={v => updateDraft({ showDataLabels: v })} />
            </div>
          </>
        )}

        {/* Pie */}
        {draft.type === 'pie' && (
          <>
            <Field label="Data Grouping">
              <Select value={draft.chartData || ''} onValueChange={v => updateDraft({ chartData: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dataFields.filter(f => ['product', 'status', 'country', 'createdBy'].includes(f.key)).map(f => (
                    <SelectItem key={f.key} value={f.key}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Show Legend</Label>
              <Switch checked={draft.showLegend || false} onCheckedChange={v => updateDraft({ showLegend: v })} />
            </div>
          </>
        )}

        {/* Table */}
        {draft.type === 'table' && (
          <>
            <Field label="Columns">
              <div className="space-y-1">
                {dataFields.map(f => (
                  <label key={f.key} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.columns?.includes(f.key) || false}
                      onChange={e => {
                        const cols = draft.columns || [];
                        updateDraft({ columns: e.target.checked ? [...cols, f.key] : cols.filter(c => c !== f.key) });
                      }}
                      className="rounded border-border"
                    />
                    {f.label}
                  </label>
                ))}
              </div>
            </Field>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Sorting</Label>
              <Switch checked={draft.sorting || false} onCheckedChange={v => updateDraft({ sorting: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Pagination</Label>
              <Switch checked={draft.pagination || false} onCheckedChange={v => updateDraft({ pagination: v })} />
            </div>
            <Field label="Font Size">
              <Input type="number" min={10} max={20} value={draft.fontSize || 14} onChange={e => updateDraft({ fontSize: parseInt(e.target.value) || 14 })} />
            </Field>
            <Field label="Header Color">
              <Input type="color" value={draft.headerBgColor || '#6366F1'} onChange={e => updateDraft({ headerBgColor: e.target.value })} className="h-10 p-1" />
            </Field>
          </>
        )}
      </div>
      <div className="p-4 border-t border-border flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-sm font-medium text-foreground mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}
