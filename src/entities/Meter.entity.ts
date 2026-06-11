import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type EnergyType = "electricity" | "gas" | "heat" | "water";
export type MeterStatus = "active" | "inactive" | "maintenance" | "fault";
export type MeterLocationType = "building" | "enterprise" | "floor" | "room" | "device";

@Entity("meters")
export class Meter {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  meterCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  energyType: EnergyType;

  @Column({
    type: "varchar",
    length: 20,
    default: "enterprise",
  })
  locationType: MeterLocationType;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ type: "int", nullable: true })
  floor: number;

  @Column({ nullable: true })
  deviceId: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  roomNumber: string;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  multiplier: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  initialReading: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  currentReading: number;

  @Column({ type: "datetime", nullable: true })
  lastReadTime: Date;

  @Column({
    type: "varchar",
    length: 20,
    default: "active",
  })
  status: MeterStatus;

  @Column({ length: 50, nullable: true })
  manufacturer: string;

  @Column({ length: 50, nullable: true })
  model: string;

  @Column({ type: "date", nullable: true })
  installDate: Date;

  @Column({ length: 255, nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
