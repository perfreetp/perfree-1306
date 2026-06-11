import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

export type ReportType = "monthly" | "quarterly" | "yearly" | "custom";
export type ReportStatus = "draft" | "published" | "archived";

@Entity("monthly_reports")
@Index(["enterpriseId", "year", "month"], { unique: true })
export class MonthlyReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "monthly",
  })
  reportType: ReportType;

  @Column({
    type: "varchar",
    length: 20,
    default: "draft",
  })
  status: ReportStatus;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  electricityConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  gasConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  heatConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  waterConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  totalEnergyConsumption: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  energyUnit: string;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  totalCost: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  carbonEmission: number;

  @Column({ type: "varchar", length: 10, default: "kgCO2e" })
  carbonUnit: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  elecMomChange: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  elecYoyChange: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  carbonMomChange: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  carbonYoyChange: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  unitAreaEnergy: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  unitOutputEnergy: number;

  @Column({ type: "int", default: 0 })
  anomalyCount: number;

  @Column({ type: "int", default: 0 })
  suggestionCount: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  peakLoad: number;

  @Column({ type: "datetime", nullable: true })
  peakLoadTime: Date;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  averageLoad: number;

  @Column({ type: "text", nullable: true })
  energyAnalysis: string;

  @Column({ type: "text", nullable: true })
  carbonAnalysis: string;

  @Column({ type: "text", nullable: true })
  costAnalysis: string;

  @Column({ type: "text", nullable: true })
  recommendations: string;

  @Column({ nullable: true })
  generatedBy: number;

  @Column({ type: "datetime", nullable: true })
  publishedAt: Date;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
