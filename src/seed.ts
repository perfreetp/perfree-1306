import "reflect-metadata";
import { AppDataSource } from "./config/data-source";
import { User } from "./entities/User.entity";
import { Building } from "./entities/Building.entity";
import { Enterprise } from "./entities/Enterprise.entity";
import { Meter } from "./entities/Meter.entity";
import { EnergyData } from "./entities/EnergyData.entity";
import { Tariff } from "./entities/Tariff.entity";
import { EnergyQuota } from "./entities/EnergyQuota.entity";
import { CarbonBudget } from "./entities/Carbon.entity";
import { Device } from "./entities/Device.entity";
import { DemandResponseEvent } from "./entities/DemandResponse.entity";
import { EnergySuggestion } from "./entities/EnergySuggestion.entity";
import bcrypt from "bcryptjs";
import dayjs from "dayjs";

const seed = async () => {
  console.log("开始初始化数据...");

  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  const buildingRepo = AppDataSource.getRepository(Building);
  const enterpriseRepo = AppDataSource.getRepository(Enterprise);
  const meterRepo = AppDataSource.getRepository(Meter);
  const energyDataRepo = AppDataSource.getRepository(EnergyData);
  const tariffRepo = AppDataSource.getRepository(Tariff);
  const quotaRepo = AppDataSource.getRepository(EnergyQuota);
  const carbonBudgetRepo = AppDataSource.getRepository(CarbonBudget);
  const deviceRepo = AppDataSource.getRepository(Device);
  const drEventRepo = AppDataSource.getRepository(DemandResponseEvent);
  const suggestionRepo = AppDataSource.getRepository(EnergySuggestion);

  console.log("1. 创建用户...");
  const hashedPassword = await bcrypt.hash("123456", 10);

  const admin = userRepo.create({
    username: "admin",
    password: hashedPassword,
    name: "系统管理员",
    role: "admin",
    phone: "13800000001",
    email: "admin@park.com",
  });
  await userRepo.save(admin);

  const property = userRepo.create({
    username: "property",
    password: hashedPassword,
    name: "物业管理员",
    role: "property",
    phone: "13800000002",
    email: "property@park.com",
  });
  await userRepo.save(property);

  console.log("2. 创建楼栋...");
  const buildings = [
    { buildingCode: "BLD-A01", name: "A1栋研发楼", zone: "A区" as const, totalArea: 8000, floors: 8, address: "科技园路1号A1栋" },
    { buildingCode: "BLD-A02", name: "A2栋研发楼", zone: "A区" as const, totalArea: 10000, floors: 10, address: "科技园路1号A2栋" },
    { buildingCode: "BLD-B01", name: "B1栋办公楼", zone: "B区" as const, totalArea: 12000, floors: 15, address: "科技园路2号B1栋" },
    { buildingCode: "BLD-B02", name: "B2栋办公楼", zone: "B区" as const, totalArea: 15000, floors: 20, address: "科技园路2号B2栋" },
    { buildingCode: "BLD-C01", name: "C1栋生产厂房", zone: "C区" as const, totalArea: 20000, floors: 3, address: "工业园路1号C1栋" },
    { buildingCode: "BLD-C02", name: "C2栋生产厂房", zone: "C区" as const, totalArea: 25000, floors: 4, address: "工业园路1号C2栋" },
    { buildingCode: "BLD-D01", name: "D1栋商业综合体", zone: "D区" as const, totalArea: 30000, floors: 6, address: "商业大道1号D1栋" },
  ];

  const buildingEntities = buildings.map(b => buildingRepo.create(b));
  await buildingRepo.save(buildingEntities);

  console.log("3. 创建企业...");
  const enterprises = [
    { enterpriseCode: "ENT-001", name: "智创科技有限公司", buildingId: 1, floorStart: 1, floorEnd: 3, area: 3000, industryType: "科技" as const, scale: "中型" as const, employeeCount: 150, contactPerson: "张经理", contactPhone: "13900000001" },
    { enterpriseCode: "ENT-002", name: "云达软件股份有限公司", buildingId: 1, floorStart: 4, floorEnd: 8, area: 5000, industryType: "科技" as const, scale: "大型" as const, employeeCount: 320, contactPerson: "李总", contactPhone: "13900000002" },
    { enterpriseCode: "ENT-003", name: "华兴制造有限公司", buildingId: 5, floorStart: 1, floorEnd: 3, area: 20000, industryType: "制造业" as const, scale: "大型" as const, employeeCount: 500, contactPerson: "王厂长", contactPhone: "13900000003" },
    { enterpriseCode: "ENT-004", name: "精锐机械设备公司", buildingId: 6, floorStart: 1, floorEnd: 2, area: 12000, industryType: "制造业" as const, scale: "中型" as const, employeeCount: 280, contactPerson: "赵经理", contactPhone: "13900000004" },
    { enterpriseCode: "ENT-005", name: "财富咨询有限公司", buildingId: 3, floorStart: 5, floorEnd: 8, area: 4000, industryType: "服务业" as const, scale: "小型" as const, employeeCount: 80, contactPerson: "陈顾问", contactPhone: "13900000005" },
    { enterpriseCode: "ENT-006", name: "绿色能源科技公司", buildingId: 2, floorStart: 1, floorEnd: 5, area: 6000, industryType: "科技" as const, scale: "中型" as const, employeeCount: 200, contactPerson: "刘总", contactPhone: "13900000006" },
    { enterpriseCode: "ENT-007", name: "优选商城有限公司", buildingId: 7, floorStart: 1, floorEnd: 3, area: 15000, industryType: "商业" as const, scale: "大型" as const, employeeCount: 400, contactPerson: "孙经理", contactPhone: "13900000007" },
    { enterpriseCode: "ENT-008", name: "新创电子科技公司", buildingId: 6, floorStart: 3, floorEnd: 4, area: 13000, industryType: "制造业" as const, scale: "中型" as const, employeeCount: 260, contactPerson: "周工", contactPhone: "13900000008" },
  ];

  const enterpriseEntities = enterprises.map(e => enterpriseRepo.create(e));
  await enterpriseRepo.save(enterpriseEntities);

  const enterpriseUser = userRepo.create({
    username: "enterprise",
    password: hashedPassword,
    name: "企业用户",
    role: "enterprise",
    enterpriseId: 1,
    phone: "13800000003",
    email: "enterprise@company.com",
  });
  await userRepo.save(enterpriseUser);

  console.log("4. 创建表计...");
  const meters = [
    { meterCode: "EM-A01-001", name: "A1栋总电表", energyType: "electricity" as const, locationType: "building" as const, buildingId: 1, multiplier: 1, status: "active" as const, initialReading: 100000, currentReading: 586420.5 },
    { meterCode: "EM-A01-002", name: "A1栋智创科技电表", energyType: "electricity" as const, locationType: "enterprise" as const, buildingId: 1, enterpriseId: 1, multiplier: 1, status: "active" as const, initialReading: 50000, currentReading: 185620.3 },
    { meterCode: "EM-A01-003", name: "A1栋云达软件电表", energyType: "electricity" as const, locationType: "enterprise" as const, buildingId: 1, enterpriseId: 2, multiplier: 1, status: "active" as const, initialReading: 50000, currentReading: 398250.8 },
    { meterCode: "EM-B01-001", name: "B1栋总电表", energyType: "electricity" as const, locationType: "building" as const, buildingId: 3, multiplier: 1, status: "active" as const, initialReading: 80000, currentReading: 425680.2 },
    { meterCode: "EM-C01-001", name: "C1栋总电表", energyType: "electricity" as const, locationType: "building" as const, buildingId: 5, multiplier: 10, status: "active" as const, initialReading: 5000, currentReading: 28950.6 },
    { meterCode: "EM-C01-002", name: "C1栋华兴制造电表", energyType: "electricity" as const, locationType: "enterprise" as const, buildingId: 5, enterpriseId: 3, multiplier: 10, status: "active" as const, initialReading: 5000, currentReading: 28950.6 },
    { meterCode: "WM-A01-001", name: "A1栋总水表", energyType: "water" as const, locationType: "building" as const, buildingId: 1, multiplier: 1, status: "active" as const, initialReading: 1000, currentReading: 8560.8 },
    { meterCode: "WM-C01-001", name: "C1栋总水表", energyType: "water" as const, locationType: "building" as const, buildingId: 5, multiplier: 1, status: "active" as const, initialReading: 2000, currentReading: 15680.5 },
    { meterCode: "GM-C01-001", name: "C1栋燃气表", energyType: "gas" as const, locationType: "building" as const, buildingId: 5, multiplier: 1, status: "active" as const, initialReading: 500, currentReading: 12580.3 },
    { meterCode: "HM-D01-001", name: "D1栋热力表", energyType: "heat" as const, locationType: "building" as const, buildingId: 7, multiplier: 1, status: "active" as const, initialReading: 1000, currentReading: 28650.2 },
  ];

  const meterEntities = meters.map(m => meterRepo.create(m));
  await meterRepo.save(meterEntities);

  console.log("5. 生成历史能耗数据...");
  const energyDataList: EnergyData[] = [];
  const now = dayjs();

  for (let day = 30; day >= 0; day--) {
    const date = now.subtract(day, "day");
    
    for (let hour = 0; hour < 24; hour++) {
      const timestamp = date.hour(hour).minute(0).second(0).toDate();
      
      meterEntities.forEach((meter, idx) => {
        let baseConsumption = 0;
        if (meter.energyType === "electricity") {
          baseConsumption = meter.enterpriseId ? 80 + Math.random() * 40 : 200 + Math.random() * 100;
          if (hour >= 9 && hour <= 18) {
            baseConsumption *= 1.5;
          } else if (hour >= 22 || hour < 6) {
            baseConsumption *= 0.3;
          }
        } else if (meter.energyType === "water") {
          baseConsumption = 5 + Math.random() * 3;
        } else if (meter.energyType === "gas") {
          baseConsumption = 10 + Math.random() * 5;
        } else if (meter.energyType === "heat") {
          baseConsumption = 20 + Math.random() * 10;
        }

        const energyData = energyDataRepo.create({
          meterId: meter.id,
          energyType: meter.energyType,
          buildingId: meter.buildingId,
          enterpriseId: meter.enterpriseId,
          timestamp,
          granularity: "hour" as const,
          consumption: parseFloat(baseConsumption.toFixed(4)),
          power: parseFloat((baseConsumption / 60).toFixed(4)),
          isEstimated: false,
        });
        energyDataList.push(energyData);
      });
    }
  }

  await energyDataRepo.save(energyDataList.slice(0, 5000));
  console.log(`   已生成 ${Math.min(energyDataList.length, 5000)} 条能耗数据`);

  console.log("6. 创建电价...");
  const tariffs = [
    { tariffType: "electricity" as const, period: "peak" as const, price: 1.25, unit: "kWh", startTime: "08:00:00", endTime: "11:00:00" },
    { tariffType: "electricity" as const, period: "peak" as const, price: 1.25, unit: "kWh", startTime: "18:00:00", endTime: "23:00:00" },
    { tariffType: "electricity" as const, period: "flat" as const, price: 0.85, unit: "kWh", startTime: "11:00:00", endTime: "18:00:00" },
    { tariffType: "electricity" as const, period: "valley" as const, price: 0.35, unit: "kWh", startTime: "23:00:00", endTime: "08:00:00" },
    { tariffType: "water" as const, period: "flat" as const, price: 5.5, unit: "m³", startTime: "00:00:00", endTime: "23:59:59" },
    { tariffType: "gas" as const, period: "flat" as const, price: 3.2, unit: "m³", startTime: "00:00:00", endTime: "23:59:59" },
    { tariffType: "heat" as const, period: "flat" as const, price: 42, unit: "GJ", startTime: "00:00:00", endTime: "23:59:59" },
  ];

  const tariffEntities = tariffs.map(t => tariffRepo.create(t));
  await tariffRepo.save(tariffEntities);

  console.log("7. 创建用能定额...");
  const currentYear = now.year();
  const currentMonth = now.month() + 1;

  const quotas = [
    { quotaType: "electricity" as const, period: "month" as const, enterpriseId: 1, year: currentYear, month: currentMonth, quotaAmount: 50000, warningThreshold: 80 },
    { quotaType: "electricity" as const, period: "month" as const, enterpriseId: 2, year: currentYear, month: currentMonth, quotaAmount: 80000, warningThreshold: 80 },
    { quotaType: "electricity" as const, period: "month" as const, enterpriseId: 3, year: currentYear, month: currentMonth, quotaAmount: 200000, warningThreshold: 85 },
    { quotaType: "water" as const, period: "month" as const, enterpriseId: 1, year: currentYear, month: currentMonth, quotaAmount: 500, warningThreshold: 80 },
    { quotaType: "water" as const, period: "month" as const, enterpriseId: 3, year: currentYear, month: currentMonth, quotaAmount: 3000, warningThreshold: 80 },
    { quotaType: "carbon" as const, period: "month" as const, enterpriseId: 1, year: currentYear, month: currentMonth, quotaAmount: 30000, warningThreshold: 80 },
  ];

  const quotaEntities = quotas.map(q => quotaRepo.create(q));
  await quotaRepo.save(quotaEntities);

  console.log("8. 创建碳预算...");
  const carbonBudgets = [
    { year: currentYear, totalBudget: 5000, usedBudget: 2850, remainingBudget: 2150, warningThreshold: 80, unit: "tCO2e" },
    { year: currentYear, enterpriseId: 1, totalBudget: 500, usedBudget: 280, remainingBudget: 220, warningThreshold: 80, unit: "tCO2e" },
    { year: currentYear, enterpriseId: 2, totalBudget: 800, usedBudget: 450, remainingBudget: 350, warningThreshold: 80, unit: "tCO2e" },
    { year: currentYear, enterpriseId: 3, totalBudget: 2000, usedBudget: 1200, remainingBudget: 800, warningThreshold: 85, unit: "tCO2e" },
  ];

  const carbonBudgetEntities = carbonBudgets.map(c => carbonBudgetRepo.create(c));
  await carbonBudgetRepo.save(carbonBudgetEntities);

  console.log("9. 创建设备...");
  const devices = [
    { deviceCode: "DEV-A01-AC01", name: "A1栋中央空调1号", deviceType: "air_conditioner" as const, buildingId: 1, floor: 1, ratedPower: 50, status: "running" as const },
    { deviceCode: "DEV-A01-LG01", name: "A1栋照明系统", deviceType: "lighting" as const, buildingId: 1, ratedPower: 20, status: "running" as const },
    { deviceCode: "DEV-A01-EL01", name: "A1栋电梯1号", deviceType: "elevator" as const, buildingId: 1, ratedPower: 15, status: "standby" as const },
    { deviceCode: "DEV-C01-MT01", name: "C1栋生产线电机1号", deviceType: "motor" as const, buildingId: 5, enterpriseId: 3, ratedPower: 75, status: "running" as const },
    { deviceCode: "DEV-C01-PM01", name: "C1栋水泵", deviceType: "pump" as const, buildingId: 5, ratedPower: 30, status: "running" as const },
    { deviceCode: "DEV-C01-CL01", name: "C1栋冷水机组", deviceType: "chiller" as const, buildingId: 5, ratedPower: 200, status: "standby" as const },
    { deviceCode: "DEV-D01-BL01", name: "D1栋燃气锅炉", deviceType: "boiler" as const, buildingId: 7, ratedPower: 500, status: "running" as const },
  ];

  const deviceEntities = devices.map(d => deviceRepo.create(d));
  await deviceRepo.save(deviceEntities);

  console.log("10. 创建需求响应事件...");
  const drEvents = [
    { eventCode: "DR-2024-001", name: "夏季高峰负荷削减响应", eventType: "peak_shaving" as const, status: "published" as const, startTime: now.add(2, "day").toDate(), endTime: now.add(2, "day").hour(20).toDate(), registerDeadline: now.add(1, "day").toDate(), targetReduction: 500, incentivePerUnit: 1.5, description: "应对夏季用电高峰，号召企业参与负荷削减" },
    { eventCode: "DR-2024-002", name: "应急需求响应", eventType: "emergency" as const, status: "completed" as const, startTime: now.subtract(5, "day").toDate(), endTime: now.subtract(5, "day").hour(22).toDate(), targetReduction: 800, incentivePerUnit: 2.0, actualReduction: 720, participantCount: 5, totalIncentive: 1440 },
  ];

  const drEventEntities = drEvents.map(d => drEventRepo.create(d));
  await drEventRepo.save(drEventEntities);

  console.log("11. 创建节能建议...");
  const suggestions = [
    { category: "lighting" as const, priority: "high" as const, status: "pending" as const, enterpriseId: 1, title: "LED照明改造", description: "建议将传统荧光灯替换为LED节能灯，预计节能30%", estimatedSavingsPercent: 30, estimatedSavingsAmount: 15000, implementationCost: 50000, paybackPeriodMonths: 40 },
    { category: "hvac" as const, priority: "high" as const, status: "in_progress" as const, enterpriseId: 2, title: "空调系统变频改造", description: "安装变频控制系统，根据负荷自动调节空调出力", estimatedSavingsPercent: 25, estimatedSavingsAmount: 40000, implementationCost: 120000, paybackPeriodMonths: 36 },
    { category: "equipment" as const, priority: "medium" as const, status: "pending" as const, enterpriseId: 3, title: "电机系统能效优化", description: "更换高效电机，安装变频调速装置", estimatedSavingsPercent: 15, estimatedSavingsAmount: 80000, implementationCost: 300000, paybackPeriodMonths: 45 },
    { category: "management" as const, priority: "low" as const, status: "completed" as const, enterpriseId: 1, title: "用电管理制度优化", description: "建立下班断电制度，减少待机能耗", estimatedSavingsPercent: 5, estimatedSavingsAmount: 2500, implementationCost: 0, paybackPeriodMonths: 0 },
  ];

  const suggestionEntities = suggestions.map(s => suggestionRepo.create(s));
  await suggestionRepo.save(suggestionEntities);

  console.log("\n数据初始化完成！");
  console.log("\n默认账号：");
  console.log("  管理员 - admin / 123456");
  console.log("  物业   - property / 123456");
  console.log("  企业   - enterprise / 123456");

  process.exit(0);
};

seed().catch((error) => {
  console.error("初始化数据失败:", error);
  process.exit(1);
});
