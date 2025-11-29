const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create DEMO schools
  const schoolA = await prisma.school.create({
    data: {
      name: "Colegio Benito Juárez",
      subdomain: "juarez",
      logoKey: null
    }
  });

  const schoolB = await prisma.school.create({
    data: {
      name: "Instituto TecniKids",
      subdomain: "tecnokids",
      logoKey: null
    }
  });

  console.log("🏫 Schools created");

  // Create admin users
  await prisma.user.createMany({
    data: [
      {
        username: "admin.juarez",
        password: "admin123",
        role: "admin",
        schoolId: schoolA.id
      },
      {
        username: "admin.tecnokids",
        password: "admin123",
        role: "admin",
        schoolId: schoolB.id
      }
    ]
  });

  console.log("👤 Users created");

  // Insert demo students
  await prisma.student.createMany({
    data: [
      {
        name: "Carlos",
        lastname: "Hernández",
        photoUrl: null,
        address: "Calle Reforma 123",
        birthDate: new Date("2008-04-12"),
        email: "carlos.hernandez@example.com",
        phone: "5551234567",
        primarySchool: "Primaria López Mateos",
        secondarySchool: "Secundaria México",
        highSchool: "N/A",
        schoolId: schoolA.id
      },
      {
        name: "Ana",
        lastname: "Gómez",
        photoUrl: null,
        address: "Av. Central 50",
        birthDate: new Date("2007-02-01"),
        email: "ana.gomez@example.com",
        phone: "5559876543",
        primarySchool: "Primaria Ignacio Zaragoza",
        secondarySchool: "Secundaria 21 de Marzo",
        highSchool: "Colegio Nacional",
        schoolId: schoolB.id
      }
    ]
  });

  console.log("🎓 Students created");
}

main()
  .then(async () => {
    console.log("🌱 Seed completed");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });