-- DropForeignKey
ALTER TABLE "alimentos_selecionados" DROP CONSTRAINT "alimentos_selecionados_planoId_fkey";

-- DropForeignKey
ALTER TABLE "metas_nutricionais" DROP CONSTRAINT "metas_nutricionais_pacienteId_fkey";

-- DropForeignKey
ALTER TABLE "planos_alimentares" DROP CONSTRAINT "planos_alimentares_metaId_fkey";

-- DropForeignKey
ALTER TABLE "planos_alimentares" DROP CONSTRAINT "planos_alimentares_pacienteId_fkey";

-- AlterTable
ALTER TABLE "pacientes" ADD COLUMN     "consentimentoLgpd" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "metas_nutricionais" ADD CONSTRAINT "metas_nutricionais_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alimentos_selecionados" ADD CONSTRAINT "alimentos_selecionados_planoId_fkey" FOREIGN KEY ("planoId") REFERENCES "planos_alimentares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planos_alimentares" ADD CONSTRAINT "planos_alimentares_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planos_alimentares" ADD CONSTRAINT "planos_alimentares_metaId_fkey" FOREIGN KEY ("metaId") REFERENCES "metas_nutricionais"("id") ON DELETE CASCADE ON UPDATE CASCADE;
