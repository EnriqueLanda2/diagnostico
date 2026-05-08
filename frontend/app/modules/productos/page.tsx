"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useProductos } from "./hooks/useProductos";
import {
	createProducto,
	deleteProducto,
	updateProducto,
	type Producto,
	type ProductoInput,
} from "./service/productos";

type FormState = {
	nombre: string;
	precio: string;
	descripcion: string;
	stock: string;
};

const initialFormState: FormState = {
	nombre: "",
	precio: "",
	descripcion: "",
	stock: "",
};

function toFormState(producto: Producto): FormState {
	return {
		nombre: producto.nombre,
		precio: String(producto.precio),
		descripcion: producto.descripcion,
		stock: String(producto.stock),
	};
}

function buildPayload(state: FormState): {
	payload: ProductoInput | null;
	error: string | null;
} {
	const nombre = state.nombre.trim();
	const descripcion = state.descripcion.trim();
	const precio = Number(state.precio);
	const stock = Number(state.stock);

	if (!nombre) {
		return { payload: null, error: "El nombre es obligatorio." };
	}

	if (!descripcion) {
		return { payload: null, error: "La descripcion es obligatoria." };
	}

	if (!Number.isFinite(precio) || precio < 0) {
		return {
			payload: null,
			error: "El precio debe ser un numero valido.",
		};
	}

	if (!Number.isInteger(stock) || stock < 0) {
		return {
			payload: null,
			error: "El stock debe ser un numero entero.",
		};
	}

	return {
		payload: {
			nombre,
			descripcion,
			precio,
			stock,
		},
		error: null,
	};
}

export default function ProductosPage() {
	const {
		productos,
		loading,
		error,
		addProducto,
		replaceProducto,
		removeProducto,
	} = useProductos();
	const [formState, setFormState] = useState<FormState>(initialFormState);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [formError, setFormError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [deletingId, setDeletingId] = useState<number | null>(null);

	const isEditing = editingId !== null;
	const precioFormatter = useMemo(
		() =>
			new Intl.NumberFormat("es-CL", {
				minimumFractionDigits: 0,
				maximumFractionDigits: 2,
			}),
		[],
	);

	const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = event.target;
		setFormState((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setFormError(null);
		const { payload, error: payloadError } = buildPayload(formState);

		if (!payload) {
			setFormError(payloadError ?? "Datos invalidos.");
			return;
		}

		setSubmitting(true);
		try {
			if (editingId !== null) {
				const updated = await updateProducto(editingId, payload);
				replaceProducto(updated);
			} else {
				const created = await createProducto(payload);
				addProducto(created);
			}
			setFormState(initialFormState);
			setEditingId(null);
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Error desconocido");
		} finally {
			setSubmitting(false);
		}
	};

	const handleEdit = (producto: Producto) => {
		setEditingId(producto.id);
		setFormState(toFormState(producto));
		setFormError(null);
	};

	const handleCancelEdit = () => {
		setEditingId(null);
		setFormState(initialFormState);
		setFormError(null);
	};

	const handleDelete = async (producto: Producto) => {
		if (!window.confirm(`Eliminar "${producto.nombre}"?`)) {
			return;
		}

		setDeletingId(producto.id);
		setFormError(null);
		try {
			await deleteProducto(producto.id);
			removeProducto(producto.id);
			if (editingId === producto.id) {
				handleCancelEdit();
			}
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Error desconocido");
		} finally {
			setDeletingId(null);
		}
	};

	return (
		<main className="productos-backdrop min-h-screen px-6 py-12 text-slate-900 sm:px-10 lg:px-16">
			<div className="mx-auto flex max-w-6xl flex-col gap-10">
				<header className="fade-up fade-up-1">
					<p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-700">
						Inventario vivo
					</p>
					<h1 className="font-display mt-3 text-4xl sm:text-5xl">
						Productos
					</h1>
					<p className="mt-3 max-w-2xl text-base text-slate-600">
						Crea, edita y elimina productos sin salir de la interfaz.
						 Manten el catalogo al dia y controla precios y stock.
					</p>
				</header>

				<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
					<section className="surface-card fade-up fade-up-2 rounded-3xl p-6 sm:p-8">
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h2 className="font-display text-2xl">
									{isEditing ? "Editar producto" : "Nuevo producto"}
								</h2>
								<p className="mt-2 text-sm text-slate-600">
									Completa la ficha para mantener el inventario actualizado.
								</p>
							</div>
							{isEditing && (
								<button
									type="button"
									onClick={handleCancelEdit}
									className="rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:border-amber-300 hover:text-amber-700"
								>
									Cancelar
								</button>
							)}
						</div>

						<form onSubmit={handleSubmit} className="mt-6 grid gap-4">
							<div className="grid gap-2">
								<label
									htmlFor="nombre"
									className="text-xs font-semibold uppercase tracking-widest text-slate-500"
								>
									Nombre
								</label>
								<input
									id="nombre"
									name="nombre"
									value={formState.nombre}
									onChange={handleChange}
									className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
									placeholder="Ej. Cafe tostado premium"
									required
								/>
							</div>

							<div className="grid gap-2">
								<label
									htmlFor="descripcion"
									className="text-xs font-semibold uppercase tracking-widest text-slate-500"
								>
									Descripcion
								</label>
								<textarea
									id="descripcion"
									name="descripcion"
									value={formState.descripcion}
									onChange={handleChange}
									rows={3}
									className="resize-none rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
									placeholder="Describe el producto en una linea clara."
									required
								/>
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div className="grid gap-2">
									<label
										htmlFor="precio"
										className="text-xs font-semibold uppercase tracking-widest text-slate-500"
									>
										Precio
									</label>
									<input
										id="precio"
										name="precio"
										type="number"
										min={0}
										step="0.01"
										inputMode="decimal"
										value={formState.precio}
										onChange={handleChange}
										className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
										placeholder="0.00"
										required
									/>
								</div>
								<div className="grid gap-2">
									<label
										htmlFor="stock"
										className="text-xs font-semibold uppercase tracking-widest text-slate-500"
									>
										Stock
									</label>
									<input
										id="stock"
										name="stock"
										type="number"
										min={0}
										step="1"
										inputMode="numeric"
										value={formState.stock}
										onChange={handleChange}
										className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
										placeholder="0"
										required
									/>
								</div>
							</div>

							{formError && (
								<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
									{formError}
								</div>
							)}

							<div className="flex flex-wrap items-center gap-3">
								<button
									type="submit"
									disabled={submitting}
									className="rounded-full bg-amber-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-amber-200 transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-70"
								>
									{submitting
										? "Guardando..."
										: isEditing
											? "Actualizar producto"
											: "Crear producto"}
								</button>
								{isEditing && (
									<button
										type="button"
										onClick={handleCancelEdit}
										className="rounded-full border border-slate-200 bg-white/80 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:border-amber-300 hover:text-amber-700"
									>
										Limpiar
									</button>
								)}
							</div>
						</form>
					</section>

					<section className="surface-card fade-up fade-up-3 rounded-3xl p-6 sm:p-8">
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div>
								<h2 className="font-display text-2xl">Listado</h2>
								<p className="mt-2 text-sm text-slate-600">
									{productos.length} productos activos en el catalogo.
								</p>
							</div>
							<span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
								{loading ? "Sincronizando" : "Actualizado"}
							</span>
						</div>

						{error && (
							<div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
								{error}
							</div>
						)}

						{loading && (
							<p className="mt-6 text-sm text-slate-500">
								Cargando productos...
							</p>
						)}

						{!loading && productos.length === 0 && (
							<p className="mt-6 text-sm text-slate-600">
								No hay productos registrados. Crea el primero en el
								 formulario.
							</p>
						)}

						{!loading && productos.length > 0 && (
							<ul className="mt-6 grid gap-4">
								{productos.map((producto) => (
									<li
										key={producto.id}
										className="rounded-2xl border border-white/60 bg-white/70 p-5 shadow-sm"
									>
										<div className="flex flex-wrap items-start justify-between gap-4">
											<div>
												<h3 className="text-lg font-semibold text-slate-900">
													{producto.nombre}
												</h3>
												<p className="text-xs uppercase tracking-[0.25em] text-slate-400">
													ID {producto.id}
												</p>
											</div>
											<div className="flex flex-wrap gap-2">
												<button
													type="button"
													onClick={() => handleEdit(producto)}
													className="rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700 transition hover:border-amber-300 hover:text-amber-700"
												>
													Editar
												</button>
												<button
													type="button"
													onClick={() => handleDelete(producto)}
													disabled={deletingId === producto.id}
													className="rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-rose-700 transition hover:border-rose-300 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-70"
												>
													{deletingId === producto.id
														? "Eliminando..."
														: "Eliminar"}
												</button>
											</div>
										</div>
										<p className="mt-3 text-sm text-slate-600">
											{producto.descripcion}
										</p>
										<div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
											<span>
												Precio ${precioFormatter.format(producto.precio)}
											</span>
											<span>Stock {producto.stock}</span>
										</div>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>
			</div>
		</main>
	);
}
