import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

export type CarbonSourceType = "electricity" | "gas" | "heat" | "water" | "scope2";
export type CarbonScope = "scope1" | "scope2" | "scope3";

@Entity("carbon_data")
@Index(["enterpriseId", "recordDate"])
export class CarbonData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ type: "date" })
  recordDate: Date;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  sourceType: CarbonSourceType;

  @Column({
    type: "varchar",
    length: 20,
    default: "scope2",
  })
  scope: CarbonScope;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  energyConsumption: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  energyUnit: string;

  @Column({ type: "decimal", precision: 15, scale: 6 })
  emissionFactor: number;

  @Column({ type: "decimal", precision: 15, scale: 4 })
  carbonEmission: number;

  @Column({ type: "varchar", length: 10, default: "kgCO2e" })
  carbonUnit: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("carbon_budgets")
export class CarbonBudget {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  year: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ type: "decimal", precision: 15, scale: 4 })
  totalBudget: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  usedBudget: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  remainingBudget: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 80 })
  warningThreshold: number;

  @Column({ type: "varchar", length: 10, default: "tCO2e" })
  unit: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
