import React, { useEffect, useMemo, useState } from "react";
import { api, humanizeError } from "../../services/api";
import { Card } from "../../components/Card";
import { Field } from "../../components/Field";
import { Select } from "../../components/Select";
import { Alert } from "../../components/Alert";
import { Badge } from "../../components/Badge";
import { useAsync } from "../../hooks/useAsync";
import { formatMoney } from "../../utils/format";
import type { HouseDto, HouseStatus, UserDto } from "../../types";

export function HousesPanel() {
  const [houses, setHouses] = useState<HouseDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);

  // Filters
  const [status, setStatus] = useState<"all" | HouseStatus>("all");
  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Add form
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [addStatus, setAddStatus] = useState<HouseStatus>("disponible");

  // Edit
  const [editing, setEditing] = useState<HouseDto | null>(null);
  const [editAddress, setEditAddress] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editSellerId, setEditSellerId] = useState("");
  const [editStatus, setEditStatus] = useState<HouseStatus>("disponible");

  const { run: loadHouses, loading, error, setError } = useAsync(api.listHouses);
  const { run: loadUsers } = useAsync(api.listUsers);
  const { run: createHouse, loading: creating, error: createError, setError: setCreateError } = useAsync(api.createHouse);
  const { run: updateHouse, loading: updating, error: updateError, setError: setUpdateError } = useAsync(api.updateHouse);

  useEffect(() => {
    void bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function bootstrap() {
    const u = await loadUsers();
    setUsers(u);
    setSellerId(u[0]?.id ? String(u[0].id) : "");
    await refresh("initial");
  }

  async function refresh(_reason?: string) {
    setError(null);
    const params: any = {};
    if (status !== "all") params.status = status;
    if (q.trim()) params.q = q.trim();
    if (minPrice.trim()) params.minPrice = minPrice.trim();
    if (maxPrice.trim()) params.maxPrice = maxPrice.trim();
    const data = await loadHouses(params);
    setHouses(data);
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    await createHouse({ address, price, status: addStatus, sellerId });
    setAddress("");
    setPrice("");
    setAddStatus("disponible");
    await refresh("add");
  }

  function startEdit(h: HouseDto) {
    setEditing(h);
    setEditAddress(h.address);
    setEditPrice(String(h.price));
    setEditSellerId(String(h.sellerId));
    setEditStatus(h.status);
  }

  function cancelEdit() {
    setEditing(null);
    setEditAddress("");
    setEditPrice("");
    setEditSellerId("");
    setEditStatus("disponible");
  }

  async function onEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setUpdateError(null);
    await updateHouse(editing.id, {
      address: editAddress,
      price: editPrice,
      sellerId: editSellerId,
      status: editStatus
    });
    cancelEdit();
    await refresh("edit");
  }

  async function onDelete(id: number) {
    if (!confirm("¿Eliminar venta de inmueble?")) return;
    await api.deleteHouse(id);
    await refresh("delete");
  }

  const totals = useMemo(() => {
    const sold = houses.filter((h) => h.status === "vendido").length;
    const available = houses.filter((h) => h.status === "disponible").length;
    return { sold, available, total: houses.length };
  }, [houses]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card>
        <div className="text-sm font-semibold">Agregar inmueble</div>
        <p className="mt-1 text-xs text-slate-600">Registrar nueva venta de inmueble.</p>

        {createError ? (
          <div className="mt-3">
            <Alert>{humanizeError(createError)}</Alert>
          </div>
        ) : null}

        <form className="mt-3 space-y-3" onSubmit={onAdd}>
          <Field label="Dirección" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Calle 123..." />
          <Field label="Precio" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="120000" />
          <Select label="Estado" value={addStatus} onChange={(e) => setAddStatus(e.target.value as HouseStatus)}>
            <option value="disponible">Disponible</option>
            <option value="vendido">Vendido</option>
          </Select>
          <Select label="Vendedor (ID)" value={sellerId} onChange={(e) => setSellerId(e.target.value)}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </Select>

          <button disabled={creating} className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60">
            {creating ? "Guardando..." : "Registrar venta"}
          </button>
        </form>
      </Card>

      <div className="lg:col-span-2 space-y-3">
        <Card>
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Lista de inmuebles</div>
                <div className="text-xs text-slate-600">
                  Total: {totals.total} · Disponibles: {totals.available} · Vendidos: {totals.sold}
                </div>
              </div>
              <button onClick={() => void refresh("manual")} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
                Refrescar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Select label="Filtrar por estado" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                <option value="all">Todos</option>
                <option value="disponible">Disponible</option>
                <option value="vendido">Vendido</option>
              </Select>
              <Field label="Buscar dirección (q)" value={q} onChange={(e) => setQ(e.target.value)} placeholder="madrid..." />
              <Field label="Precio mín" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0" />
              <Field label="Precio máx" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="999999" />
            </div>

            <div>
              <button onClick={() => void refresh("filters")} className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800">
                Aplicar filtros
              </button>
              <button
                onClick={() => {
                  setStatus("all");
                  setQ("");
                  setMinPrice("");
                  setMaxPrice("");
                }}
                className="ml-2 rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
              >
                Limpiar
              </button>
            </div>
          </div>

          {error ? (
            <div className="mt-3">
              <Alert>{humanizeError(error)}</Alert>
            </div>
          ) : null}
          {loading ? <div className="mt-3 text-sm text-slate-600">Cargando...</div> : null}

          <div className="mt-4 divide-y">
            {!loading && houses.length === 0 ? <div className="py-3 text-sm text-slate-600">No hay inmuebles</div> : null}
            {houses.map((h) => (
              <HouseRow key={h.id} house={h} onDelete={() => void onDelete(h.id)} onEdit={() => startEdit(h)} />
            ))}
          </div>
        </Card>

        {editing ? (
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Editar inmueble</div>
                <div className="text-xs text-slate-600">Editando ID #{editing.id}</div>
              </div>
              <button onClick={cancelEdit} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
                Cancelar
              </button>
            </div>

            {updateError ? (
              <div className="mt-3">
                <Alert>{humanizeError(updateError)}</Alert>
              </div>
            ) : null}

            <form className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={onEditSubmit}>
              <Field label="Dirección" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
              <Field label="Precio" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
              <Select label="Estado" value={editStatus} onChange={(e) => setEditStatus(e.target.value as HouseStatus)}>
                <option value="disponible">Disponible</option>
                <option value="vendido">Vendido</option>
              </Select>
              <Select label="Vendedor (ID)" value={editSellerId} onChange={(e) => setEditSellerId(e.target.value)}>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </Select>

              <div className="md:col-span-2">
                <button disabled={updating} className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60">
                  {updating ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

function HouseRow({ house, onDelete, onEdit }: { house: HouseDto; onDelete: () => void; onEdit: () => void }) {
  return (
    <div className="py-3 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-sm font-medium truncate">{house.address}</div>
          <Badge status={house.status} />
        </div>
        <div className="mt-1 text-xs text-slate-600">
          Precio: <span className="font-medium">{formatMoney(house.price)}</span>
        </div>
        <div className="mt-1 text-xs text-slate-500">
          Vendedor: {house.seller?.name || "—"} <span className="text-slate-400">({house.seller?.email || ""})</span>
        </div>
      </div>

      <div className="flex gap-2 shrink-0">
        <button onClick={onEdit} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
          Editar
        </button>
        <button onClick={onDelete} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 hover:bg-rose-100">
          Eliminar
        </button>
      </div>
    </div>
  );
}
