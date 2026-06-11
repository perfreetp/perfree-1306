import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type SuggestionCategory = "lighting" | "hvac" | "equipment" | "process" | "management" | "renewable";
export type SuggestionPriority = "high" | "medium" | "low";
export type SuggestionStatus = "pending" | "in_progress" | "completed" | "rejected";

@Entity("energy_suggestions")
export class EnergySuggestion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "varchar",
    length: 30,
    default: "equipment",
  })
  category: SuggestionCategory;

  @Column({
    type: "varchar",
    length: 20,
    default: "medium",
  })
  priority: SuggestionPriority;

  @Column({
    type: "varchar",
    length: 20,
    default: "pending",
  })
  status: SuggestionStatus;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  deviceId: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: "text" })
  description: string;

  @Column({ type: "text", nullable: true })
  implementationSteps: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  estimatedSavingsPercent: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  estimatedSavingsAmount: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  savingsUnit: string;

  @Column({ type: "decimal", precision: 12, scale: 2, nullable: true })
  implementationCost: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  paybackPeriodMonths: number;

  @Column({ nullable: true })
  assignedTo: number;

  @Column({ type: "date", nullable: true })
  targetDate: Date;

  @Column({ type: "date", nullable: true })
  completedDate: Date;

  @Column({ type: "text", nullable: true })
  resultNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
