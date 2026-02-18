import { DataTypes, InferAttributes, InferCreationAttributes, Model, CreationOptional } from "sequelize";
import { sequelize } from "../lib/sequelize";
import { User } from "./User";

export type HouseStatus = "disponible" | "vendido";

export class House extends Model<InferAttributes<House>, InferCreationAttributes<House>> {
  declare id: CreationOptional<number>;
  declare address: string;
  declare price: number;
  declare status: CreationOptional<HouseStatus>;
  declare sellerId: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

House.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    address: { type: DataTypes.STRING(250), allowNull: false },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    status: { type: DataTypes.ENUM("disponible", "vendido"), allowNull: false, defaultValue: "disponible" },
    sellerId: { type: DataTypes.INTEGER, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE
  },
  {
    sequelize,
    tableName: "houses",
    timestamps: true
  }
);

// Relations
User.hasMany(House, { foreignKey: "sellerId", as: "houses" });
House.belongsTo(User, { foreignKey: "sellerId", as: "seller" });
