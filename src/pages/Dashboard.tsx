import { useMemo, useState } from 'react';
import { useOrders, useDashboardLayout } from '@/store/useStore';
import { DATE_FILTERS, Order, WidgetConfig } from '@/types';
import { Link } from 'react-router-dom';
import { Settings, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardWidget from '@/components/dashboard/DashboardWidget';
import WidgetConfigPanel from '@/components/dashboard/WidgetConfigPanel';
import { Dialog, DialogContent } from '@/components/ui/dialog';

function filterByDate(orders: Order[], filter: string): Order[] {
  if (filter === 'all') return orders;
  const now = new Date();
  const ms: Record<string, number> = {
    today: 86400000,
    '7days': 7 * 86400000,
    '30days': 30 * 86400000,
    '90days': 90 * 86400000,
  };
  const cutoff = new Date(now.getTime() - (ms[filter] || 0));
  return orders.filter(o => new Date(o.createdAt) >= cutoff);
}

export default function Dashboard() {
  const { orders } = useOrders();
  const { layout, removeWidget, updateWidget, saveConfig } = useDashboardLayout();
  const [dateFilter, setDateFilter] = useState('all');
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const filteredOrders = useMemo(() => filterByDate(orders, dateFilter), [orders, dateFilter]);
  const hasWidgets = layout.widgets.length > 0;
  const editingWidget = editingWidgetId ? layout.widgets.find(w => w.id === editingWidgetId) : null;

  const handleDragStart = (e: React.DragEvent, widgetId: string) => {
    setDraggedWidgetId(widgetId);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/html', 'widget');
    }
  };

  const handleDragEnd = () => {
    setDraggedWidgetId(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedWidgetId) {
      setDraggedWidgetId(null);
      setDragOverIndex(null);
      return;
    }

    const draggedIndex = layout.widgets.findIndex(w => w.id === draggedWidgetId);
    if (draggedIndex === -1) {
      setDraggedWidgetId(null);
      setDragOverIndex(null);
      return;
    }

    const clampedIndex = Math.min(Math.max(0, dropIndex), layout.widgets.length);
    if (clampedIndex === draggedIndex || clampedIndex === draggedIndex + 1) {
      setDraggedWidgetId(null);
      setDragOverIndex(null);
      return;
    }

    const newWidgets = [...layout.widgets];
    const [draggedWidget] = newWidgets.splice(draggedIndex, 1);
    const insertIndex = clampedIndex > draggedIndex ? clampedIndex - 1 : clampedIndex;
    newWidgets.splice(insertIndex, 0, draggedWidget);

    saveConfig(newWidgets);
    setDraggedWidgetId(null);
    setDragOverIndex(null);
  };

  // Calculate responsive widget width based on screen size
  const getResponsiveWidth = (widget: WidgetConfig) => {
    // On mobile (4 columns), ensure widgets don't exceed available space
    // KPI widgets: 2 columns on mobile, 3 on larger screens
    // Chart widgets: full width on mobile, original width on larger screens
    if (widget.type === 'kpi') {
      return Math.min(widget.w, 2); // Max 2 columns on mobile for KPIs
    }
    return Math.min(widget.w, 4); // Max 4 columns on mobile for charts/tables
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of your customer orders</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATE_FILTERS.map(f => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Link to="/configure">
            <Button variant="default" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Configure
            </Button>
          </Link>
        </div>
      </div>

      {!hasWidgets ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <LayoutDashboard className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No widgets configured</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md">
            Your dashboard is empty. Add widgets like charts, KPIs, and tables to visualize your order data.
          </p>
          <Link to="/configure">
            <Button>
              <Settings className="w-4 h-4 mr-2" />
              Configure Dashboard
            </Button>
          </Link>
        </div>
      ) : (
        <div
          className="grid gap-4 md:gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverIndex(layout.widgets.length);
            if (e.dataTransfer) {
              e.dataTransfer.dropEffect = 'move';
            }
          }}
          onDrop={(e) => handleDrop(e, layout.widgets.length)}
        >
          {layout.widgets.map((widget, index) => (
            <div
              key={widget.id}
              draggable
              onDragStart={(e) => handleDragStart(e, widget.id)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              className={`animate-fade-in transition-all duration-200 ${
                draggedWidgetId === widget.id ? 'opacity-50 scale-95' : ''
              } ${
                dragOverIndex === index && draggedWidgetId !== widget.id
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                  : ''
              }`}
              style={{
                gridColumn: `span ${Math.min(widget.w, 4)}`,
                minHeight: widget.type === 'table' ? '360px' : widget.type === 'kpi' ? '150px' : '240px',
              }}
            >
              <DashboardWidget
                widget={widget}
                orders={filteredOrders}
                onRemove={() => removeWidget(widget.id)}
                onSettings={() => setEditingWidgetId(widget.id)}
                isDragging={draggedWidgetId === widget.id}
              />
            </div>
          ))}
        </div>
      )}

      {/* Widget settings dialog */}
      <Dialog open={!!editingWidget} onOpenChange={() => setEditingWidgetId(null)}>
        <DialogContent className="max-w-sm p-0">
          {editingWidget && (
            <WidgetConfigPanel
              widget={editingWidget}
              onUpdate={(updates) => updateWidget(editingWidget.id, updates)}
              onClose={() => setEditingWidgetId(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
