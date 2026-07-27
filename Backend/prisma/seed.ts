/// <reference types="node" />

import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Create Default Admin
  const adminPassword = await bcrypt.hash('AdminPass123!', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@inventra.com' },
    update: {},
    create: {
      fullName: 'System Admin',
      email: 'admin@inventra.com',
      password: adminPassword,
      role: Role.ADMIN,
      location: 'Lagos HQ',
    },
  });

  // 2. Create Default Manager (Location: Lagos HQ)
  const managerPassword = await bcrypt.hash('ManagerPass123!', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@inventra.com' },
    update: {},
    create: {
      fullName: 'HQ Inventory Manager',
      email: 'manager@inventra.com',
      password: managerPassword,
      role: Role.MANAGER,
      location: 'Lagos HQ',
    },
  });

  // 3. Create Sample Engineer (Location: Abuja Site)
  const engineerPassword = await bcrypt.hash('EngineerPass123!', 10);
  await prisma.user.upsert({
    where: { email: 'engineer.abuja@inventra.com' },
    update: {},
    create: {
      fullName: 'Field Engineer (Abuja)',
      email: 'engineer.abuja@inventra.com',
      password: engineerPassword,
      role: Role.ENGINEER,
      location: 'Abuja Site',
    },
  });

  // 4. Parsed Sample Dataset from your list
  const sampleItems = [
    { modelName: 'SPF3000TL 24V', partNumber: 'SKTV03.0000501', description: 'Main Board', quantity: 10 },
    { modelName: 'SPF3000TL 24V', partNumber: 'SKTV03.0000600', description: 'MPPT Board', quantity: 10 },
    { modelName: 'SPF3000TL 24V', partNumber: 'SKTV03.0000401', description: 'Control Board', quantity: 4 },
    { modelName: 'FAN025', partNumber: 'SK0000502', description: 'Cooling Fan', quantity: 7 },
    { modelName: 'LCD027', partNumber: 'SK0000200', description: 'LCD Display', quantity: 10 },
    { modelName: 'SPF5000ES 48V', partNumber: 'SKTV03.0010800', description: 'Main Board (NEW)', quantity: 11 },
    { modelName: 'Hope 48V 5kWh', partNumber: 'SKTV04.0001200', description: 'BMS Board', quantity: 13 },
  ];

  for (const item of sampleItems) {
    await prisma.inventoryItem.upsert({
      where: { partNumber: item.partNumber },
      update: {},
      create: {
        machineModel: item.modelName,
        partNumber: item.partNumber,
        description: item.description,
        quantity: item.quantity,
        location: 'Lagos HQ',
        createdById: manager.id,
      },
    });
  }

  console.log('✅ Seed data successfully generated!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });