import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { sequelize } from "../src/lib/sequelize";
import { User } from "../src/models/User";
import { House } from "../src/models/House";

dotenv.config();

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });

  const demoPass = await bcrypt.hash("Demo1234!", 10);
  const demo = await User.create({
    name: "Demo Seller",
    email: "demo@demo.com",
    password: demoPass,
    isActive: true
  });

  const u2 = await User.create({
    name: "María Pérez",
    email: "maria@example.com",
    password: await bcrypt.hash("Demo1234!", 10),
    isActive: true
  });

  await House.bulkCreate([
    { address: "Calle 123, Madrid", price: 120000 as any, status: "disponible", sellerId: demo.id },
    { address: "Av. Siempre Viva 742, Barcelona", price: 220000 as any, status: "vendido", sellerId: demo.id },
    { address: "Rua Augusta 10, Lisboa", price: 180000 as any, status: "disponible", sellerId: u2.id }
  ]);

  console.log("✅ Seed completed.");
  console.log("Login demo => email: demo@demo.com | password: Demo1234!");
  await sequelize.close();
}

seed().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
