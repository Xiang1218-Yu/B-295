import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const demoProject = await prisma.project.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'Demo Project',
      data: {
        objects: [
          {
            id: 'cube-1',
            type: 'mesh',
            geometry: 'box',
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            material: { color: '#4f46e5' }
          }
        ]
      }
    },
  });
  console.log('Seeded:', demoProject);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
