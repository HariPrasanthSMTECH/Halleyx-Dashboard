import { useState, useRef } from 'react';
import { useDashboardLayout } from '@/store/useStore';
import { WidgetConfig, WidgetType } from '@/types';
import { v4 as uuid } from 'uuid';
import { BarChart3, LineChart, PieChart, AreaChart, ScatterChart, Table2, Activity, GripVertical, Plus, Save, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import WidgetConfigPanel from '@/components/dashboard/WidgetConfigPanel';
import { toast } from 'sonner';

const WIDGET_GROUPS = [
  {
    label: 'Charts',
    items: [
      { type: 'bar' as WidgetType, label: 'Bar Chart', icon: BarChart3 },
      { type: 'line' as WidgetType, label: 'Line Chart', icon: LineChart },
      { type: 'pie' as WidgetType, label: 'Pie Chart', icon: PieChart },
      { type: 'area' as WidgetType, label: 'Area Chart', icon: AreaChart },
      { type: 'scatter' as WidgetType, label: 'Scatter Plot', icon: ScatterChart },
    ],
  },
  {
    label: 'Tables',
    items: [
      { type: 'table' as WidgetType, label: 'Data Table', icon: Table2 },
    ],
  },
  {
    label: 'KPIs',
    items: [
      { type: 'kpi' as WidgetType, label: 'KPI Card', icon: Activity },
    ],
  },
];

function defaultWidget(type: WidgetType): WidgetConfig {
  const base = { id: uuid(), type, title: '', description: '', x: 0, y: 0, w: 4, h: 3 };
  switch (type) {
    case 'kpi': return { ...base, w: 3, h: 2, title: 'KPI Card', metric: 'totalAmount', aggregation: 'sum', dataFormat: 'currency', decimalPrecision: 2 };
    case 'bar': return { ...base, title: 'Bar Chart', xAxis: 'product', yAxis: 'totalAmount', chartColor: '#6366F1', showDataLabels: false };
    case 'line': return { ...base, title: 'Line Chart', xAxis: 'createdAt', yAxis: 'totalAmount', chartColor: '#6366F1', showDataLabels: false };
    case 'pie': return { ...base, title: 'Pie Chart', chartData: 'product', showLegend: true };
    case 'area': return { ...base, title: 'Area Chart', xAxis: 'createdAt', yAxis: 'totalAmount', chartColor: '#6366F1', showDataLabels: false };
    case 'scatter': return { ...base, title: 'Scatter Plot', xAxis: 'quantity', yAxis: 'totalAmount', chartColor: '#6366F1', showDataLabels: false };
    case 'table': return { ...base, w: 6, h: 4, title: 'Orders Table', columns: ['firstName', 'lastName', 'product', 'totalAmount', 'status'], sorting: true, pagination: true, filters: false, fontSize: 14, headerBgColor: '#6366F1' };
    default: return base;
  }
}

export default function Configure() {
  const { layout, saveConfig } = useDashboardLayout();
  const [widgets, setWidgets] = useState<WidgetConfig[]>(layout.widgets);
  const [editingWidget, setEditingWidget] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const addWidget = (type: WidgetType) => {
    const w = defaultWidget(type);
    setWidgets(prev => [...prev, w]);
    setEditingWidget(w.id);
  };

  const updateWidget = (id: string, updates: Partial<WidgetConfig>) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const removeWidget = (id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
    if (editingWidget === id) setEditingWidget(null);
  };

  const moveWidget = (from: number, to: number) => {
    setWidgets(prev => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // Make the drag image slightly transparent
    const el = e.currentTarget as HTMLElement;
    el.style.opacity = '0.5';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '1';
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      moveWidget(dragIndex, dragOverIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleSave = () => {
    saveConfig(widgets);
    toast.success('Dashboard configuration saved!');
  };

  const editWidget = editingWidget ? widgets.find(w => w.id === editingWidget) : null;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Configure Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Add, configure and reorder your dashboard widgets</p>
        </div>
        <Button onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Save Configuration
        </Button>
      </div>

      <div className="flex gap-6">
        {/* Left sidebar - widget palette */}
        <div className="w-64 flex-shrink-0">
          <div className="widget-card p-0">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-sm text-foreground">Widgets</h3>
            </div>
            <div className="p-3 space-y-4">
              {WIDGET_GROUPS.map(group => (
                <div key={group.label}>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-1">{group.label}</p>
                  <div className="space-y-1">
                    {group.items.map(item => (
                      <button
                        key={item.type}
                        onClick={() => addWidget(item.type)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-foreground hover:bg-accent transition-colors duration-150"
                      >
                        <item.icon className="w-4 h-4 text-muted-foreground" />
                        {item.label}
                        <Plus className="w-3 h-3 ml-auto text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 min-w-0">
          {widgets.length === 0 ? (
            <div className="widget-card flex flex-col items-center justify-center py-20 text-center border-dashed border-2">
              <GripVertical className="w-8 h-8 text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">Click widgets from the sidebar to add them</p>
            </div>
          ) : (
            <div className="space-y-2">
              {widgets.map((w, index) => (
                <div
                  key={w.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, index)}
                  className={`widget-card cursor-pointer transition-all duration-150 flex items-center gap-3 ${
                    editingWidget === w.id ? 'ring-2 ring-primary' : ''
                  } ${dragOverIndex === index && dragIndex !== index ? 'border-primary border-dashed' : ''}`}
                  onClick={() => setEditingWidget(w.id)}
                >
                  <div className="drag-handle p-1 text-muted-foreground hover:text-foreground transition-colors">
                    <GripVertical className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground truncate block">{w.title}</span>
                    <p className="text-xs text-muted-foreground capitalize">{w.type} • {w.w} cols</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); if (index > 0) moveWidget(index, index - 1); }}
                      className="p-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
                      disabled={index === 0}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (index < widgets.length - 1) moveWidget(index, index + 1); }}
                      className="p-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
                      disabled={index === widgets.length - 1}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeWidget(w.id); }}
                      className="p-1 text-muted-foreground hover:text-destructive transition-colors ml-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Config panel */}
        {editWidget && (
          <div className="w-80 flex-shrink-0">
            <WidgetConfigPanel
              widget={editWidget}
              onUpdate={(updates) => updateWidget(editWidget.id, updates)}
              onClose={() => setEditingWidget(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
