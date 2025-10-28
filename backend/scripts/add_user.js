import { PrismaClient } from '../generated/prisma/index.js';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {

  const hashedPassword = await bcrypt.hash('boo', 10);

await prisma.user.create({
      data: {
        username:"bee",
        password: hashedPassword,
        createdAt: new Date().toISOString(), 
      },
    });
  console.log('✅ Created User');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });