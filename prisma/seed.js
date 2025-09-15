const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create tenants
  const acme = await prisma.tenant.upsert({
    where: { slug: 'acme' },
    update: {},
    create: {
      name: 'Acme',
      slug: 'acme',
      plan: 'Free',
    },
  });

  const globex = await prisma.tenant.upsert({
    where: { slug: 'globex' },
    update: {},
    create: {
      name: 'Globex',
      slug: 'globex',
      plan: 'Free',
    },
  });

  // Create users for Acme
  const acmeAdmin = await prisma.user.upsert({
    where: { email: 'admin@acme.test' },
    update: {},
    create: {
      email: 'admin@acme.test',
      name: 'Acme Admin',
      role: 'Admin',
      tenantId: acme.id,
    },
  });

  const acmeUser = await prisma.user.upsert({
    where: { email: 'user@acme.test' },
    update: {},
    create: {
      email: 'user@acme.test',
      name: 'Acme User',
      role: 'Member',
      tenantId: acme.id,
    },
  });

  // Create users for Globex
  const globexAdmin = await prisma.user.upsert({
    where: { email: 'admin@globex.test' },
    update: {},
    create: {
      email: 'admin@globex.test',
      name: 'Globex Admin',
      role: 'Admin',
      tenantId: globex.id,
    },
  });

  const globexUser = await prisma.user.upsert({
    where: { email: 'user@globex.test' },
    update: {},
    create: {
      email: 'user@globex.test',
      name: 'Globex User',
      role: 'Member',
      tenantId: globex.id,
    },
  });

  // Create some sample notes
  await prisma.note.createMany({
    data: [
      {
        title: 'Welcome to Acme',
        content: 'This is your first note at Acme.',
        tenantId: acme.id,
        authorId: acmeAdmin.id,
      },
      {
        title: 'Important Meeting',
        content: 'Meeting with clients on Friday.',
        tenantId: acme.id,
        authorId: acmeUser.id,
      },
      {
        title: 'Project Ideas',
        content: 'List of potential projects for Q4.',
        tenantId: acme.id,
        authorId: acmeAdmin.id,
      },
      {
        title: 'Welcome to Globex',
        content: 'This is your first note at Globex.',
        tenantId: globex.id,
        authorId: globexAdmin.id,
      },
      {
        title: 'Team Building',
        content: 'Planning the next team building activity.',
        tenantId: globex.id,
        authorId: globexUser.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });