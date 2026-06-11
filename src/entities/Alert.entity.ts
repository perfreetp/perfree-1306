import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type AlertType = "quota_warning" | "anomaly" | "equipment_fault" | "carbon_warning" | "bill_overdue" | "demand_response" | "system";
export type AlertSeverity = "info" | "warning" | "error" | "critical";
export type AlertStatus = "unread" | "read" | "handled";
export type AlertChannel = "system" | "sms" | "email" | "webhook";

@Entity("alerts")
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "varchar",
    length: 30,
    default: "system",
  })
  alertType: AlertType;

  @Column({
    type: "varchar",
    length: 20,
    default: "info",
  })
  severity: AlertSeverity;

  @Column({
    type: "varchar",
    length: 20,
    default: "unread",
  })
  status: AlertStatus;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  deviceId: number;

  @Column({ nullable: true })
  meterId: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: "text" })
  content: string;

  @Column({ type: "json", nullable: true })
  data: any;

  @Column({ nullable: true })
  relatedId: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  relatedType: string;

  @Column({ type: "datetime", nullable: true })
  readAt: Date;

  @Column({ type: "datetime", nullable: true })
  handledAt: Date;

  @Column({ nullable: true })
  handledBy: number;

  @Column({ type: "text", nullable: true })
  handleNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("alert_subscriptions")
export class AlertSubscription {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({
    type: "varchar",
    length: 30,
  })
  alertType: AlertType;

  @Column({
    type: "varchar",
    length: 20,
    default: "system",
  })
  channel: AlertChannel;

  @Column({ default: true })
  enabled: boolean;

  @Column({ type: "varchar", length: 100, nullable: true })
  targetAddress: string;

  @Column({ type: "json", nullable: true })
  filters: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("alert_notifications")
export class AlertNotification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  alertId: number;

  @Column()
  userId: number;

  @Column({
    type: "varchar",
    length: 20,
  })
  channel: AlertChannel;

  @Column({ type: "varchar", length: 100 })
  targetAddress: string;

  @Column({ type: "boolean", default: false })
  sent: boolean;

  @Column({ type: "datetime", nullable: true })
  sentAt: Date;

  @Column({ type: "text", nullable: true })
  errorMessage: string;

  @Column({ type: "int", default: 0 })
  retryCount: number;

  @CreateDateColumn()
  createdAt: Date;
}
