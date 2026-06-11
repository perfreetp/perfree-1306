import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type DeviceType = "air_conditioner" | "lighting" | "elevator" | "pump" | "motor" | "chiller" | "boiler" | "other";
export type DeviceStatus = "running" | "stopped" | "standby" | "fault" | "maintenance";

@Entity("devices")
export class Device {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  deviceCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: "varchar",
    length: 30,
    default: "other",
  })
  deviceType: DeviceType;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ type: "int", nullable: true })
  floor: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  location: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  ratedPower: number;

  @Column({ type: "varchar", length: 10, default: "kW" })
  powerUnit: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "stopped",
  })
  status: DeviceStatus;

  @Column({ type: "datetime", nullable: true })
  lastStatusChange: Date;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  totalRunHours: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  manufacturer: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  model: string;

  @Column({ type: "date", nullable: true })
  installDate: Date;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("device_status_logs")
export class DeviceStatusLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  deviceId: number;

  @Column({
    type: "varchar",
    length: 20,
  })
  previousStatus: DeviceStatus;

  @Column({
    type: "varchar",
    length: 20,
  })
  newStatus: DeviceStatus;

  @Column({ type: "datetime" })
  changeTime: Date;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  runDuration: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  energyConsumption: number;

  @Column({ nullable: true })
  operatorId: number;

  @Column({ type: "text", nullable: true })
  reason: string;

  @Column({ type: "text", nullable: true })
  remarks: string;

  @CreateDateColumn()
  createdAt: Date;
}
