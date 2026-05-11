import { toPng, toJpeg } from "html-to-image";
import { ExportFormat, ProcessedData } from "../types/weather";
import { EXPORT_OPTIONS } from "../constants/weather";
import { generateMarkdownReport, generateTsvReport } from "../utils/weatherUtils";

export const captureTable = async (
  element: HTMLDivElement | null,
  format: ExportFormat,
  processedData: ProcessedData | null,
  addLog: (msg: string) => void
) => {
  if (!element || !processedData) return null;

  addLog(`Generating ${format.toUpperCase()}...`);

  try {
    if (format === 'markdown') {
      const md = generateMarkdownReport(processedData);
      await navigator.clipboard.writeText(md);
      addLog("Markdown copied to clipboard.");
      return { type: 'text' as const, content: md };
    }
    
    if (format === 'tsv') {
      const tsv = generateTsvReport(processedData);
      return { type: 'text' as const, content: tsv };
    }

    const options = {
      ...(format === 'png' ? EXPORT_OPTIONS.PNG : EXPORT_OPTIONS.JPEG),
      skipFonts: true,
      style: {
        fontFamily: "Verdana, Geneva, sans-serif"
      },
      filter: (node: Node) => {
        if (node instanceof HTMLElement && (node.tagName === 'STYLE' || node.tagName === 'LINK')) {
          return false;
        }
        return true;
      }
    };

    const dataUrl = format === 'png'
      ? await toPng(element, options)
      : await toJpeg(element, options);

    return { type: 'image' as const, content: dataUrl };
  } catch (err) {
    addLog("Capture failed.");
    console.error(err);
    return null;
  }
};

export const downloadImage = (content: string, format: ExportFormat, addLog: (msg: string) => void, isText: boolean = false) => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  
  const yymmdd = istDate.toISOString().slice(2, 10).replace(/-/g, '');
  const hhmm = istDate.toISOString().slice(11, 16).replace(/:/g, '');
  
  const fileName = `vid_obs_${yymmdd}_${hhmm}`;
  const link = document.createElement("a");
  
  let ext: string = format;
  if(format === 'markdown') ext = 'md';
  
  link.download = `${fileName}.${ext}`;
  
  if (isText) {
    const encodedUri = encodeURI("data:text/plain;charset=utf-8," + content);
    link.href = encodedUri;
  } else {
    link.href = content;
  }
  
  link.click();
  addLog("Export complete.");
};

export const shareWhatsApp = async (
  result: { type: 'text' | 'image'; content: string },
  format: ExportFormat,
  addLog: (msg: string) => void
) => {
  if (result.type === 'text') {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(result.content)}`, '_blank');
    addLog("Text shared.");
    return;
  }

  // Handle Image Sharing
  if (navigator.share) {
    try {
      const now = new Date();
      const istDate = new Date(now.getTime() + (5.5 * 60 * 60 * 1000));
      const yymmdd = istDate.toISOString().slice(2, 10).replace(/-/g, '');
      const hhmm = istDate.toISOString().slice(11, 16).replace(/:/g, '');
      const fileName = `vid_obs_${yymmdd}_${hhmm}`;

      const response = await fetch(result.content);
      const blob = await response.blob();
      const file = new File([blob], `${fileName}.${format}`, { type: `image/${format}` });

      // Check if the browser actually supports sharing this specific file
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'RMC Nagpur OBS',
          text: '', // No captions as requested
        });
        addLog("Image shared.");
      } else {
        throw new Error("File sharing not supported by this browser.");
      }
    } catch (e) {
      console.warn("Share failed, falling back to link:", e);
      addLog("Device doesn't support direct image sharing.");
      // Fallback to text link if image sharing fails
      const fallbackMsg = `Latest Vidarbha Weather Observations 🌦️\nView live at imdnagpur.gov.in`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(fallbackMsg)}`, '_blank');
    }
  } else {
    addLog("Browser doesn't support native sharing.");
    const fallbackMsg = `Latest Vidarbha Weather Observations 🌦️\nView live at imdnagpur.gov.in`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(fallbackMsg)}`, '_blank');
  }
};
