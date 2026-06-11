import { Entity, PrimaryGeneratedColumn, Column, Index, CreateDateColumn } from "typeorm";

export type EnergyType = "electricity" | "gas" | "heat" | "water";
export type DataGranularity = "minute" | "hour" | "day" | "month";

@Entity("energy_data")
@Index(["meterId", "timestamp"], { unique: true })
export class EnergyData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  meterId: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  energyType: EnergyType;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column()
  timestamp: Date;

  @Column({
    type: "varchar",
    length: 20,
    default: "hour",
  })
  granularity: DataGranularity;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  consumption: number;

  @Column({ type: "decimal", precision: 10, scale: 4, default: 0 })
  power: number;

  @Column({ type: "decimal", precision: 10, scale: 4, nullable: true })
  voltage: number;

  @Column({ type: "decimal", precision: 10, scale: 4, nullable: true })
  current: number;

  @Column({ type: "decimal", precision: 10, scale: 4, nullable: true })
  powerFactor: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  cumulative: number;

  @Column({ default: false })
  isEstimated: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
