import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type BillType = "electricity" | "gas" | "heat" | "water" | "comprehensive";
export type BillStatus = "unpaid" | "partial" | "paid" | "overdue" | "cancelled";
export type BillPeriod = "monthly" | "quarterly" | "yearly";

@Entity("bills")
export class Bill {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  billNo: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "electricity",
  })
  billType: BillType;

  @Column({
    type: "varchar",
    length: 20,
    default: "monthly",
  })
  period: BillPeriod;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ type: "date", nullable: true })
  startDate: Date;

  @Column({ type: "date", nullable: true })
  endDate: Date;

  @Column({ type: "date", nullable: true })
  dueDate: Date;

  @Column({ type: "date", nullable: true })
  paidDate: Date;

  @Column({
    type: "varchar",
    length: 20,
    default: "unpaid",
  })
  status: BillStatus;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  peakConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  flatConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  valleyConsumption: number;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  totalConsumption: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  unit: string;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  peakAmount: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  flatAmount: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  valleyAmount: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  basicFee: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  demandFee: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  adjustmentFee: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  carbonFee: number;

  @Column({ type: "varchar", length: 10, default: "CNY" })
  currency: string;

  @Column({ type: "text", nullable: true })
  remarks: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity("bill_items")
export class BillItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  billId: number;

  @Column({ nullable: true })
  meterId: number;

  @Column({ length: 100 })
  itemName: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  tariffPeriod: string;

  @Column({ type: "decimal", precision: 15, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  unit: string;

  @Column({ type: "decimal", precision: 10, scale: 4 })
  unitPrice: number;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  amount: number;

  @Column({ type: "text", nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;
}
