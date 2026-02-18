import { Router } from "express";
import { Op } from "sequelize";
import { requireAuth } from "../middleware/auth";
import { House, User } from "../models";
import { requireFields } from "../utils/validation";

const router = Router();

type CreateHouseBody = {
  address?: string;
  price?: number | string;
  status?: "disponible" | "vendido";
  sellerId?: number | string;
};

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = req.body as CreateHouseBody;

    const missing = requireFields(body ?? {}, ["address", "price", "sellerId"]);
    if (missing.length) return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}` });

    const seller = await User.findByPk(Number(body.sellerId));
    if (!seller) return res.status(400).json({ message: "sellerId must reference an existing user" });

    const numericPrice = Number(body.price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return res.status(400).json({ message: "price must be a positive number" });

    const created = await House.create({
      address: String(body.address).trim(),
      price: numericPrice as any,
      status: body.status === "vendido" ? "vendido" : "disponible",
      sellerId: Number(body.sellerId)
    });

    const full = await House.findByPk(created.id, { include: [{ model: User, as: "seller", attributes: ["id", "name", "email"] }] });
    res.status(201).json(full);
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { status, q, minPrice, maxPrice } = req.query as {
      status?: string;
      q?: string;
      minPrice?: string;
      maxPrice?: string;
    };

    const where: any = {};

    if (status === "vendido" || status === "disponible") where.status = status;

    if (q && q.trim()) where.address = { [Op.iLike]: `%${q.trim()}%` };

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice && minPrice.trim()) where.price[Op.gte] = Number(minPrice);
      if (maxPrice && maxPrice.trim()) where.price[Op.lte] = Number(maxPrice);
    }

    const houses = await House.findAll({
      where,
      include: [{ model: User, as: "seller", attributes: ["id", "name", "email"] }],
      order: [["id", "DESC"]]
    });

    res.json(houses);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const house = await House.findByPk(id, { include: [{ model: User, as: "seller", attributes: ["id", "name", "email"] }] });
    if (!house) return res.status(404).json({ message: "House not found" });
    res.json(house);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const house = await House.findByPk(id);
    if (!house) return res.status(404).json({ message: "House not found" });

    const { address, price, status, sellerId } = req.body as Partial<CreateHouseBody>;

    if (address !== undefined) house.address = String(address).trim();

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) return res.status(400).json({ message: "price must be a positive number" });
      (house as any).price = numericPrice;
    }

    if (status !== undefined) {
      if (status !== "vendido" && status !== "disponible") return res.status(400).json({ message: "status must be 'vendido' or 'disponible'" });
      house.status = status;
    }

    if (sellerId !== undefined) {
      const seller = await User.findByPk(Number(sellerId));
      if (!seller) return res.status(400).json({ message: "sellerId must reference an existing user" });
      house.sellerId = Number(sellerId);
    }

    await house.save();

    const updated = await House.findByPk(house.id, { include: [{ model: User, as: "seller", attributes: ["id", "name", "email"] }] });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const house = await House.findByPk(id);
    if (!house) return res.status(404).json({ message: "House not found" });
    await house.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
