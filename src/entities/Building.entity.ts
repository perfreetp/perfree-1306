import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Enterprise } from "./Enterprise.entity";

export type BuildingZone = "A区" | "B区" | "C区" | "D区" | "E区";

@Entity("buildings")
export class Building {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  buildingCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "A区",
  })
  zone: BuildingZone;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  totalArea: number;

  @Column({ type: "int", default: 0 })
  floors: number;

  @Column({ length: 200, nullable: true })
  address: string;

  @Column({ type: "decimal", precision: 10, scale: 6, nullable: true })
  longitude: number;

  @Column({ type: "decimal", precision: 10, scale: 6, nullable: true })
  latitude: number;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
