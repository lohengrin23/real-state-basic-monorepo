import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, humanizeError } from "../services/api";
import { Card } from "../components/Card";
import { Field } from "../components/Field";
import { Alert } from "../components/Alert";
import { useAsync } from "../hooks/useAsync";

export function RegisterPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { run, loading, error, setError } = useAsync(api.register);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    await run({ name, email, password });
    nav("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Card>
          <h1 className="text-xl font-semibold">Registro</h1>
          <p className="mt-1 text-sm text-slate-600">Crea un usuario para acceder al sistema.</p>

          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            {error ? <Alert>{humanizeError(error)}</Alert> : null}

            <Field label="Nombre" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" />
            <Field label="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" />
            <Field label="Contraseña (mín 8)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" />

            <button disabled={loading} className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60">
              {loading ? "Creando..." : "Crear cuenta"}
            </button>

            <div className="text-sm text-slate-600">
              ¿Ya tienes cuenta?{" "}
              <Link className="text-slate-900 underline" to="/login">
                Iniciar sesión
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
