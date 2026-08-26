import PDFDocument from 'pdfkit';
import { PlanoGerado } from './claude.service';

export class PdfService {
  gerarPlanoPDF(plano: PlanoGerado): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const VERDE = '#0F4C3A';
      const VERDE_CLARO = '#2ECC8F';
      const CINZA = '#666666';
      const CINZA_CLARO = '#F0F5F2';

      // ── Cabeçalho ─────────────────────────────────────────
      doc.rect(0, 0, doc.page.width, 90).fill(VERDE);
      doc.fontSize(22).fillColor('#FFFFFF').font('Helvetica-Bold')
        .text('NutriPlan AI', 50, 28);
      doc.fontSize(10).font('Helvetica').fillColor(VERDE_CLARO)
        .text('Planos Alimentares Inteligentes', 50, 54);
      doc.fontSize(9).fillColor('rgba(255,255,255,0.6)')
        .text(`Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 50, 70);

      doc.moveDown(3);

      // ── Info do paciente ───────────────────────────────────
      doc.fontSize(14).fillColor(VERDE).font('Helvetica-Bold')
        .text('Plano Alimentar Personalizado', { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(11).fillColor(CINZA).font('Helvetica')
        .text(`Paciente: ${plano.paciente}`, { align: 'center' });
      doc.fontSize(10).fillColor(CINZA)
        .text(`Objetivo: ${plano.objetivo}`, { align: 'center' });
      doc.moveDown(0.5);

      // ── Resumo de macros ───────────────────────────────────
      const carbG = Math.round(plano.caloriasTotal * (plano.macros.carbPct / 100) / 4);
      const protG = Math.round(plano.caloriasTotal * (plano.macros.protPct / 100) / 4);
      const gordG = Math.round(plano.caloriasTotal * (plano.macros.gordPct / 100) / 9);

      const boxY = doc.y;
      doc.rect(50, boxY, doc.page.width - 100, 55).fill(CINZA_CLARO);
      doc.fontSize(9).fillColor(CINZA).font('Helvetica-Bold')
        .text('RESUMO NUTRICIONAL DIÁRIO', 60, boxY + 8);

      const colW = (doc.page.width - 100) / 4;
      const items = [
        { label: 'Calorias', valor: `${plano.caloriasTotal} kcal` },
        { label: 'Carboidratos', valor: `${carbG}g (${plano.macros.carbPct}%)` },
        { label: 'Proteínas', valor: `${protG}g (${plano.macros.protPct}%)` },
        { label: 'Gorduras', valor: `${gordG}g (${plano.macros.gordPct}%)` },
      ];
      items.forEach((item, i) => {
        const x = 60 + i * colW;
        doc.fontSize(14).fillColor(VERDE).font('Helvetica-Bold')
          .text(item.valor, x, boxY + 24, { width: colW - 10 });
        doc.fontSize(7).fillColor(CINZA).font('Helvetica')
          .text(item.label.toUpperCase(), x, boxY + 42, { width: colW - 10 });
      });

      doc.y = boxY + 65;
      doc.moveDown(0.5);

      // ── Refeições ─────────────────────────────────────────
      for (const refeicao of plano.refeicoes) {
        if (doc.y > doc.page.height - 180) doc.addPage();

        // Cabeçalho da refeição
        const rY = doc.y;
        doc.rect(50, rY, doc.page.width - 100, 24).fill(VERDE);
        doc.fontSize(10).fillColor('#FFFFFF').font('Helvetica-Bold')
          .text(`${refeicao.nome}  —  ${refeicao.horario}`, 60, rY + 6);
        doc.fontSize(9).fillColor(VERDE_CLARO)
          .text(`${refeicao.caloriasTotal} kcal`, doc.page.width - 130, rY + 7, { width: 70, align: 'right' });

        doc.y = rY + 30;

        // Cabeçalho da tabela
        const thY = doc.y;
        doc.fontSize(7.5).fillColor(CINZA).font('Helvetica-Bold');
        doc.text('ALIMENTO', 55, thY);
        doc.text('QUANTIDADE', 250, thY);
        doc.text('KCAL', 340, thY);
        doc.text('CARB', 390, thY);
        doc.text('PROT', 430, thY);
        doc.text('GORD', 475, thY);

        doc.moveTo(50, thY + 12).lineTo(doc.page.width - 50, thY + 12)
          .stroke(CINZA_CLARO);

        doc.y = thY + 16;

        // Linhas dos alimentos
        for (const alimento of refeicao.alimentos) {
          if (doc.y > doc.page.height - 80) doc.addPage();
          const aY = doc.y;
          doc.fontSize(8.5).fillColor('#1A1F1A').font('Helvetica')
            .text(alimento.nome, 55, aY, { width: 190 });
          doc.fontSize(8.5).fillColor(CINZA)
            .text(alimento.quantidade, 250, aY, { width: 80 })
            .text(String(alimento.calorias), 340, aY, { width: 44 })
            .text(alimento.carboidratos, 390, aY, { width: 34 })
            .text(alimento.proteinas, 430, aY, { width: 38 })
            .text(alimento.gorduras, 475, aY, { width: 38 });

          doc.y = aY + 14;
          doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y)
            .stroke('#E8F5F0');
          doc.y += 2;
        }

        doc.moveDown(0.8);
      }

      // ── Observações ───────────────────────────────────────
      if (plano.observacoes) {
        if (doc.y > doc.page.height - 120) doc.addPage();
        doc.moveDown(0.5);
        doc.rect(50, doc.y, doc.page.width - 100, 14).fill(CINZA_CLARO);
        doc.fontSize(8).fillColor(CINZA).font('Helvetica-Bold')
          .text('OBSERVAÇÕES DO NUTRICIONISTA', 60, doc.y + 3);
        doc.y += 20;
        doc.fontSize(9).fillColor('#333').font('Helvetica')
          .text(plano.observacoes, 55, doc.y, { width: doc.page.width - 110 });
      }

      // ── Rodapé ────────────────────────────────────────────
      const footerY = doc.page.height - 40;
      doc.fontSize(7.5).fillColor(CINZA).font('Helvetica')
        .text(
          'Este plano foi gerado com auxílio de inteligência artificial e deve ser revisado pelo nutricionista responsável.',
          50,
          footerY,
          { align: 'center', width: doc.page.width - 100 },
        );

      doc.end();
    });
  }
}
