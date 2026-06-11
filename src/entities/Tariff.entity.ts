import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type TariffType = "electricity" | "gas" | "heat" | "water";
export type TariffPeriod = "peak" | "flat" | "valley";

@Entity("tariffs")
export class Tariff {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  tariffType: TariffType;

  @Column({
    type: "varchar",
    length: 20,
    default: "flat",
  })
  period: TariffPeriod;

  @Column({ type: "decimal", precision: 10, scale: 4 })
  price: number;

  @Column({ type: "varchar", length: 10, default: "CNY" })
  currency: string;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  unit: string;

  @Column({ type: "time" })
  startTime: string;

  @Column({ type: "time" })
  endTime: string;

  @Column({ type: "date", nullable: true })
  effectiveDate: Date;

  @Column({ type: "date", nullable: true })
  expiryDate: Date;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
