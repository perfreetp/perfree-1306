import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type DRStatus = "planned" | "published" | "registering" | "executing" | "completed" | "cancelled";
export type DRType = "peak_shaving" | "emergency" | "economic" | "capacity";
export type DRRegistrationStatus = "registered" | "approved" | "rejected" | "participating" | "completed" | "absent";

@Entity("demand_response_events")
export class DemandResponseEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  eventCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "peak_shaving",
  })
  eventType: DRType;

  @Column({
    type: "varchar",
    length: 20,
    default: "planned",
  })
  status: DRStatus;

  @Column({ type: "datetime" })
  startTime: Date;

  @Column({ type: "datetime" })
  endTime: Date;

  @Column({ type: "datetime", nullable: true })
  registerDeadline: Date;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  targetReduction: number;

  @Column({ type: "varchar", length: 10, default: "kW" })
  unit: string;

  @Column({ type: "decimal", precision: 12, scale: 2, nullable: true })
  incentivePerUnit: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  actualReduction: number;

  @Column({ type: "int", default: 0 })
  participantCount: number;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "text", nullable: true })
  requirements: string;

  @Column({ type: "date", nullable: true })
  settleDate: Date;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  totalIncentive: number;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("dr_registrations")
export class DRRegistration {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  eventId: number;

  @Column()
  enterpriseId: number;

  @Column({ nullable: true })
  deviceId: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "registered",
  })
  status: DRRegistrationStatus;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  committedReduction: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  actualReduction: number;

  @Column({ type: "varchar", length: 10, default: "kW" })
  unit: string;

  @Column({ type: "text", nullable: true })
  reductionMeasures: string;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  incentiveAmount: number;

  @Column({ type: "text", nullable: true })
  verificationData: string;

  @Column({ nullable: true })
  approvedBy: number;

  @Column({ type: "datetime", nullable: true })
  approvedAt: Date;

  @Column({ type: "text", nullable: true })
  remarks: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
