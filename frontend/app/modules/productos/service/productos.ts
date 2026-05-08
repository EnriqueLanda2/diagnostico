export type Producto = {
  id: number;
  nombre: string;
  precio: number;
  descripcion: string;
  stock: number;
};

export type ProductoInput = Omit<Producto, "id">;

type ProductosResponse = {
  results?: Producto[];
};

const DEFAULT_API_BASE = "http://localhost:8000";

const JSON_HEADERS = {
  Accept: "application/json",
};

function getApiBase() {
  const envBase = process.env.NEXT_PUBLIC_API_URL;
  if (!envBase) {
    return DEFAULT_API_BASE;
  }

  return envBase.replace(/\/$/, "");
}

async function getErrorMessage(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      const data = (await response.json()) as Record<string, unknown> | string;
      if (typeof data === "string") {
        return data;
      }

      if (data && typeof data === "object") {
        const detail = data.detail;
        if (typeof detail === "string") {
          return detail;
        }

        const firstKey = Object.keys(data)[0];
        if (firstKey) {
          const firstValue = data[firstKey];
          if (typeof firstValue === "string") {
            return `${firstKey}: ${firstValue}`;
          }
          if (Array.isArray(firstValue) && typeof firstValue[0] === "string") {
            return `${firstKey}: ${firstValue[0]}`;
          }
        }
      }
    } catch {
      // Ignore JSON parsing errors and fall back to text.
    }
  }

  try {
    const text = await response.text();
    if (text) {
      return text;
    }
  } catch {
    // Ignore text parsing errors.
  }

  return `Error ${response.status}`;
}

export async function fetchProductos(options?: {
  signal?: AbortSignal;
}): Promise<Producto[]> {
  const base = getApiBase();
  const response = await fetch(`${base}/productos/`, {
    method: "GET",
    cache: "no-store",
    signal: options?.signal,
    headers: JSON_HEADERS,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data = (await response.json()) as ProductosResponse | Producto[];
  if (Array.isArray(data)) {
    return data;
  }

  return data.results ?? [];
}

export async function createProducto(payload: ProductoInput): Promise<Producto> {
  const base = getApiBase();
  const response = await fetch(`${base}/productos/`, {
    method: "POST",
    headers: {
      ...JSON_HEADERS,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return (await response.json()) as Producto;
}

export async function updateProducto(
  id: number,
  payload: ProductoInput,
): Promise<Producto> {
  const base = getApiBase();
  const response = await fetch(`${base}/productos/${id}/`, {
    method: "PUT",
    headers: {
      ...JSON_HEADERS,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return (await response.json()) as Producto;
}

export async function deleteProducto(id: number): Promise<void> {
  const base = getApiBase();
  const response = await fetch(`${base}/productos/${id}/`, {
    method: "DELETE",
    headers: JSON_HEADERS,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }
}
