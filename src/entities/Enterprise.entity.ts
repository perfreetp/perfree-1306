import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export type EnterpriseType = "制造业" | "服务业" | "科技" | "商业" | "其他";
export type EnterpriseScale = "大型" | "中型" | "小型" | "微型";

@Entity("enterprises")
export class Enterprise {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  enterpriseCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ type: "int", default: 1 })
  floorStart: number;

  @Column({ type: "int", default: 1 })
  floorEnd: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  area: number;

  @Column({
    type: "varchar",
    length: 20,
    default: "科技",
  })
  industryType: EnterpriseType;

  @Column({
    type: "varchar",
    length: 20,
    default: "中型",
  })
  scale: EnterpriseScale;

  @Column({ type: "int", default: 0 })
  employeeCount: number;

  @Column({ length: 20, nullable: true })
  contactPerson: string;

  @Column({ length: 20, nullable: true })
  contactPhone: string;

  @Column({ length: 100, nullable: true })
  contactEmail: string;

  @Column({ length: 255, nullable: true })
  businessScope: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
