import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, humanizeError } from "../services/api";
import { useAuth } from "../state/auth";
import { Card } from "../components/Card";
import { Field } from "../components/Field";
import { Alert } from "../components/Alert";
import { useAsync } from "../hooks/useAsync";

export function LoginPage() {
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { run, loading, error, setError } = useAsync(api.login);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const data = await run({ email, password });
    signIn(data);
    nav("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Card>
          <h1 className="text-xl font-semibold">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-slate-600">Accede para gestionar usuarios y ventas de inmuebles.</p>

          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            {error ? <Alert>{humanizeError(error)}</Alert> : null}

            <Field label="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="demo@demo.com" />
            <Field label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" />

            <button disabled={loading} className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-60">
              {loading ? "Ingresando..." : "Ingresar"}
            </button>

            <div className="text-sm text-slate-600">
              ¿No tienes cuenta?{" "}
              <Link className="text-slate-900 underline" to="/register">
                Registrarse
              </Link>
            </div>
          </form>

          <div className="mt-4 rounded-lg border bg-slate-50 p-3 text-xs text-slate-700">
            <div className="font-semibold">Consejo</div>
            <div>Si ejecutaste el seed del backend:</div>
            <div className="mt-1">demo@demo.com / Demo1234!</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
