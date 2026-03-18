import { useState, useCallback } from 'react';
import { Order, WidgetConfig, DashboardLayout } from '@/types';
import { v4 as uuid } from 'uuid';
import { SEED_WIDGETS } from '@/data/seedData';

const ORDERS_KEY = 'dashboard-orders';
const LAYOUT_KEY = 'dashboard-layout';

function loadOrders(): Order[] {
  try {
    const data = localStorage.getItem(ORDERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function saveOrders(orders: Order[]) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function loadLayout(): DashboardLayout {
  try {
    const data = localStorage.getItem(LAYOUT_KEY);
    return data ? JSON.parse(data) : { widgets: SEED_WIDGETS };
  } catch { return { widgets: [] }; }
}

function saveLayout(layout: DashboardLayout) {
  localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(loadOrders);

  const addOrder = useCallback((order: Omit<Order, 'id' | 'createdAt'>) => {
    setOrders(prev => {
      const next = [...prev, { ...order, id: uuid(), createdAt: new Date().toISOString() }];
      saveOrders(next);
      return next;
    });
  }, []);

  const updateOrder = useCallback((id: string, order: Partial<Order>) => {
    setOrders(prev => {
      const next = prev.map(o => o.id === id ? { ...o, ...order } : o);
      saveOrders(next);
      return next;
    });
  }, []);

  const deleteOrder = useCallback((id: string) => {
    setOrders(prev => {
      const next = prev.filter(o => o.id !== id);
      saveOrders(next);
      return next;
    });
  }, []);

  return { orders, addOrder, updateOrder, deleteOrder };
}

export function useDashboardLayout() {
  const [layout, setLayout] = useState<DashboardLayout>(loadLayout);

  const saveConfig = useCallback((widgets: WidgetConfig[]) => {
    const next = { widgets };
    setLayout(next);
    saveLayout(next);
  }, []);

  const addWidget = useCallback((widget: WidgetConfig) => {
    setLayout(prev => {
      const next = { widgets: [...prev.widgets, widget] };
      saveLayout(next);
      return next;
    });
  }, []);

  const updateWidget = useCallback((id: string, updates: Partial<WidgetConfig>) => {
    setLayout(prev => {
      const next = { widgets: prev.widgets.map(w => w.id === id ? { ...w, ...updates } : w) };
      saveLayout(next);
      return next;
    });
  }, []);

  const removeWidget = useCallback((id: string) => {
    setLayout(prev => {
      const next = { widgets: prev.widgets.filter(w => w.id !== id) };
      saveLayout(next);
      return next;
    });
  }, []);

  return { layout, saveConfig, addWidget, updateWidget, removeWidget };
}
