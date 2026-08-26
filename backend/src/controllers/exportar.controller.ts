import { Request, Response } from 'express';
import { DietaService } from '../services/dieta.service';
import { PdfService } from '../services/pdf.service';
import { PlanoGerado } from '../services/claude.service';

const dietaService = new DietaService();
const pdfService = new PdfService();

export const exportarController = {
  async exportarPDF(req: Request, res: Response) {
    const { id } = req.params;
    const nutricionistaId = req.nutricionista!.id;

    const registro = await dietaService.buscarPorId(id, nutricionistaId);
    const plano = registro.respostaIA as unknown as PlanoGerado;

    const pdfBuffer = await pdfService.gerarPlanoPDF(plano);

    const nomeArquivo = `nutriplan_${registro.paciente.nome.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  },
};
