import { useMemo, useState } from 'react';
import { WidgetConfig, Order, ORDER_FIELDS } from '@/types';
import { Settings, Trash2, GripVertical, TrendingUp, TrendingDown } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const PIE_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899'];

interface Props {
  widget: WidgetConfig;
  onSettings?: () => void;
  orders: Order[];
  onRemove: () => void;
  isDragging?: boolean;
}

function aggregateValue(orders: Order[], metric: string, agg: string): number {
  if (orders.length === 0) return 0;
  const values = orders.map(o => Number((o as any)[metric]) || 0);
  switch (agg) {
    case 'sum': return values.reduce((a, b) => a + b, 0);
    case 'average': return values.reduce((a, b) => a + b, 0) / values.length;
    case 'count': return orders.length;
    default: return 0;
  }
}

function groupData(orders: Order[], groupBy: string, valueKey: string = 'totalAmount') {
  const groups: Record<string, number> = {};
  orders.forEach(o => {
    const key = String((o as any)[groupBy] || 'Unknown');
    groups[key] = (groups[key] || 0) + (Number((o as any)[valueKey]) || 0);
  });
  return Object.entries(groups).map(([name, value]) => ({ name, value }));
}

function formatValue(val: number, format: string = 'number', precision: number = 2): string {
  if (format === 'currency') return `₹${val.toFixed(precision).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  return val.toFixed(precision);
}

export default function DashboardWidget({ widget, orders, onRemove, onSettings, isDragging = false }: Props) {
  const renderContent = () => {
    if (orders.length === 0) {
      return <p className="text-sm text-muted-foreground text-center py-8">No data available. Add orders first.</p>;
    }

    switch (widget.type) {
      case 'kpi': return <KPIContent widget={widget} orders={orders} />;
      case 'bar': return <BarContent widget={widget} orders={orders} />;
      case 'line': return <LineContent widget={widget} orders={orders} />;
      case 'pie': return <PieContent widget={widget} orders={orders} />;
      case 'area': return <AreaContent widget={widget} orders={orders} />;
      case 'scatter': return <ScatterContent widget={widget} orders={orders} />;
      case 'table': return <TableContent widget={widget} orders={orders} />;
      default: return null;
    }
  };

  return (
    <div className={`widget-card h-full flex flex-col transition-all duration-200 ${
      isDragging ? 'shadow-lg scale-105' : ''
    }`}>
      <div className="flex items-center justify-between mb-2 md:mb-3 px-1">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <GripVertical className="w-3 h-3 md:w-4 md:h-4 text-muted-foreground flex-shrink-0 drag-handle" />
          <h3 className="text-xs md:text-sm font-semibold text-foreground truncate">{widget.title}</h3>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={onSettings}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors touch-manipulation"
            aria-label="Settings"
          >
            <Settings className="w-3 h-3 md:w-3.5 md:h-3.5" />
          </button>
          <button
            onClick={onRemove}
            className="p-1 text-muted-foreground hover:text-destructive transition-colors touch-manipulation"
            aria-label="Remove"
          >
            <Trash2 className="w-3 h-3 md:w-3.5 md:h-3.5" />
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0 px-1 pb-1">{renderContent()}</div>
    </div>
  );
}

function KPIContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const value = aggregateValue(orders, widget.metric || 'totalAmount', widget.aggregation || 'sum');
  return (
    <div className="flex flex-col justify-center h-full text-center px-2">
      <p className="text-2xl md:text-3xl font-bold text-foreground mb-1">
        {formatValue(value, widget.dataFormat, widget.decimalPrecision)}
      </p>
      {widget.description && (
        <p className="text-xs md:text-sm text-muted-foreground leading-tight">
          {widget.description}
        </p>
      )}
    </div>
  );
}

function BarContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const data = useMemo(() => groupData(orders, widget.xAxis || 'product', widget.yAxis || 'totalAmount'), [orders, widget.xAxis, widget.yAxis]);
  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={180}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10 }}
          angle={-45}
          textAnchor="end"
          height={60}
          interval={0}
        />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip />
        <Bar dataKey="value" fill={widget.chartColor || '#6366F1'} radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function LineContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const data = useMemo(() => groupData(orders, widget.xAxis || 'createdAt', widget.yAxis || 'totalAmount'), [orders, widget.xAxis, widget.yAxis]);
  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={180}>
      <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke={widget.chartColor || '#6366F1'} strokeWidth={2} dot={{ r: 2 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function PieContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const data = useMemo(() => groupData(orders, widget.chartData || 'product', 'totalAmount'), [orders, widget.chartData]);
  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={180}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="45%"
          outerRadius={60}
          label={({ name, percent }) => percent > 0.05 ? `${name.split(' ')[0]}` : ''}
          labelLine={false}
        >
          {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
        </Pie>
        {widget.showLegend && (
          <Legend
            wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }}
            iconType="circle"
          />
        )}
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

function AreaContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const data = useMemo(() => groupData(orders, widget.xAxis || 'createdAt', widget.yAxis || 'totalAmount'), [orders, widget.xAxis, widget.yAxis]);
  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={180}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip />
        <Area type="monotone" dataKey="value" stroke={widget.chartColor || '#6366F1'} fill={widget.chartColor || '#6366F1'} fillOpacity={0.1} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function ScatterContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const data = useMemo(() => orders.map(o => ({
    x: Number((o as any)[widget.xAxis || 'quantity']) || 0,
    y: Number((o as any)[widget.yAxis || 'totalAmount']) || 0,
  })), [orders, widget.xAxis, widget.yAxis]);
  return (
    <ResponsiveContainer width="100%" height="100%" minHeight={180}>
      <ScatterChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
        <XAxis dataKey="x" tick={{ fontSize: 10 }} />
        <YAxis dataKey="y" tick={{ fontSize: 10 }} />
        <Tooltip />
        <Scatter data={data} fill={widget.chartColor || '#6366F1'} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function TableContent({ widget, orders }: { widget: WidgetConfig; orders: Order[] }) {
  const columns = widget.columns || ['firstName', 'lastName', 'product', 'totalAmount', 'status'];
  const [page, setPage] = useState(0);
  const pageSize = 3; // Smaller page size for mobile
  const paginated = widget.pagination ? orders.slice(page * pageSize, (page + 1) * pageSize) : orders;
  const totalPages = Math.ceil(orders.length / pageSize);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto">
        <div className="text-xs md:text-sm">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(col => (
                  <TableHead
                    key={col}
                    style={{ backgroundColor: widget.headerBgColor || '#6366F1', color: 'white' }}
                    className="text-xs font-semibold px-2 py-1"
                  >
                    {ORDER_FIELDS.find(f => f.key === col)?.label || col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map(order => (
                <TableRow key={order.id} className="hover:bg-muted/30">
                  {columns.map(col => (
                    <TableCell key={col} className="text-xs px-2 py-1 max-w-0 truncate">
                      {col === 'totalAmount'
                        ? `₹${order.totalAmount.toFixed(0)}`
                        : col === 'firstName'
                        ? `${String((order as any)[col] || '')} ${String((order as any)['lastName'] || '')}`.trim()
                        : String((order as any)[col] || '')
                      }
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      {widget.pagination && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-2 pt-2 border-t">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
            className="text-xs px-2 py-1 text-primary disabled:text-muted-foreground hover:bg-muted rounded touch-manipulation"
          >
            Prev
          </button>
          <span className="text-xs text-muted-foreground px-2">{page + 1}/{totalPages}</span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
            className="text-xs px-2 py-1 text-primary disabled:text-muted-foreground hover:bg-muted rounded touch-manipulation"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
