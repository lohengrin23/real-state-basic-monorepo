import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Falta o es invalido el encabezado de autorizacion" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { sub: number; email: string; name: string };
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Token invalido o expirado" });
  }
}
