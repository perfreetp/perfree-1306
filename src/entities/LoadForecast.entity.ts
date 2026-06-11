import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

export type ForecastHorizon = "1h" | "24h" | "7d" | "30d";
export type ForecastMethod = "linear_regression" | "time_series" | "machine_learning" | "moving_average";

@Entity("load_forecasts")
@Index(["forecastDate", "horizon", "enterpriseId"])
export class LoadForecast {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  buildingId: number;

  @Column({ nullable: true })
  enterpriseId: number;

  @Column({ nullable: true })
  meterId: number;

  @Column({ type: "date" })
  forecastDate: Date;

  @Column({ type: "time" })
  forecastTime: string;

  @Column({
    type: "varchar",
    length: 10,
    default: "24h",
  })
  horizon: ForecastHorizon;

  @Column({
    type: "varchar",
    length: 30,
    default: "time_series",
  })
  method: ForecastMethod;

  @Column({ type: "decimal", precision: 15, scale: 4 })
  predictedValue: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  lowerBound: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  upperBound: number;

  @Column({ type: "decimal", precision: 15, scale: 4, nullable: true })
  actualValue: number;

  @Column({ type: "decimal", precision: 10, scale: 4, nullable: true })
  accuracy: number;

  @Column({ type: "varchar", length: 10, default: "kWh" })
  unit: string;

  @CreateDateColumn()
  createdAt: Date;
}
