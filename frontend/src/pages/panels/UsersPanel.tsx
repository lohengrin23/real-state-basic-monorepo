import React, { useEffect, useMemo, useState } from "react";
import { api, humanizeError } from "../../services/api";
import { Card } from "../../components/Card";
import { Field } from "../../components/Field";
import { Alert } from "../../components/Alert";
import { useAsync } from "../../hooks/useAsync";
import type { UserDto } from "../../types";

export function UsersPanel() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [filter, setFilter] = useState("");
  const { run: loadUsers, loading, error, setError } = useAsync(api.listUsers);

  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPass, setAddPass] = useState("");
  const { run: registerUser, loading: adding, error: addError, setError: setAddError } = useAsync(api.register);

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refresh() {
    setError(null);
    const data = await loadUsers();
    setUsers(data);
  }

  async function onDelete(id: number) {
    if (!confirm("¿Eliminar usuario?")) return;
    await api.deleteUser(id);
    await refresh();
  }

  async function onToggleActive(u: UserDto) {
    await api.updateUser(u.id, { isActive: !u.isActive });
    await refresh();
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    await registerUser({ name: addName, email: addEmail, password: addPass });
    setAddName("");
    setAddEmail("");
    setAddPass("");
    await refresh();
  }

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, filter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card>
        <div className="text-sm font-semibold">AddUser</div>
        <p className="mt-1 text-xs text-slate-600">Crea usuarios adicionales (usa /auth/register).</p>

        <form className="mt-3 space-y-3" onSubmit={onAdd}>
          {addError ? <Alert>{humanizeError(addError)}</Alert> : null}
          <Field label="Nombre" value={addName} onChange={(e) => setAddName(e.target.value)} />
          <Field label="Email" type="email" value={addEmail} onChange={(e) => setAddEmail(e.target.value)} />
          <Field label="Contraseña" type="password" value={addPass} onChange={(e) => setAddPass(e.target.value)} />
          <button disabled={adding} className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60">
            {adding ? "Creando..." : "Agregar"}
          </button>
        </form>
      </Card>

      <div className="lg:col-span-2 space-y-3">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">UserList</div>
              <div className="text-xs text-slate-600">{users.length} usuarios</div>
            </div>
            <div className="w-full max-w-xs">
              <Field label="Buscar" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="nombre o email" />
            </div>
          </div>

          {error ? (
            <div className="mt-3">
              <Alert>{humanizeError(error)}</Alert>
            </div>
          ) : null}

          <div className="mt-3 divide-y">
            {loading ? <div className="py-3 text-sm text-slate-600">Cargando...</div> : null}
            {!loading && shown.length === 0 ? <div className="py-3 text-sm text-slate-600">Sin resultados</div> : null}
            {shown.map((u) => (
              <UserItem key={u.id} user={u} onDelete={() => void onDelete(u.id)} onToggleActive={() => void onToggleActive(u)} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function UserItem({
  user,
  onDelete,
  onToggleActive
}: {
  user: UserDto;
  onDelete: () => void;
  onToggleActive: () => void;
}) {
  return (
    <div className="py-3 flex items-center justify-between gap-3">
      <div>
        <div className="text-sm font-medium">{user.name}</div>
        <div className="text-xs text-slate-600">{user.email}</div>
        <div className="text-xs text-slate-500">Activo: {user.isActive ? "sí" : "no"}</div>
      </div>
      <div className="flex gap-2">
        <button onClick={onToggleActive} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
          {user.isActive ? "Desactivar" : "Activar"}
        </button>
        <button onClick={onDelete} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 hover:bg-rose-100">
          Eliminar
        </button>
      </div>
    </div>
  );
}
