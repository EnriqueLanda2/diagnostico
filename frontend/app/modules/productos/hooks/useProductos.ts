"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchProductos, type Producto } from "../service/productos";

type UseProductosState = {
  productos: Producto[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  addProducto: (producto: Producto) => void;
  replaceProducto: (producto: Producto) => void;
  removeProducto: (id: number) => void;
};

export function useProductos(): UseProductosState {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchProductos({ signal });
      setProductos(items);
    } catch (err) {
      if (signal?.aborted) {
        return;
      }

      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const addProducto = useCallback((producto: Producto) => {
    setProductos((items) => [...items, producto]);
  }, []);

  const replaceProducto = useCallback((producto: Producto) => {
    setProductos((items) =>
      items.map((item) => (item.id === producto.id ? producto : item)),
    );
  }, []);

  const removeProducto = useCallback((id: number) => {
    setProductos((items) => items.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    return () => controller.abort();
  }, [refresh]);

  return {
    productos,
    loading,
    error,
    refresh: () => refresh(),
    addProducto,
    replaceProducto,
    removeProducto,
  };
}
