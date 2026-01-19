import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding goal templates...');

  const templates = [
    { id: 't1', name: 'Gym', type: 'boolean' as const, icon: 'gym' },
    { id: 't2', name: 'Work Blocks (60m)', type: 'number' as const, defaultTarget: 4, unit: 'blocks', icon: 'focus' },
    { id: 't3', name: 'Calories', type: 'number' as const, defaultTarget: 2000, unit: 'kcal', icon: 'calories' },
    { id: 't4', name: 'Steps', type: 'number' as const, defaultTarget: 8000, unit: 'steps', icon: 'steps' },
    { id: 't5', name: 'Sleep', type: 'number' as const, defaultTarget: 8, unit: 'hours', icon: 'sleep' },
  ];

  for (const template of templates) {
    await prisma.goalTemplate.upsert({
      where: { id: template.id },
      update: template,
      create: template,
    });
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
