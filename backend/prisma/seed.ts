import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

interface TacoItem {
  nome: string;
  categoria: string;
  kcal: number;
  carboidratos: number;
  proteinas: number;
  gorduras: number;
  fibra: number;
}

async function main() {
  const filePath = path.join(__dirname, 'seed-data', 'taco.json');
  const alimentos: TacoItem[] = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  for (const alimento of alimentos) {
    await prisma.alimentoTaco.upsert({
      where: { nome: alimento.nome },
      update: alimento,
      create: alimento,
    });
  }

  console.log(`Seed concluído: ${alimentos.length} alimentos da Tabela TACO.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
