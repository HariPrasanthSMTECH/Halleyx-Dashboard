import { useState, useMemo } from 'react';
import { useOrders } from '@/store/useStore';
import { Order, COUNTRIES, PRODUCTS, STATUSES, CREATED_BY } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Plus, Pencil, Trash2, CalendarIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

type FormData = Omit<Order, 'id' | 'createdAt' | 'totalAmount'>;

const emptyForm: FormData = {
  firstName: '', lastName: '', email: '', phone: '',
  streetAddress: '', city: '', state: '', postalCode: '', country: '',
  product: '', quantity: 1, unitPrice: 0, status: '', createdBy: '',
};

export default function Orders() {
  const { orders, addOrder, updateOrder, deleteOrder } = useOrders();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const d = new Date(o.createdAt);
      if (startDate && d < startDate) return false;
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [orders, startDate, endDate]);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setErrors({}); setShowForm(true); };
  const openEdit = (order: Order) => {
    setForm({ ...order });
    setEditId(order.id);
    setErrors({});
    setShowForm(true);
  };

  const setField = (key: string, value: string | number) => {
    setForm(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'product') {
        const p = PRODUCTS.find(p => p.name === value);
        if (p) { next.unitPrice = p.price; }
      }
      return next;
    });
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validate = (): boolean => {
    const required: (keyof FormData)[] = ['firstName', 'lastName', 'email', 'phone', 'streetAddress', 'city', 'state', 'postalCode', 'country', 'product', 'status', 'createdBy'];
    const errs: Record<string, string> = {};
    required.forEach(k => {
      if (!form[k] || (typeof form[k] === 'string' && !(form[k] as string).trim())) {
        errs[k] = 'Please fill the field';
      }
    });
    if (form.quantity < 1) errs.quantity = 'Please fill the field';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const totalAmount = form.quantity * form.unitPrice;
    if (editId) {
      updateOrder(editId, { ...form, totalAmount });
      toast.success('Order updated');
    } else {
      addOrder({ ...form, totalAmount });
      toast.success('Order created');
    }
    setShowForm(false);
  };

  const statusColor = (s: string) => {
    switch (s) {
      case 'Completed': return 'bg-success/10 text-success border-success/20';
      case 'In Progress': return 'bg-primary/10 text-primary border-primary/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const totalAmount = form.quantity * form.unitPrice;
  const clearDates = () => { setStartDate(undefined); setEndDate(undefined); };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Customer Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">{filteredOrders.length} orders{(startDate || endDate) ? ' (filtered)' : ''}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Create Order
        </Button>
      </div>

      {/* Date Range Filter */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("w-[160px] justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
              <CalendarIcon className="w-4 h-4 mr-2" />
              {startDate ? format(startDate, 'PP') : 'Start Date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
        <span className="text-sm text-muted-foreground">to</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={cn("w-[160px] justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
              <CalendarIcon className="w-4 h-4 mr-2" />
              {endDate ? format(endDate, 'PP') : 'End Date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus className="p-3 pointer-events-auto" />
          </PopoverContent>
        </Popover>
        {(startDate || endDate) && (
          <Button variant="ghost" size="sm" onClick={clearDates} className="text-muted-foreground">
            <X className="w-4 h-4 mr-1" /> Clear
          </Button>
        )}
      </div>

      <div className="widget-card p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Customer</TableHead>
              <TableHead className="font-semibold">Product</TableHead>
              <TableHead className="font-semibold">Qty</TableHead>
              <TableHead className="font-semibold">Total</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Created By</TableHead>
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                  No orders yet. Create your first order to get started.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map(order => (
                <TableRow key={order.id} className="hover:bg-muted/30 transition-colors duration-150">
                  <TableCell>
                    <div className="font-medium text-foreground">{order.firstName} {order.lastName}</div>
                    <div className="text-xs text-muted-foreground">{order.email}</div>
                  </TableCell>
                  <TableCell className="text-sm">{order.product}</TableCell>
                  <TableCell className="text-sm">{order.quantity}</TableCell>
                  <TableCell className="text-sm font-medium">₹{order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColor(order.status)}>{order.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{order.createdBy}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(order.createdAt), 'PP')}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(order)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(order.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit Order' : 'Create Order'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Customer Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="First Name" value={form.firstName} error={errors.firstName} onChange={v => setField('firstName', v)} />
                <FormField label="Last Name" value={form.lastName} error={errors.lastName} onChange={v => setField('lastName', v)} />
                <FormField label="Email" value={form.email} error={errors.email} onChange={v => setField('email', v)} />
                <FormField label="Phone" value={form.phone} error={errors.phone} onChange={v => setField('phone', v)} />
                <FormField label="Street Address" value={form.streetAddress} error={errors.streetAddress} onChange={v => setField('streetAddress', v)} className="col-span-2" />
                <FormField label="City" value={form.city} error={errors.city} onChange={v => setField('city', v)} />
                <FormField label="State / Province" value={form.state} error={errors.state} onChange={v => setField('state', v)} />
                <FormField label="Postal Code" value={form.postalCode} error={errors.postalCode} onChange={v => setField('postalCode', v)} />
                <div>
                  <Label className="text-sm font-medium">Country</Label>
                  <Select value={form.country} onValueChange={v => setField('country', v)}>
                    <SelectTrigger className={errors.country ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.country && <p className="text-xs text-destructive mt-1">{errors.country}</p>}
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Order Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Product</Label>
                  <Select value={form.product} onValueChange={v => setField('product', v)}>
                    <SelectTrigger className={errors.product ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCTS.map(p => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.product && <p className="text-xs text-destructive mt-1">{errors.product}</p>}
                </div>
                <FormField label="Quantity" value={String(form.quantity)} error={errors.quantity} onChange={v => setField('quantity', Math.max(1, parseInt(v) || 1))} type="number" />
                <FormField label="Unit Price" value={String(form.unitPrice)} error={errors.unitPrice} onChange={v => setField('unitPrice', parseFloat(v) || 0)} type="number" />
                <div>
                  <Label className="text-sm font-medium">Total Amount</Label>
                  <Input value={`₹${totalAmount.toFixed(2)}`} disabled className="bg-muted" />
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Select value={form.status} onValueChange={v => setField('status', v)}>
                    <SelectTrigger className={errors.status ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.status && <p className="text-xs text-destructive mt-1">{errors.status}</p>}
                </div>
                <div>
                  <Label className="text-sm font-medium">Created By</Label>
                  <Select value={form.createdBy} onValueChange={v => setField('createdBy', v)}>
                    <SelectTrigger className={errors.createdBy ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select creator" />
                    </SelectTrigger>
                    <SelectContent>
                      {CREATED_BY.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {errors.createdBy && <p className="text-xs text-destructive mt-1">{errors.createdBy}</p>}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleSubmit}>{editId ? 'Update Order' : 'Create Order'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this order? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteId) { deleteOrder(deleteId); toast.success('Order deleted'); setDeleteId(null); } }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FormField({ label, value, error, onChange, type = 'text', className = '' }: {
  label: string; value: string; error?: string; onChange: (v: string) => void; type?: string; className?: string;
}) {
  return (
    <div className={className}>
      <Label className="text-sm font-medium">{label}</Label>
      <Input type={type} value={value} onChange={e => onChange(e.target.value)} className={error ? 'border-destructive' : ''} />
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}
