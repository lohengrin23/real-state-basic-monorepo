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

  const [editing, setEditing] = useState<UserDto | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const { run: updateUser, loading: updating, error: updateError, setError: setUpdateError } = useAsync(api.updateUser);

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

  function startEdit(u: UserDto) {
    setEditing(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPassword("");
  }

  function cancelEdit() {
    setEditing(null);
    setEditName("");
    setEditEmail("");
    setEditPassword("");
    setUpdateError(null);
  }

  async function onEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setUpdateError(null);
    const payload: Partial<{ name: string; email: string; password: string }> = {
      name: editName,
      email: editEmail
    };
    if (editPassword.trim()) payload.password = editPassword;
    await updateUser(editing.id, payload);
    cancelEdit();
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
        <div className="text-sm font-semibold">Agregar usuario</div>
        <p className="mt-1 text-xs text-slate-600">Crea usuarios adicionales (usa /auth/register).</p>

        <form className="mt-3 space-y-3" onSubmit={onAdd}>
          {addError ? <Alert>{humanizeError(addError)}</Alert> : null}
          <Field label="Nombre" value={addName} onChange={(e) => setAddName(e.target.value)} />
          <Field label="Correo" type="email" value={addEmail} onChange={(e) => setAddEmail(e.target.value)} />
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
              <div className="text-sm font-semibold">Lista de usuarios</div>
              <div className="text-xs text-slate-600">{users.length} usuarios</div>
            </div>
            <div className="w-full max-w-xs">
              <Field label="Buscar" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="nombre o correo" />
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
              <UserItem
                key={u.id}
                user={u}
                onDelete={() => void onDelete(u.id)}
                onToggleActive={() => void onToggleActive(u)}
                onEdit={() => startEdit(u)}
              />
            ))}
          </div>
        </Card>

        {editing ? (
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Editar usuario</div>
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
              <Field label="Nombre" value={editName} onChange={(e) => setEditName(e.target.value)} />
              <Field label="Correo" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
              <Field
                label="Nueva contraseña (opcional)"
                type="password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="********"
              />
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

function UserItem({
  user,
  onDelete,
  onToggleActive,
  onEdit
}: {
  user: UserDto;
  onDelete: () => void;
  onToggleActive: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="py-3 flex items-center justify-between gap-3">
      <div>
        <div className="text-sm font-medium">{user.name}</div>
        <div className="text-xs text-slate-600">{user.email}</div>
        <div className="text-xs text-slate-500">Activo: {user.isActive ? "sí" : "no"}</div>
      </div>
      <div className="flex gap-2">
        <button onClick={onEdit} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
          Editar
        </button>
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
