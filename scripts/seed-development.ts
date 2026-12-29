import "dotenv/config";

import { db } from "../src/prisma/db.ts";

const demoSlug = "december-tennis-championship-demo";

async function seed() {
  const existing = await db.orm.public.Organization.where({
    slug: "maria-tennis-demo",
  }).first();

  if (existing) {
    process.stdout.write("Demo data already exists.\n");
    return;
  }

  await db.transaction(async (tx) => {
    const organization = await tx.orm.public.Organization.create({
      name: "Maria Tennis Demo Organization",
      slug: "maria-tennis-demo",
      timezone: "Africa/Kampala",
      currency: "UGX",
    });
    const category = await tx.orm.public.EventCategory.create({
      organizationId: organization.id,
      code: "OPEN",
      name: "Open",
      description: "Synthetic development category",
    });
    const tournament = await tx.orm.public.Tournament.create({
      organizationId: organization.id,
      name: "December Tennis Championship — DEMO",
      slug: demoSlug,
      description:
        "Synthetic demonstration records for local development. Not a real tournament.",
      venueName: "Demo Tennis Centre",
      location: "Kampala, Uganda",
      startDate: new Date("2027-12-27T06:00:00.000Z"),
      endDate: new Date("2027-12-30T16:00:00.000Z"),
      status: "entries_open",
      publicationStatus: "public",
      publishedAt: new Date(),
    });

    await tx.orm.public.Event.createAll([
      {
        organizationId: organization.id,
        tournamentId: tournament.id,
        categoryId: category.id,
        name: "Men's Singles — DEMO",
        slug: "mens-singles-demo",
        eventType: "singles",
        drawFormat: "single_elimination",
        minimumEntries: 2,
        maximumEntries: 16,
        publicationStatus: "public",
      },
      {
        organizationId: organization.id,
        tournamentId: tournament.id,
        categoryId: category.id,
        name: "Women's Singles — DEMO",
        slug: "womens-singles-demo",
        eventType: "singles",
        drawFormat: "round_robin",
        minimumEntries: 2,
        maximumEntries: 8,
        publicationStatus: "public",
      },
      {
        organizationId: organization.id,
        tournamentId: tournament.id,
        categoryId: category.id,
        name: "Men's Doubles — DEMO",
        slug: "mens-doubles-demo",
        eventType: "doubles",
        drawFormat: "single_elimination",
        minimumEntries: 2,
        maximumEntries: 8,
        publicationStatus: "public",
      },
    ]);

    const names = [
      ["Amina", "Kato"],
      ["Brian", "Okello"],
      ["Claire", "Nabirye"],
      ["Daniel", "Ssempala"],
      ["Esther", "Achieng"],
      ["Farid", "Mugisha"],
      ["Grace", "Nansubuga"],
      ["Henry", "Tumwesigye"],
    ] as const;

    await tx.orm.public.PlayerProfile.createAll(
      names.map(([firstName, lastName], index) => ({
        organizationId: organization.id,
        firstName,
        lastName,
        countryCode: "UG",
        biography: `Synthetic demonstration player ${index + 1}.`,
        isPublic: true,
        privacySettings: {
          showClub: false,
          showCountry: true,
          showBiography: true,
          showPhotograph: false,
        },
      })),
    );
  });

  process.stdout.write(`Created demo data. Open /demo for ${demoSlug}.\n`);
}

try {
  await seed();
} catch (error) {
  console.error("Failed to seed development demo.", error);
  process.exitCode = 1;
} finally {
  setTimeout(() => process.exit(process.exitCode ?? 0), 50);
}
