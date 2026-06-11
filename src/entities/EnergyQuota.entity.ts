import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type QuotaPeriod = "day" | "month" | "quarter" | "year";
export type QuotaType = "electricity" | "gas" | "heat" | "water" | "carbon";

@Entity("energy_quotas")
export class EnergyQuota {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  quotaType: QuotaType;

  @Column({
    type: "varchar",
    length: 20,
    default: "month",
  })
  period: QuotaPeriod;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int", nullable: true })
  month: number;

  @Column({ type: "decimal", precision: 15, scale: 4 })
  quotaAmount: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  usedAmount: number;

  @Column({ type: "decimal", precision: 5, scale: 2, default: 80 })
  warningThreshold: number;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
