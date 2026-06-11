import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type AnomalyType = "over_consumption" | "abnormal_pattern" | "meter_fault" | "leakage" | "voltage_abnormal" | "power_factor_low";
export type AnomalySeverity = "low" | "medium" | "high" | "critical";
export type AnomalyStatus = "detected" | "acknowledged" | "processing" | "resolved" | "false_alarm";

@Entity("energy_anomalies")
export class EnergyAnomaly {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "varchar",
    length: 30,
    default: "over_consumption",
  })
  anomalyType: AnomalyType;

  @Column({
    type: "varchar",
    length: 20,
    default: "medium",
  })
  severity: AnomalySeverity;

  @Column({
    type: "varchar",
    length: 20,
    default: "detected",
  })
  status: AnomalyStatus;

  @Column({ nullable: true })
  meterId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ type: "datetime" })
  detectedAt: Date;

  @Column({ type: "datetime", nullable: true })
  resolvedAt: Date;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  expectedValue: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  actualValue: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  deviationPercent: number;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "text", nullable: true })
  analysis: string;

  @Column({ type: "text", nullable: true })
  suggestion: string;

  @Column({ nullable: true })
  handledBy: number;

  @Column({ type: "text", nullable: true })
  handlingNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
