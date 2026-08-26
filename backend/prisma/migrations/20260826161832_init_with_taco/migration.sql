-- CreateEnum
CREATE TYPE "Sexo" AS ENUM ('M', 'F');

-- CreateEnum
CREATE TYPE "NivelAtividade" AS ENUM ('SEDENTARIO', 'LEVE', 'MODERADO', 'ATIVO', 'MUITO_ATIVO');

-- CreateEnum
CREATE TYPE "Objetivo" AS ENUM ('EMAGRECIMENTO', 'HIPERTROFIA', 'MANUTENCAO', 'SAUDE_GERAL', 'PERFORMANCE');

-- CreateEnum
CREATE TYPE "TipoAlimento" AS ENUM ('PREFERIDO', 'RESTRITO');

-- CreateEnum
CREATE TYPE "StatusPlano" AS ENUM ('RASCUNHO', 'GERADO', 'APROVADO', 'EXPORTADO');

-- CreateTable
CREATE TABLE "nutricionistas" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "crn" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nutricionistas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pacientes" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "idade" INTEGER NOT NULL,
    "sexo" "Sexo" NOT NULL,
    "altura" DOUBLE PRECISION NOT NULL,
    "peso" DOUBLE PRECISION NOT NULL,
    "nivelAtividade" "NivelAtividade" NOT NULL,
    "objetivo" "Objetivo" NOT NULL,
    "condicoesMedicas" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "nutricionistaId" TEXT NOT NULL,

    CONSTRAINT "pacientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metas_nutricionais" (
    "id" TEXT NOT NULL,
    "caloriasTotal" INTEGER NOT NULL,
    "carbPct" DOUBLE PRECISION NOT NULL,
    "protPct" DOUBLE PRECISION NOT NULL,
    "gordPct" DOUBLE PRECISION NOT NULL,
    "distribuicaoPorRefeicao" JSONB,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "pacienteId" TEXT NOT NULL,

    CONSTRAINT "metas_nutricionais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alimentos_selecionados" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "tipo" "TipoAlimento" NOT NULL DEFAULT 'PREFERIDO',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "planoId" TEXT NOT NULL,
    "tacoId" TEXT,

    CONSTRAINT "alimentos_selecionados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alimentos_taco" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "kcal" DOUBLE PRECISION NOT NULL,
    "carboidratos" DOUBLE PRECISION NOT NULL,
    "proteinas" DOUBLE PRECISION NOT NULL,
    "gorduras" DOUBLE PRECISION NOT NULL,
    "fibra" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alimentos_taco_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "planos_alimentares" (
    "id" TEXT NOT NULL,
    "status" "StatusPlano" NOT NULL DEFAULT 'RASCUNHO',
    "preferencias" TEXT,
    "restricoes" TEXT,
    "promptEnviado" TEXT,
    "respostaIA" JSONB NOT NULL,
    "caloriasTotal" INTEGER NOT NULL,
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "metaId" TEXT NOT NULL,

    CONSTRAINT "planos_alimentares_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nutricionistas_email_key" ON "nutricionistas"("email");

-- CreateIndex
CREATE UNIQUE INDEX "nutricionistas_crn_key" ON "nutricionistas"("crn");

-- CreateIndex
CREATE UNIQUE INDEX "alimentos_taco_nome_key" ON "alimentos_taco"("nome");

-- AddForeignKey
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_nutricionistaId_fkey" FOREIGN KEY ("nutricionistaId") REFERENCES "nutricionistas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metas_nutricionais" ADD CONSTRAINT "metas_nutricionais_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alimentos_selecionados" ADD CONSTRAINT "alimentos_selecionados_planoId_fkey" FOREIGN KEY ("planoId") REFERENCES "planos_alimentares"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alimentos_selecionados" ADD CONSTRAINT "alimentos_selecionados_tacoId_fkey" FOREIGN KEY ("tacoId") REFERENCES "alimentos_taco"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planos_alimentares" ADD CONSTRAINT "planos_alimentares_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planos_alimentares" ADD CONSTRAINT "planos_alimentares_metaId_fkey" FOREIGN KEY ("metaId") REFERENCES "metas_nutricionais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
