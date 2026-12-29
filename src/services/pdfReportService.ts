import { jsPDF } from 'jspdf';
import { Product, SkinPhotoAnalysisResult } from '../types';
import { SkinRoutineResult } from './geminiService';
import { KBeautyProductParallelRecord } from '../data/kbeautyEquivalentsSeed';

export interface SkinComparisonReportPdfData {
  language: 'pt' | 'en';
  currency: string;
  skinType?: string;
  concerns?: string[];
  sensitivity?: string;
  climate?: string;
  routineResult?: SkinRoutineResult | null;
  photoAnalysis?: SkinPhotoAnalysisResult | null;
  uploadedProductLabel?: string;
  productComparisonRecord?: KBeautyProductParallelRecord | null;
  matchedKBeautyProduct?: Product | null;
  formatPrice: (amount: number) => string;
}

/**
 * Generates an elegant, publication-grade PDF report comparing the user's
 * current product to its Korean K-Beauty parallel and recommended routine.
 */
export async function generateSkinComparisonPdf(data: SkinComparisonReportPdfData): Promise<void> {
  const {
    language,
    skinType,
    concerns = [],
    sensitivity,
    routineResult,
    photoAnalysis,
    uploadedProductLabel,
    productComparisonRecord,
    matchedKBeautyProduct,
    formatPrice,
  } = data;

  const isPt = language === 'pt';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 16;
  const contentWidth = pageWidth - margin * 2; // 178mm

  let y = 16;

  // 1. BRAND HEADER BAR (Deep Espresso / Gold Accent)
  doc.setFillColor(18, 16, 14); // #12100E
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Gold accent bar
  doc.setFillColor(212, 175, 55); // #d4af37
  doc.rect(0, 28, pageWidth, 1.2, 'F');

  // Brand Name
  doc.setFont('times', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(212, 175, 55);
  doc.text('SEOUL GLOW', margin, 14);

  // Subtitle in Header
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(220, 220, 220);
  doc.text(
    isPt
      ? 'RELATÓRIO COMPARATIVO DE CUIDADO DE PELE · K-BEAUTY PORTUGAL & UE'
      : 'SKIN COMPARISON REPORT · K-BEAUTY PORTUGAL & EU',
    margin,
    21
  );

  // Report Date & Code (Right aligned)
  const reportDateStr = new Date().toLocaleDateString(isPt ? 'pt-PT' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(212, 175, 55);
  doc.text(`REF: SG-${Date.now().toString(36).toUpperCase()}`, pageWidth - margin, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 180, 180);
  doc.text(reportDateStr, pageWidth - margin, 19, { align: 'right' });

  y = 37;

  // 2. LEGAL & COMPLIANCE BANNER (Cosmetic Regulation CE 1223/2009)
  doc.setFillColor(248, 246, 240);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 12, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(140, 110, 30);
  doc.text(
    isPt ? 'ORIENTAÇÃO COSMÉTICA K-BEAUTY (NÃO CONSTITUI DIAGNÓSTICO MÉDICO)' : 'COSMETIC GUIDANCE (NOT MEDICAL DIAGNOSIS)',
    margin + 3.5,
    y + 4.8
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(90, 85, 75);
  doc.text(
    isPt
      ? 'Relatório de avaliação cosmética visual e equivalência funcional ao abrigo do Regulamento (CE) n.º 1223/2009.'
      : 'Visual cosmetic estimation and functional parallel comparison under EU Cosmetic Regulation (EC) No 1223/2009.',
    margin + 3.5,
    y + 9
  );

  y += 18;

  // 3. USER SKIN PROFILE SUMMARY (Clean boxed layout)
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text(isPt ? '1. Perfil da Pele & Observações Visuais' : '1. Skin Profile & Visual Observations', margin, y);
  y += 5;

  doc.setFillColor(252, 251, 249);
  doc.setDrawColor(230, 226, 218);
  doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'FD');

  const colW = contentWidth / 4;
  const profileItems = [
    {
      label: isPt ? 'TIPO DE PELE' : 'SKIN TYPE',
      val: skinType || (isPt ? 'Mista' : 'Combination'),
    },
    {
      label: isPt ? 'SENSIBILIDADE' : 'SENSITIVITY',
      val: sensitivity ? sensitivity.slice(0, 18) : (isPt ? 'Moderada' : 'Moderate'),
    },
    {
      label: isPt ? 'OBJETIVO PRINCIPAL' : 'PRIMARY GOAL',
      val: concerns[0] || 'Glass Skin Glow',
    },
    {
      label: isPt ? 'CLIMA / EXPOSIÇÃO' : 'CLIMATE / UV',
      val: isPt ? 'Portugal / Clima Húmido' : 'Moderate / Urban UV',
    },
  ];

  profileItems.forEach((item, i) => {
    const itemX = margin + i * colW + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(140, 110, 30);
    doc.text(item.label, itemX, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(20, 20, 20);
    doc.text(item.val, itemX, y + 13);
  });

  // Biomarkers or observed findings row
  if (photoAnalysis?.biomarkers && photoAnalysis.biomarkers.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 95, 90);
    const biomarkersSummary = photoAnalysis.biomarkers
      .slice(0, 4)
      .map((b) => `${isPt ? b.namePt || b.name : b.name}: ${b.value}`)
      .join('   |   ');
    doc.text(`Observações visuais: ${biomarkersSummary}`, margin + 4, y + 20);
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 95, 90);
    doc.text(
      isPt
        ? 'Observações visuais: Textura leve na zona T, barreira estável e necessidade de hidratação translúcida.'
        : 'Visual observations: Balanced T-zone texture, gentle barrier support, focus on deep cellular hydration.',
      margin + 4,
      y + 20
    );
  }

  y += 30;

  // 4. SIDE-BY-SIDE PRODUCT COMPARISON TABLE (User Product vs K-Beauty Parallel)
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text(
    isPt ? '2. Comparação Lado a Lado: O Seu Cuidado vs. Equivalente Coreano' : '2. Side-by-Side: Current Care vs. Korean Parallel',
    margin,
    y
  );
  y += 5;

  const halfW = (contentWidth - 6) / 2; // 86mm each

  // Card Left: User Product
  doc.setFillColor(248, 248, 248);
  doc.setDrawColor(210, 210, 210);
  doc.roundedRect(margin, y, halfW, 58, 2, 2, 'FD');

  // Left Card Header
  doc.setFillColor(235, 235, 235);
  doc.roundedRect(margin, y, halfW, 7.5, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text(isPt ? 'O SEU PRODUTO ATUAL' : 'YOUR CURRENT PRODUCT', margin + 4, y + 5.2);

  const userProductTitle =
    uploadedProductLabel ||
    (productComparisonRecord?.sourceBrand && productComparisonRecord?.sourceProductName
      ? `${productComparisonRecord.sourceBrand} — ${productComparisonRecord.sourceProductName}`
      : isPt
      ? 'Cuidado Tradicional de Farmácia / Perfumaria'
      : 'Current Pharmacy / Department Care');

  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 20, 20);
  const userTitleLines = doc.splitTextToSize(userProductTitle, halfW - 8);
  doc.text(userTitleLines.slice(0, 2), margin + 4, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  const userDesc =
    productComparisonRecord?.sourceFunctionalProfilePt ||
    (isPt
      ? 'Fórmula clássica de textura rica e oclusiva, frequentemente com película protetora pesada à superfície.'
      : 'Classic formula with richer texture and heavier surface occlusion.');
  const userDescLines = doc.splitTextToSize(userDesc, halfW - 8);
  doc.text(userDescLines.slice(0, 3), margin + 4, y + 23);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(110, 105, 95);
  doc.text(isPt ? 'PERFIL DE ATIVOS IDENTIFICADOS:' : 'ACTIVE INGREDIENT PROFILE:', margin + 4, y + 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(60, 60, 60);
  const userActives =
    productComparisonRecord?.keyActivesSummaryPt ||
    (isPt ? 'Glicerina, agentes emolientes e oclusivos clássicos' : 'Glycerin and traditional occlusive emollients');
  doc.text(doc.splitTextToSize(userActives, halfW - 8).slice(0, 2), margin + 4, y + 41);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.5);
  doc.setTextColor(120, 115, 110);
  doc.text(
    isPt ? 'Sensação na pele: Pode deixar resíduo perceptível ou brilho oleoso.' : 'Skin feel: May leave noticeable weight or shine.',
    margin + 4,
    y + 53
  );

  // Card Right: Suggested K-Beauty Parallel (Gold border)
  const rightX = margin + halfW + 6;
  doc.setFillColor(254, 252, 246);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.6);
  doc.roundedRect(rightX, y, halfW, 58, 2, 2, 'FD');

  // Right Card Header
  doc.setFillColor(212, 175, 55);
  doc.roundedRect(rightX, y, halfW, 7.5, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(18, 16, 14);
  doc.text(
    isPt ? 'EQUIVALENTE COREANO K-BEAUTY (CPNP UE)' : 'K-BEAUTY EQUIVALENT (EU CPNP)',
    rightX + 4,
    y + 5.2
  );

  const kBeautyName = matchedKBeautyProduct?.name || 'Barrier Comfort Cream';
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(18, 16, 14);
  doc.text(kBeautyName, rightX + 4, y + 14);

  // Price & Brand badge
  const kPrice = matchedKBeautyProduct ? formatPrice(matchedKBeautyProduct.price) : '€42,00';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(140, 110, 30);
  doc.text(`SEOUL GLOW · ${kPrice}`, rightX + 4, y + 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(70, 65, 55);
  const kDesc =
    matchedKBeautyProduct?.description ||
    (isPt
      ? 'Fórmula avançada coreana com Centella Asiatica e Ceramidas biofermentadas de rápida absorção.'
      : 'Advanced Korean formula with Centella and bio-fermented ceramides for weightless absorption.');
  const kDescLines = doc.splitTextToSize(kDesc, halfW - 8);
  doc.text(kDescLines.slice(0, 3), rightX + 4, y + 24);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(140, 110, 30);
  doc.text(isPt ? 'ATIVOS COREANOS EM DESTAQUE:' : 'KEY K-BEAUTY INGREDIENTS:', rightX + 4, y + 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(40, 40, 40);
  const kActives = matchedKBeautyProduct?.keyIngredients?.slice(0, 3).join(', ') || 'Centella Asiatica, Ceramides NP, Panthenol';
  doc.text(doc.splitTextToSize(kActives, halfW - 8).slice(0, 2), rightX + 4, y + 41);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(34, 150, 90);
  doc.text(
    isPt ? '✓ Acabamento Glass Skin · Rápida absorção sem colar' : '✓ Glass Skin finish · Fast absorption without stickiness',
    rightX + 4,
    y + 53
  );

  y += 65;

  // 5. ATTRIBUTE RADAR & USAGE GUIDE TABLE
  doc.setFillColor(252, 251, 248);
  doc.setDrawColor(225, 220, 210);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(140, 110, 30);
  doc.text(isPt ? 'COMO INTEGRAR NA SUA ROTINA:' : 'HOW TO LAYER IN YOUR ROUTINE:', margin + 4, y + 5.5);

  const guideReplace =
    productComparisonRecord?.replaceWhenFinishedGuidePt ||
    (isPt
      ? 'Quando o teu frasco terminar: Substitui diretamente este passo pela alternativa coreana, aplicando 2 a 3 gotas no rosto ainda ligeiramente húmido.'
      : 'When bottle ends: Directly swap this step with the Korean parallel, pressing gently onto damp skin.');

  const guideCombine =
    productComparisonRecord?.combineTodayGuidePt ||
    (isPt
      ? 'Como combinar hoje: Usa a fórmula coreana leve por baixo do teu creme atual à noite para reforçar o viço e a barreira sem irritação.'
      : 'How to layer today: Apply the lightweight Korean parallel under your current cream at night to boost cellular glow.');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(60, 55, 50);
  const guideReplaceLines = doc.splitTextToSize(`• ${guideReplace}`, contentWidth - 8);
  doc.text(guideReplaceLines.slice(0, 2), margin + 4, y + 10.5);

  const guideCombineLines = doc.splitTextToSize(`• ${guideCombine}`, contentWidth - 8);
  doc.text(guideCombineLines.slice(0, 2), margin + 4, y + 17);

  y += 30;

  // 6. RECOMMENDED STEP-BY-STEP K-BEAUTY ROUTINE
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text(
    routineResult?.routineName || (isPt ? '3. Rotina Personalizada Sugerida' : '3. Suggested Step-by-Step Routine'),
    margin,
    y
  );
  y += 5;

  const routineSteps = routineResult?.essentialSteps && routineResult.essentialSteps.length > 0
    ? routineResult.essentialSteps
    : [
        {
          stepNumber: 1,
          name: isPt ? 'Limpeza Suave com pH Equilibrado' : 'Gentle pH-Balanced Cleanser',
          reason: isPt ? 'Remove impurezas e protetor sem desidratar.' : 'Purifies skin without barrier disruption.',
          timeOfDay: 'morning_and_evening',
        },
        {
          stepNumber: 2,
          name: kBeautyName,
          reason: isPt ? 'Tratamento e regeneração com ativos biofermentados.' : 'Cellular repair with bio-fermented actives.',
          timeOfDay: 'morning_and_evening',
        },
        {
          stepNumber: 3,
          name: isPt ? 'Sheer Defense Sunscreen SPF 50+' : 'Sheer Defense SPF 50+',
          reason: isPt ? 'Fotoproteção diária invisível de acabamento sedoso.' : 'Invisible daily photoprotection suited to EU UV index.',
          timeOfDay: 'morning',
        },
      ];

  const stepBoxWidth = (contentWidth - 6) / Math.min(3, routineSteps.length);

  routineSteps.slice(0, 3).forEach((step, idx) => {
    const boxX = margin + idx * (stepBoxWidth + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220, 215, 205);
    doc.roundedRect(boxX, y, stepBoxWidth, 28, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(140, 110, 30);
    doc.text(`${isPt ? 'PASSO' : 'STEP'} 0${idx + 1}`, boxX + 3.5, y + 5);

    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 20, 20);
    const stepTitle = doc.splitTextToSize(step.name, stepBoxWidth - 7);
    doc.text(stepTitle.slice(0, 2), boxX + 3.5, y + 10.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(90, 85, 80);
    const stepReason = doc.splitTextToSize(step.reason, stepBoxWidth - 7);
    doc.text(stepReason.slice(0, 3), boxX + 3.5, y + 17.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(34, 150, 90);
    doc.text(
      step.timeOfDay?.includes('morning') && step.timeOfDay?.includes('evening')
        ? (isPt ? '☀ Manhã e ☽ Noite' : '☀ Morning & ☽ Night')
        : step.timeOfDay?.includes('morning')
        ? (isPt ? '☀ Apenas de Manhã' : '☀ Morning Routine')
        : (isPt ? '☽ Apenas à Noite' : '☽ Evening Routine'),
      boxX + 3.5,
      y + 25
    );
  });

  y += 34;

  // 7. SAFETY ADVISORY, 24H PATCH TEST & WHAT TO AVOID
  doc.setFillColor(254, 249, 240);
  doc.setDrawColor(240, 200, 110);
  doc.roundedRect(margin, y, contentWidth, 22, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(170, 90, 20);
  doc.text(
    isPt ? 'SEGURANÇA & TESTE DE TOLERÂNCIA DE 24 HORAS:' : 'SAFETY & 24-HOUR PATCH TEST ADVISORY:',
    margin + 4,
    y + 5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(90, 70, 40);
  const safetyText =
    routineResult?.safetyAdvisory ||
    (isPt
      ? 'Efetue um teste de tolerância no antebraço 24 h antes da primeira utilização. Em caso de vermelhidão ou desconforto persistente, suspenda a aplicação e consulte um profissional de saúde. Evite misturar múltiplos ácidos esfoliantes ou retinoides no mesmo dia.'
      : 'Perform a patch test on forearm 24h before first use. If irritation occurs, discontinue use and consult a physician. Avoid aggressive physical scrubs or combining strong active acids simultaneously.');
  const safetyLines = doc.splitTextToSize(safetyText, contentWidth - 8);
  doc.text(safetyLines.slice(0, 3), margin + 4, y + 9.5);

  // 8. PAGE FOOTER (Legal info, CPNP & Verified origin)
  const footerY = pageHeight - 14;
  doc.setDrawColor(210, 205, 195);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY - 2, pageWidth - margin, footerY - 2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(120, 115, 110);
  doc.text(
    isPt
      ? 'Seoul Glow Cosméticos · NIF: PT517892341 · Av. da Liberdade 245, Lisboa · Expedição UE com Notificação CPNP garantida.'
      : 'Seoul Glow Cosmetics · EU Responsible Person Cosmax Europe B.V. · European CPNP compliance & verified origin.',
    margin,
    footerY + 2
  );

  doc.text('Seoul Glow', pageWidth - margin, footerY + 2, { align: 'right' });

  // Generate clean filename
  const cleanDate = new Date().toISOString().slice(0, 10);
  const fileName = `SeoulGlow-Relatorio-Comparativo-${cleanDate}.pdf`;
  doc.save(fileName);
}
