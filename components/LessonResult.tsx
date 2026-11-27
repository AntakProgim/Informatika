import React, { useRef, useState } from 'react';
import { LessonPlan } from '../types';
import { FileText, Clock, Target, BookOpen, Activity, Paperclip, ExternalLink, HelpCircle, Printer, Save, CheckCircle, BarChart3, Briefcase, ListChecks, Download, Loader2, KeyRound, Eye, EyeOff, Globe, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { marked } from 'marked';

interface LessonResultProps {
  plan: LessonPlan;
  onSave?: () => void;
  isSaved?: boolean;
}

const LessonResult: React.FC<LessonResultProps> = ({ plan, onSave, isSaved }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  
  const handleExportTxt = () => {
    let content = `
PAMOKOS PLANAS: ${plan.topic}
Klasė: ${plan.grade}
Trukmė: ${plan.duration}${plan.lessonType ? `\nFormatas: ${plan.lessonType}` : ''}

1. ĮŽANGA
${plan.introduction}

2. PAMOKOS TIKSLAS
${plan.goal}

3. TEORINĖ MEDŽIAGA
${plan.theoryContent}

4. ĮTVIRTINIMO UŽDUOTYS (3 Lygiai)
   I. Pradedantysis (Level 1):
${plan.consolidationTasks.level1.map(t => `   - ${t}`).join('\n')}
   
   II. Vidutinis (Level 2):
${plan.consolidationTasks.level2.map(t => `   - ${t}`).join('\n')}
   
   III. Pažengęs (Level 3):
${plan.consolidationTasks.level3.map(t => `   - ${t}`).join('\n')}

5. PRAKTINĖS UŽDUOTYS (3 Lygiai)
   I. Pradedantysis (Level 1):
${plan.practicalTasks.level1.map(t => `   - ${t}`).join('\n')}
   
   II. Vidutinis (Level 2):
${plan.practicalTasks.level2.map(t => `   - ${t}`).join('\n')}
   
   III. Pažengęs (Level 3):
${plan.practicalTasks.level3.map(t => `   - ${t}`).join('\n')}

6. KONTROLINIAI KLAUSIMAI (REFLEKSIJA)
${plan.controlQuestions.map(q => `- ${q}`).join('\n')}

7. REALŪS PRITAIKYMAI IR ATEITIES PROFESIJOS (UGDYMAS KARJERAI)
${plan.careerIntegration}
    `;

    if (plan.modernApplications && plan.modernApplications.length > 0) {
      content += `\n\nŠiuolaikiniai pritaikymai:\n${plan.modernApplications.map(a => `- ${a}`).join('\n')}`;
    }

    if (plan.futureProfessions && plan.futureProfessions.length > 0) {
      content += `\n\nAteities ir šiuolaikinės profesijos:\n${plan.futureProfessions.map(p => `- ${p.title}: ${p.roleDescription} (Įgūdžiai: ${p.skillsNeeded})`).join('\n')}`;
    }

    if (plan.globalPracticeAlignment && plan.globalPracticeAlignment.length > 0) {
      content += `\n\n8. PASAULINĖS PRAKTIKOS IR STANDARTŲ INTEGRACIJA\n${plan.globalPracticeAlignment.map(g => `- ${g.framework}: ${g.application}`).join('\n')}`;
    }

    if (showAnswerKey && plan.answerKey) {
      content += `\n\nMOKYTOJO ATSAKYMŲ IR SPRENDIMŲ RAKTAS
Įtvirtinimo atsakymai:
  I. Pradedantysis:\n${plan.answerKey.consolidationAnswers.level1.map(a => `  - ${a}`).join('\n')}
  II. Vidutinis:\n${plan.answerKey.consolidationAnswers.level2.map(a => `  - ${a}`).join('\n')}
  III. Pažengęs:\n${plan.answerKey.consolidationAnswers.level3.map(a => `  - ${a}`).join('\n')}

Praktinių užduočių sprendimų gairės:
  I. Pradedantysis:\n${plan.answerKey.practicalSolutions.level1.map(a => `  - ${a}`).join('\n')}
  II. Vidutinis:\n${plan.answerKey.practicalSolutions.level2.map(a => `  - ${a}`).join('\n')}
  III. Pažengęs:\n${plan.answerKey.practicalSolutions.level3.map(a => `  - ${a}`).join('\n')}

Kontrolinių klausimų atsakymai:
${plan.answerKey.controlAnswers.map((a, idx) => `  ${idx + 1}. ${a}`).join('\n')}`;
    }

    if (plan.teacherResources && plan.teacherResources.length > 0) {
        content += `\n\nPAPILDOMA MEDŽIAGA (MOKYTOJO)\n`;
        plan.teacherResources.forEach(res => {
            content += `- [${res.type === 'link' ? 'Nuoroda' : 'Failas'}] ${res.name}\n`;
        });
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Pamoka_${plan.topic.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = async () => {
    if (!contentRef.current) return;
    setIsDownloading(true);
    setPdfError(null);

    try {
      const targetEl = contentRef.current;
      targetEl.classList.add('pdf-export-mode');

      // Yield a frame so the loading spinner and pdf-export-mode styles apply before capture
      await new Promise((resolve) => setTimeout(resolve, 40));

      const elementHeight = targetEl.scrollHeight || targetEl.offsetHeight || 2000;
      // Keep total canvas height safely under browser max canvas limits (~16,384px)
      const safeScale = elementHeight > 7000 ? 1.25 : 1.5;

      const canvas = await html2canvas(targetEl, {
        scale: safeScale,
        useCORS: false,
        allowTaint: false,
        imageTimeout: 2000,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: targetEl.offsetWidth || 800,
        removeContainer: true,
      });

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error("Nepavyko paruošti puslapio vaizdo.");
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 14;
      const contentWidth = pageWidth - 2 * margin;
      const footerHeight = 10;
      const contentHeightPerPage = pageHeight - 2 * margin - footerHeight;
      const imgWidth = contentWidth;

      // Precompute element boundaries relative to the captured container
      const containerRect = targetEl.getBoundingClientRect();
      const domScale = targetEl.offsetWidth > 0 ? canvas.width / targetEl.offsetWidth : safeScale;
      const atomicNodes = Array.from(
        targetEl.querySelectorAll('img, pre, tr, h1, h2, h3, h4, h5, h6, li, p, .break-inside-avoid')
      ) as Element[];

      const elementBounds = atomicNodes
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            top: Math.round((rect.top - containerRect.top) * domScale),
            bottom: Math.round((rect.bottom - containerRect.top) * domScale),
          };
        })
        .filter((b) => b.bottom > b.top);

      const availablePx = Math.floor((contentHeightPerPage * canvas.width) / imgWidth);
      let remainingHeightPx = canvas.height;
      let srcY = 0;
      let pageNum = 1;
      const maxPages = 60;

      while (remainingHeightPx > 0 && pageNum <= maxPages) {
        if (pageNum > 1) {
          pdf.addPage();
        }

        // Page header & footer
        pdf.setFontSize(8);
        pdf.setTextColor(130);
        const safeHeaderTopic = plan.topic.length > 75 ? `${plan.topic.slice(0, 72)}...` : plan.topic;
        pdf.text(`Informatikos pamokos medžiaga: ${safeHeaderTopic}`, margin, 9);
        pdf.text(`Puslapis ${pageNum}`, pageWidth / 2, pageHeight - 5, { align: 'center' });

        let sliceHeightPx = Math.min(remainingHeightPx, availablePx);

        if (remainingHeightPx > sliceHeightPx) {
          const defaultCutY = srcY + sliceHeightPx;
          let bestCutY = defaultCutY;

          for (const bound of elementBounds) {
            // If proposed cut slices right through an element, snap cut before it (if enough page content remains)
            if (defaultCutY > bound.top && defaultCutY < bound.bottom) {
              if (bound.top > srcY + availablePx * 0.25 && bound.top < bestCutY) {
                bestCutY = bound.top;
              }
            }
          }

          sliceHeightPx = Math.round(bestCutY - srcY);
          // Strict forward progress guarantee so loop can never stall
          if (sliceHeightPx < Math.floor(availablePx * 0.2)) {
            sliceHeightPx = availablePx;
          }
        }

        sliceHeightPx = Math.max(1, Math.min(sliceHeightPx, remainingHeightPx));

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = sliceHeightPx;

        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) {
          break;
        }

        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(
          canvas,
          0,
          srcY,
          canvas.width,
          sliceHeightPx,
          0,
          0,
          tempCanvas.width,
          sliceHeightPx
        );

        const sliceImgData = tempCanvas.toDataURL('image/jpeg', 0.92);
        const sliceHeightPdf = (sliceHeightPx * imgWidth) / canvas.width;

        pdf.addImage(sliceImgData, 'JPEG', margin, margin, imgWidth, sliceHeightPdf);

        srcY += sliceHeightPx;
        remainingHeightPx -= sliceHeightPx;
        pageNum++;

        // Yield briefly between pages so the browser stays responsive
        await new Promise((resolve) => setTimeout(resolve, 5));
      }

      const safeFilename = (plan.topic || 'Planas')
        .replace(/[^\p{L}\p{N}_-]+/gu, '_')
        .replace(/^_+|_+$/g, '') || 'Pamokos_planas';
      pdf.save(`Pamoka_${safeFilename}.pdf`);
    } catch (error: any) {
      console.error("PDF generation failed:", error);
      setPdfError("Nepavyko sugeneruoti PDF failo. Galite paspausti „Spausdinti“ ir pasirinkti „Išsaugoti kaip PDF“.");
    } finally {
      if (contentRef.current) {
        contentRef.current.classList.remove('pdf-export-mode');
      }
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const renderTheoryContent = () => {
    try {
      // Configure marked for better rendering of nested structures and tables
      marked.setOptions({
        gfm: true,
        breaks: true,
        pedantic: false
      });
      const html = marked.parse(plan.theoryContent) as string;
      return { __html: html };
    } catch (e) {
      return { __html: plan.theoryContent };
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden print:shadow-none print:border-none">
      {/* Header Actions */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{plan.topic}</h2>
          <p className="text-sm text-gray-500">
            {plan.grade} • {plan.duration}
            {plan.lessonType ? ` • ${plan.lessonType}` : ''}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {plan.answerKey && (
            <button
              type="button"
              onClick={() => setShowAnswerKey((prev) => !prev)}
              className={`inline-flex items-center px-3 py-2 border shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors ${
                showAnswerKey
                  ? 'bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
              title={showAnswerKey ? 'Slėpti mokytojo atsakymų raktą (PDF ir spaudinys bus be atsakymų)' : 'Rodyti mokytojo atsakymų raktą'}
            >
              <KeyRound className="h-4 w-4 mr-1.5 text-amber-600" />
              {showAnswerKey ? 'Slėpti atsakymus' : 'Mokytojo raktas'}
              {showAnswerKey ? <EyeOff className="h-3.5 w-3.5 ml-1.5 opacity-70" /> : <Eye className="h-3.5 w-3.5 ml-1.5 opacity-70" />}
            </button>
          )}
           {onSave && (
            <button 
              onClick={onSave}
              disabled={isSaved}
              className={`inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ${isSaved ? 'bg-green-100 text-green-800 cursor-default' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              {isSaved ? <CheckCircle className="h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              {isSaved ? 'Išsaugota' : 'Išsaugoti'}
            </button>
          )}
          <button 
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {isDownloading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            PDF
          </button>
          <button 
            onClick={handleExportTxt}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <FileText className="h-4 w-4 mr-2" />
            TXT
          </button>
          <button 
            onClick={handlePrint}
            className="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <Printer className="h-4 w-4 mr-2" />
            Spausdinti
          </button>
        </div>
      </div>

      {pdfError && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-3 text-sm text-red-700 print:hidden">
          {pdfError}
        </div>
      )}

      {/* Print-only Header */}
      <div className="hidden print:block px-6 py-4 border-b border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900">{plan.topic}</h1>
          <p className="text-lg text-gray-600 mt-2">
            {plan.grade} • {plan.duration}
            {plan.lessonType ? ` • ${plan.lessonType}` : ''}
          </p>
      </div>

      {/* Content for Capture */}
      <div ref={contentRef} className="bg-white pdf-content-container">
        <div className="p-6 md:p-8 space-y-8 print:p-6 print:space-y-6">
            
            {/* Intro & Goal */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-1 print:gap-4">
            <div className="bg-blue-50 p-5 rounded-lg border border-blue-100 print:border print:bg-white print:p-0 print:border-none">
                <h3 className="text-lg font-semibold text-blue-900 flex items-center mb-3 print:text-black">
                <Clock className="h-5 w-5 mr-2 print:hidden" />
                1. Įžanga
                </h3>
                <p className="text-gray-700 leading-relaxed print:text-black">{plan.introduction}</p>
            </div>
            <div className="bg-green-50 p-5 rounded-lg border border-green-100 print:border print:bg-white print:p-0 print:border-none">
                <h3 className="text-lg font-semibold text-green-900 flex items-center mb-3 print:text-black">
                <Target className="h-5 w-5 mr-2 print:hidden" />
                2. Pamokos tikslas
                </h3>
                <p className="text-gray-700 leading-relaxed print:text-black">{plan.goal}</p>
            </div>
            </div>

            {/* Theory */}
            <div className="theory-section">
            <h3 className="text-xl font-bold text-gray-900 flex items-center mb-4 border-b pb-2 print:border-none">
                <BookOpen className="h-6 w-6 mr-2 text-primary print:hidden" />
                3. Teorinė medžiaga
            </h3>
            {/* Styled to support markdown content. Added prose-pre classes to ensure code blocks have visible text. */}
            <div className="prose prose-slate max-w-none text-gray-800 break-words bg-white p-6 rounded-lg border border-gray-200 shadow-sm prose-pre:bg-gray-800 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded-lg prose-pre:overflow-x-auto prose-table:w-full prose-table:border-collapse prose-th:bg-gray-50 prose-th:border prose-th:border-gray-200 prose-th:p-3 prose-td:border prose-td:border-gray-200 prose-td:p-3 prose-img:max-w-full prose-img:h-auto prose-img:rounded-lg print:bg-white print:p-0 print:border-none print:shadow-none print:prose-pre:bg-transparent print:prose-pre:text-black print:prose-pre:border print:prose-pre:border-gray-300">
                 <div dangerouslySetInnerHTML={renderTheoryContent()} />
            </div>
            </div>

            {/* Consolidation (Differentiated) */}
            <div className="break-inside-avoid">
                <h3 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                <HelpCircle className="h-5 w-5 mr-2 text-purple-600 print:hidden" />
                4. Įtvirtinimas (Teorijos patikrinimas - 3 lygiai)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-1 print:gap-4">
                {/* Level 1 */}
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 print:bg-white print:border-gray-200">
                    <h4 className="font-bold text-purple-900 mb-2 border-b border-purple-200 pb-1">I. Pradedantysis</h4>
                    <ul className="list-disc list-outside pl-4 space-y-2">
                        {plan.consolidationTasks.level1.map((task, i) => (
                            <li key={i} className="text-gray-800 text-sm">{task}</li>
                        ))}
                    </ul>
                </div>
                {/* Level 2 */}
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 print:bg-white print:border-gray-200">
                    <h4 className="font-bold text-purple-900 mb-2 border-b border-purple-200 pb-1">II. Vidutinis</h4>
                    <ul className="list-disc list-outside pl-4 space-y-2">
                        {plan.consolidationTasks.level2.map((task, i) => (
                            <li key={i} className="text-gray-800 text-sm">{task}</li>
                        ))}
                    </ul>
                </div>
                {/* Level 3 */}
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 print:bg-white print:border-gray-200">
                    <h4 className="font-bold text-purple-900 mb-2 border-b border-purple-200 pb-1">III. Pažengęs</h4>
                    <ul className="list-disc list-outside pl-4 space-y-2">
                        {plan.consolidationTasks.level3.map((task, i) => (
                            <li key={i} className="text-gray-800 text-sm">{task}</li>
                        ))}
                    </ul>
                </div>
                </div>
            </div>

            {/* Practical Tasks (Differentiated) */}
            <div className="break-inside-avoid">
                <h3 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                <Activity className="h-5 w-5 mr-2 text-orange-600 print:hidden" />
                5. Praktinės užduotys (Savarankiškas darbas)
                </h3>
                
                <div className="space-y-4">
                    {/* Level 1 */}
                    <div className="flex flex-col md:flex-row gap-4 bg-orange-50 p-4 rounded-lg border border-orange-100 print:bg-white print:border-gray-200">
                        <div className="md:w-48 flex-shrink-0">
                            <span className="inline-block px-3 py-1 rounded-full bg-orange-200 text-orange-800 text-xs font-bold uppercase">
                                1 Lygis: Pradedantysis
                            </span>
                        </div>
                        <div className="flex-grow">
                            <ul className="list-decimal list-outside pl-4 space-y-2">
                                {plan.practicalTasks.level1.map((task, i) => (
                                    <li key={i} className="text-gray-800 text-sm">{task}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Level 2 */}
                    <div className="flex flex-col md:flex-row gap-4 bg-orange-50 p-4 rounded-lg border border-orange-100 print:bg-white print:border-gray-200">
                        <div className="md:w-48 flex-shrink-0">
                            <span className="inline-block px-3 py-1 rounded-full bg-orange-200 text-orange-800 text-xs font-bold uppercase">
                                2 Lygis: Vidutinis
                            </span>
                        </div>
                        <div className="flex-grow">
                            <ul className="list-decimal list-outside pl-4 space-y-2">
                                {plan.practicalTasks.level2.map((task, i) => (
                                    <li key={i} className="text-gray-800 text-sm">{task}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Level 3 */}
                    <div className="flex flex-col md:flex-row gap-4 bg-orange-50 p-4 rounded-lg border border-orange-100 print:bg-white print:border-gray-200">
                        <div className="md:w-48 flex-shrink-0">
                            <span className="inline-block px-3 py-1 rounded-full bg-orange-200 text-orange-800 text-xs font-bold uppercase">
                                3 Lygis: Pažengęs
                            </span>
                        </div>
                        <div className="flex-grow">
                            <ul className="list-decimal list-outside pl-4 space-y-2">
                                {plan.practicalTasks.level3.map((task, i) => (
                                    <li key={i} className="text-gray-800 text-sm">{task}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                
                <div className="mt-6 flex items-start gap-3 text-sm text-gray-500 bg-gray-50 p-4 rounded border border-gray-200">
                    <BarChart3 className="h-5 w-5 flex-shrink-0" />
                    <p>
                        <strong>Vertinimas:</strong> Mokytojas stebi mokinių darbą ir pažangą atliekant pasirinkto lygio užduotis. 
                        Formali vertinimo lentelė nenaudojama, skatinamas formuojamasis vertinimas.
                    </p>
                </div>
            </div>

            <div className="space-y-6">
                {/* Control Questions */}
                <div className="bg-indigo-50 p-5 rounded-lg border border-indigo-100 print:bg-white print:border-gray-200 break-inside-avoid">
                    <h3 className="text-lg font-bold text-indigo-900 flex items-center mb-3">
                        <ListChecks className="h-5 w-5 mr-2 print:hidden" />
                        6. Kontroliniai klausimai (Refleksija)
                    </h3>
                    <ul className="list-disc list-outside pl-4 space-y-2">
                        {plan.controlQuestions.map((q, idx) => (
                            <li key={idx} className="text-gray-800 text-sm">{q}</li>
                        ))}
                    </ul>
                </div>

                {/* Career Integration, Modern Applications & Future Professions */}
                <div className="bg-teal-50 p-5 rounded-lg border border-teal-100 print:bg-white print:border-gray-200 break-inside-avoid space-y-5">
                    <div>
                        <h3 className="text-lg font-bold text-teal-900 flex items-center mb-2">
                            <Briefcase className="h-5 w-5 mr-2 print:hidden" />
                            7. Realūs pritaikymai ir ateities profesijos (Ugdymas karjerai)
                        </h3>
                        <p className="text-gray-800 text-sm leading-relaxed">
                            {plan.careerIntegration}
                        </p>
                    </div>

                    {plan.modernApplications && plan.modernApplications.length > 0 && (
                        <div className="bg-white p-4 rounded-lg border border-teal-200 print:bg-white print:border-gray-200">
                            <h4 className="text-sm font-bold text-teal-900 flex items-center mb-2">
                                <Globe className="h-4 w-4 mr-1.5 text-teal-700 print:hidden" />
                                Šiuolaikiniai pritaikymai pasaulyje ir Lietuvoje
                            </h4>
                            <ul className="list-disc list-outside pl-4 space-y-1.5">
                                {plan.modernApplications.map((app, idx) => (
                                    <li key={idx} className="text-gray-800 text-sm">{app}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {plan.futureProfessions && plan.futureProfessions.length > 0 && (
                        <div>
                            <h4 className="text-sm font-bold text-teal-900 flex items-center mb-2.5">
                                <Sparkles className="h-4 w-4 mr-1.5 text-teal-700 print:hidden" />
                                Ateities ir šiuolaikinės profesijos
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 print:grid-cols-1">
                                {plan.futureProfessions.map((prof, idx) => (
                                    <div key={idx} className="bg-white p-3.5 rounded-lg border border-teal-200 shadow-sm print:border-gray-300">
                                        <h5 className="font-bold text-teal-900 text-sm mb-1">{prof.title}</h5>
                                        <p className="text-xs text-gray-700 leading-relaxed mb-2">{prof.roleDescription}</p>
                                        <p className="text-[11px] text-teal-800 bg-teal-50 px-2 py-1 rounded border border-teal-100 print:bg-white print:border-gray-200">
                                            <span className="font-semibold">Įgūdžiai:</span> {prof.skillsNeeded}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Global Practices Alignment */}
                {plan.globalPracticeAlignment && plan.globalPracticeAlignment.length > 0 && (
                    <div className="bg-slate-50 p-5 rounded-lg border border-slate-200 print:bg-white print:border-gray-200 break-inside-avoid">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center mb-3">
                            <Globe className="h-5 w-5 mr-2 text-blue-600 print:hidden" />
                            8. Pasaulinės praktikos ir standartų integracija
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 print:grid-cols-1">
                            {plan.globalPracticeAlignment.map((item, idx) => (
                                <div key={idx} className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-sm print:border-gray-300">
                                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide mb-1">
                                        {item.framework}
                                    </h4>
                                    <p className="text-xs text-gray-700 leading-relaxed">
                                        {item.application}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Teacher Answer Key (Visible only when toggled on) */}
            {showAnswerKey && plan.answerKey && (
                <div className="bg-amber-50 p-5 rounded-lg border border-amber-200 print:bg-white print:border-gray-300 space-y-5 break-inside-avoid">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
                        <h3 className="text-lg font-bold text-amber-900 flex items-center">
                            <KeyRound className="h-5 w-5 mr-2 text-amber-700 print:hidden" />
                            Mokytojo atsakymų ir sprendimų raktas
                        </h3>
                        <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2.5 py-1 rounded border border-amber-200 print:hidden">
                            Įtraukiama į PDF ir spaudinį, kol įjungta
                        </span>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h4 className="text-sm font-bold text-amber-900 mb-2">Įtvirtinimo užduočių atsakymai</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 print:grid-cols-1">
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <h5 className="font-semibold text-amber-900 text-xs uppercase mb-1.5">I. Pradedantysis</h5>
                                    <ul className="list-disc list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.consolidationAnswers.level1.map((ans, i) => (
                                            <li key={i} className="text-xs text-gray-800">{ans}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <h5 className="font-semibold text-amber-900 text-xs uppercase mb-1.5">II. Vidutinis</h5>
                                    <ul className="list-disc list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.consolidationAnswers.level2.map((ans, i) => (
                                            <li key={i} className="text-xs text-gray-800">{ans}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <h5 className="font-semibold text-amber-900 text-xs uppercase mb-1.5">III. Pažengęs</h5>
                                    <ul className="list-disc list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.consolidationAnswers.level3.map((ans, i) => (
                                            <li key={i} className="text-xs text-gray-800">{ans}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-amber-900 mb-2">Praktinių užduočių sprendimai ir gairės</h4>
                            <div className="space-y-2.5">
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <span className="inline-block text-xs font-bold text-amber-900 uppercase mb-1">1 Lygis: Pradedantysis</span>
                                    <ul className="list-decimal list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.practicalSolutions.level1.map((sol, i) => (
                                            <li key={i} className="text-xs text-gray-800 whitespace-pre-wrap">{sol}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <span className="inline-block text-xs font-bold text-amber-900 uppercase mb-1">2 Lygis: Vidutinis</span>
                                    <ul className="list-decimal list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.practicalSolutions.level2.map((sol, i) => (
                                            <li key={i} className="text-xs text-gray-800 whitespace-pre-wrap">{sol}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                                    <span className="inline-block text-xs font-bold text-amber-900 uppercase mb-1">3 Lygis: Pažengęs</span>
                                    <ul className="list-decimal list-outside pl-4 space-y-1.5">
                                        {plan.answerKey.practicalSolutions.level3.map((sol, i) => (
                                            <li key={i} className="text-xs text-gray-800 whitespace-pre-wrap">{sol}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-lg border border-amber-200">
                            <h4 className="text-sm font-bold text-amber-900 mb-1.5">Kontrolinių klausimų („Exit tickets“) etaloniniai atsakymai</h4>
                            <ol className="list-decimal list-outside pl-4 space-y-1.5">
                                {plan.answerKey.controlAnswers.map((ans, i) => (
                                    <li key={i} className="text-xs text-gray-800">{ans}</li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            )}
            
            {/* User Attached Resources */}
            {plan.teacherResources && plan.teacherResources.length > 0 && (
                <div className="border-t pt-6 break-inside-avoid">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                        <Paperclip className="h-5 w-5 mr-2 text-gray-600 print:hidden" />
                        Papildoma mokytojo medžiaga
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {plan.teacherResources.map((res, i) => (
                            <li key={i} className="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-200 print:bg-white print:border-gray-300">
                                {res.type === 'link' ? (
                                    <ExternalLink className="h-4 w-4 text-primary mr-3 flex-shrink-0 print:hidden" />
                                ) : (
                                    <FileText className="h-4 w-4 text-red-500 mr-3 flex-shrink-0 print:hidden" />
                                )}
                                <div className="overflow-hidden">
                                    {res.type === 'link' ? (
                                        <a href={res.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline truncate block print:text-black print:no-underline">
                                            {res.name} <span className="print:inline hidden text-xs text-gray-500">({res.url})</span>
                                        </a>
                                    ) : (
                                        <span className="text-sm text-gray-700 truncate block">{res.name}</span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default LessonResult;