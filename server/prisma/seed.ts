import "dotenv/config";

import prisma from "../src/config/prisma";

const categories = [
  {
    name: "Plumbing",
    description:
      "Complete plumbing services including leaking taps, pipe leaks, clogged drains, water supply problems, sink repairs, toilet repairs and bathroom plumbing.",
    basePrice: 300,
  },
  {
    name: "Electrical",
    description:
      "Electrical repair services including wiring, switches, sockets, circuit breakers, fuse problems, power issues, lights, fans and electrical safety checks.",
    basePrice: 300,
  },
  {
    name: "AC Repair & Service",
    description:
      "Air conditioner installation, servicing and repair including cooling problems, gas leakage, water leakage, unusual noise, filter cleaning and electrical issues.",
    basePrice: 500,
  },
  {
    name: "Refrigerator Repair",
    description:
      "Refrigerator repair including cooling problems, excessive ice formation, compressor issues, unusual noise, water leakage, thermostat problems and electrical faults.",
    basePrice: 400,
  },
  {
    name: "Washing Machine Repair",
    description:
      "Washing machine repair including drainage problems, spinning issues, water supply problems, unusual noise, vibration, door problems and electrical faults.",
    basePrice: 400,
  },
  {
    name: "TV & Electronics Repair",
    description:
      "Repair and troubleshooting of televisions and household electronic devices including display problems, power issues, sound problems and connectivity issues.",
    basePrice: 400,
  },
  {
    name: "Carpentry",
    description:
      "Carpentry services including door repair, furniture repair, shelves, cabinets, drawers, wooden fixtures, hinges and minor woodwork.",
    basePrice: 400,
  },
  {
    name: "Furniture Assembly",
    description:
      "Assembly and installation of beds, tables, chairs, wardrobes, cabinets, shelves and other ready-to-assemble household furniture.",
    basePrice: 350,
  },
  {
    name: "Painting",
    description:
      "Interior and exterior painting services including wall painting, ceiling painting, touch-ups, waterproof coating and repainting.",
    basePrice: 500,
  },
  {
    name: "Wall & Ceiling Repair",
    description:
      "Repair of damaged walls and ceilings including cracks, holes, peeling surfaces, damp patches and minor plaster damage.",
    basePrice: 400,
  },
  {
    name: "Cleaning",
    description:
      "General household cleaning including rooms, kitchens, bathrooms, floors, windows and other residential areas.",
    basePrice: 300,
  },
  {
    name: "Deep Cleaning",
    description:
      "Detailed home deep-cleaning services covering kitchens, bathrooms, bedrooms, living areas, floors, windows and hard-to-reach areas.",
    basePrice: 800,
  },
  {
    name: "Pest Control",
    description:
      "Residential pest-control services for cockroaches, ants, mosquitoes, termites and other common household pests.",
    basePrice: 600,
  },
  {
    name: "RO Water Purifier Repair",
    description:
      "RO and water purifier servicing including filter replacement, water-flow problems, leakage, purification issues and electrical faults.",
    basePrice: 300,
  },
  {
    name: "Geyser Repair",
    description:
      "Geyser repair and maintenance including heating problems, water leakage, thermostat issues, electrical faults and installation-related problems.",
    basePrice: 350,
  },
  {
    name: "Gas Stove & Chimney Service",
    description:
      "Kitchen appliance services including gas stove repair, burner problems, ignition issues, chimney cleaning, suction problems and minor maintenance.",
    basePrice: 350,
  },
  {
    name: "Door & Lock Repair",
    description:
      "Repair and maintenance of doors, handles, hinges, locks, latches and related household door hardware.",
    basePrice: 250,
  },
  {
    name: "Bathroom Repair",
    description:
      "Bathroom maintenance including fittings, taps, shower systems, flush problems, tiles, leakage issues and minor fixture repairs.",
    basePrice: 350,
  },
  {
    name: "Tile Repair",
    description:
      "Repair and replacement of damaged floor and wall tiles, loose tiles, cracked tiles and minor grouting problems.",
    basePrice: 400,
  },
  {
    name: "Waterproofing",
    description:
      "Waterproofing services for roofs, bathrooms, balconies, walls and other areas affected by water seepage or moisture.",
    basePrice: 800,
  },
];

async function main() {
  console.log("🌱 Seeding FixNow service categories...");

  for (const category of categories) {
    await prisma.serviceCategory.upsert({
      where: {
        name: category.name,
      },
      update: {
        description: category.description,
        basePrice: category.basePrice,
      },
      create: category,
    });
  }

  console.log(
    `✅ ${categories.length} service categories seeded successfully`
  );
}

main()
  .catch((error) => {
    console.error("❌ Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });