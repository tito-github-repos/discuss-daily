import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Item = {
  name: string;
  sortOrder: number;
  personal: boolean;
  professional: boolean;
  isOther?: boolean;
};

// sortOrder controls the order in both dropdowns:
// Personal  -> General Physician, Clinical Psychologist, High Court Lawyer
// Professional -> the 15 from Kani Sir's list, in his order
const ITEMS: Item[] = [
  { name: "General Physician", sortOrder: 0, personal: true, professional: false },
  { name: "Career Counseling", sortOrder: 1, personal: false, professional: true },
  { name: "HR Consultant", sortOrder: 2, personal: false, professional: true },
  { name: "Clinical Psychologist", sortOrder: 3, personal: true, professional: true },
  { name: "Loan Consultant", sortOrder: 4, personal: false, professional: true },
  { name: "Insurance Consultant", sortOrder: 5, personal: false, professional: true },
  { name: "Tax Consultant", sortOrder: 6, personal: false, professional: true },
  { name: "Company Secretary", sortOrder: 7, personal: false, professional: true },
  { name: "Chartered Accountant", sortOrder: 8, personal: false, professional: true },
  { name: "High Court Lawyer", sortOrder: 9, personal: true, professional: true },
  { name: "Real Estate Consultant", sortOrder: 10, personal: false, professional: true },
  { name: "Documentation Consultant", sortOrder: 11, personal: false, professional: true },
  { name: "Civil Engineer", sortOrder: 12, personal: false, professional: true },
  { name: "Architect", sortOrder: 13, personal: false, professional: true },
  { name: "FMCG Sales Consultant", sortOrder: 14, personal: false, professional: true },
  // "Others" is Professional only, and the person must describe the need
  { name: "Others - Mention", sortOrder: 15, personal: false, professional: true, isOther: true },
];

// Adds a speciality, or updates it if the name already exists (safe to run again)
async function upsertByName(item: Item) {
  const data = {
    sortOrder: item.sortOrder,
    forPersonal: item.personal,
    forProfessional: item.professional,
    isOther: item.isOther ?? false,
    active: true,
  };

  const existing = await prisma.consultant.findFirst({ where: { name: item.name } });
  if (existing) {
    await prisma.consultant.update({ where: { id: existing.id }, data });
    return "updated";
  }
  await prisma.consultant.create({ data: { name: item.name, ...data } });
  return "added";
}

async function main() {
  let added = 0;
  let updated = 0;

  for (const item of ITEMS) {
    const result = await upsertByName(item);
    if (result === "added") added++;
    else updated++;
  }

  console.log(`Seed finished: ${added} added, ${updated} updated.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());