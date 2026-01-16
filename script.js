import { prisma } from "./lib/prisma.js";

async function main() {
  // Create a new user with a post
  const user = await prisma.user.create({
    data: {
      name: "Alice",
      email: "alice@prisma.io",
    },
  });

  const folder = await prisma.folder.create({
    data: {
      name: "Root",
      author: {
        connect: {
          id: user.id,
        },
      },
    },
  });

  console.log("Created user:", user);
  console.log("Created folder:", folder);

  // Fetch all users with their posts
  const allUsers = await prisma.user.findMany({});
  console.log("All users:", JSON.stringify(allUsers, null, 2));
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
