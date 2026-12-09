import { jsPDF } from 'jspdf';

export const generateRecommendationPDF = (recommendation) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  const farmer = recommendation.farmer || {};
  const crop = recommendation.cropData || {};
  const soil = recommendation.soilData || {};
  const env = recommendation.envData || {};
  const pred = recommendation.prediction || {};
  const dateStr = new Date(recommendation.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // 1. Header Banner
  doc.setFillColor(25, 135, 84); // #198754 Primary Green
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('AgroFert AI', margin, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Smart Fertilizer Decisions for Better Farming | Official Agronomic Prescription', margin, 20);

  doc.setFontSize(8);
  doc.text(`Report ID: #${(recommendation._id || 'REC-2026').substring(0, 10).toUpperCase()}`, pageWidth - margin - 50, 13);
  doc.text(`Generated: ${dateStr}`, pageWidth - margin - 50, 20);

  let y = 36;

  // 2. Farmer & Crop Profile Section
  doc.setTextColor(20, 83, 45); // Dark Green
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Farmer & Field Profile', margin, y);
  y += 6;

  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 22, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');

  doc.text(`Farmer Name: ${farmer.name || 'Registered Farmer'}`, margin + 4, y + 6);
  doc.text(`Location: ${env.district || 'District'}, ${env.state || 'State'}`, margin + 4, y + 12);
  doc.text(`Target Crop: ${crop.cropName} (${crop.variety || 'Standard'})`, margin + 4, y + 18);

  const col2 = margin + 100;
  doc.text(`Land Area: ${crop.landArea} ${crop.areaUnit || 'acres'}`, col2, y + 6);
  doc.text(`Growth Stage: ${crop.growthStage || 'Vegetative'}`, col2, y + 12);
  doc.text(`Irrigation: ${crop.irrigationType || 'Drip'}`, col2, y + 18);

  y += 28;

  // 3. Soil Health & Chemical Parameters
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Soil Test Chemistry & Environmental Parameters', margin, y);
  y += 6;

  doc.roundedRect(margin, y, pageWidth - margin * 2, 20, 2, 2, 'FD');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);

  doc.text(`Nitrogen (N): ${soil.nitrogen} kg/ha (${pred.soilAnalysis?.nitrogenStatus || 'Optimal'})`, margin + 4, y + 6);
  doc.text(`Phosphorus (P): ${soil.phosphorus} kg/ha (${pred.soilAnalysis?.phosphorusStatus || 'Optimal'})`, margin + 4, y + 12);
  doc.text(`Potassium (K): ${soil.potassium} kg/ha (${pred.soilAnalysis?.potassiumStatus || 'Optimal'})`, margin + 4, y + 18);

  doc.text(`Soil pH: ${soil.ph} (${pred.soilAnalysis?.phStatus || 'Neutral'})`, col2, y + 6);
  doc.text(`Soil Type: ${soil.soilType} (Moisture: ${soil.moisture || 35}%)`, col2, y + 12);
  doc.text(`Climate: Temp ${env.temperature || 28}°C | Humid ${env.humidity || 65}% | Rain ${env.rainfall || 100}mm`, col2, y + 18);

  y += 26;

  // 4. Recommendation Prescription
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('3. AI Fertilizer Prescription & Dosages', margin, y);
  y += 6;

  // Recommendation Badge Card
  doc.setFillColor(220, 252, 231); // Light Green #DCFCE7
  doc.setDrawColor(25, 135, 84);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 14, 2, 2, 'FD');

  doc.setTextColor(20, 83, 45);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Primary Recommended Fertilizer: ${pred.primaryFertilizer}`, margin + 5, y + 9);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Model Source: ${pred.modelSource || 'Machine Learning'} | Confidence: ${pred.confidence || 95}%`, col2 - 20, y + 9);

  y += 18;

  // Prescriptions Table
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('Fertilizer Name', margin + 3, y + 5);
  doc.text('Total Dose (Kg / Bags)', margin + 65, y + 5);
  doc.text('Application Method & Timing', margin + 115, y + 5);
  y += 7;

  doc.setFont('helvetica', 'normal');
  const items = pred.fertilizerPrescription || [];
  items.forEach((item) => {
    doc.setFillColor(255, 255, 255);
    doc.rect(margin, y, pageWidth - margin * 2, 10, 'F');
    doc.text(`${item.fertilizerName}`, margin + 3, y + 5);
    doc.text(`${item.quantityKg} kg (${item.bagsRecommended})`, margin + 65, y + 5);
    doc.text(`${item.applicationTiming.substring(0, 42)}...`, margin + 115, y + 5);
    doc.line(margin, y + 10, pageWidth - margin, y + 10);
    y += 10;
  });

  y += 6;

  // 5. Split Application Schedule
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('4. Recommended Application Schedule', margin, y);
  y += 6;

  (pred.applicationSchedule || []).forEach((sched, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(25, 135, 84);
    doc.text(`• Stage ${idx + 1}: ${sched.stage} (${sched.timing})`, margin + 2, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(`  Dose: ${sched.quantityKg} kg ${sched.fertilizer} | Action: ${sched.instruction}`, margin + 2, y);
    y += 5;
  });

  y += 4;

  // 6. Precautions & Alerts
  doc.setTextColor(180, 83, 9); // Amber
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('5. Agronomic Precautions & Warnings', margin, y);
  y += 6;

  (pred.precautions || []).slice(0, 3).forEach((prec) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`- ${prec}`, margin + 2, y);
    y += 4.5;
  });

  // Footer Disclaimer
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('AgroFert AI is an AI-assisted decision support system. Recommendations adhere to validated soil science principles.', margin, 285);
  doc.text('Generated by AgroFert AI Agronomic Platform | Confidential Agronomic Report', pageWidth - margin - 85, 285);

  doc.save(`AgroFert_Prescription_${crop.cropName || 'Crop'}_${Date.now()}.pdf`);
};
