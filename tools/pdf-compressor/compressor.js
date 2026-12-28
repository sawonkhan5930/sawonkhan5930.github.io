/* Client-side PDF Size-Limit Compressor (runs 100% in browser via pdf.js + pdf-lib) */
(function () {
  "use strict";

  const { PDFDocument } = window.PDFLib;
  const pdfjsLib = window.pdfjsLib;
  pdfjsLib.GlobalWorkerOptions.workerSrc = "./vendor/pdf.worker.min.js";

  const LEVELS = [
    { dpi: 200, quality: 0.88, gray: false },
    { dpi: 175, quality: 0.84, gray: false },
    { dpi: 150, quality: 0.80, gray: false },
    { dpi: 140, quality: 0.74, gray: false },
    { dpi: 130, quality: 0.68, gray: false },
    { dpi: 120, quality: 0.62, gray: false },
    { dpi: 110, quality: 0.56, gray: false },
    { dpi: 100, quality: 0.50, gray: false },
    { dpi: 90, quality: 0.44, gray: false },
    { dpi: 80, quality: 0.38, gray: false },
    { dpi: 72, quality: 0.32, gray: false },
    { dpi: 64, quality: 0.26, gray: false },
    { dpi: 56, quality: 0.22, gray: false },
    { dpi: 48, quality: 0.18, gray: true },
    { dpi: 40, quality: 0.14, gray: true },
    { dpi: 32, quality: 0.10, gray: true },
  ];

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function parseTargetBytes(value, unit) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) {
      throw new Error("Target size must be greater than 0.");
    }
    const mult = unit === "MB" ? 1024 * 1024 : 1024;
    return Math.floor(n * mult);
  }

  function canvasToJpegBytes(canvas, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            reject(new Error("Failed to encode page image."));
            return;
          }
          resolve(new Uint8Array(await blob.arrayBuffer()));
        },
        "image/jpeg",
        quality
      );
    });
  }

  function applyGrayscale(ctx, width, height) {
    const imgData = ctx.getImageData(0, 0, width, height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  async function tryLossless(rawBytes) {
    const src = await PDFDocument.load(rawBytes, { ignoreEncryption: false });
    src.setTitle("");
    src.setAuthor("");
    src.setSubject("");
    src.setKeywords([]);
    src.setProducer("");
    src.setCreator("");
    const cleaned = await src.save({ useObjectStreams: true });
    return { bytes: cleaned, pageCount: src.getPageCount() };
  }

  async function buildRasterizedPdf(pdfJsDoc, cfg, onPageProgress, cancelCheck) {
    const outPdf = await PDFDocument.create();
    const numPages = pdfJsDoc.numPages;
    const scale = cfg.dpi / 72.0;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });

    for (let p = 1; p <= numPages; p++) {
      if (cancelCheck && cancelCheck()) {
        throw new Error("CANCELLED");
      }
      if (onPageProgress) {
        onPageProgress(p, numPages);
      }
      const page = await pdfJsDoc.getPage(p);
      const baseVp = page.getViewport({ scale: 1.0 });
      const renderVp = page.getViewport({ scale });

      canvas.width = Math.max(1, Math.round(renderVp.width));
      canvas.height = Math.max(1, Math.round(renderVp.height));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
      if (cfg.gray) {
        applyGrayscale(ctx, canvas.width, canvas.height);
      }

      const jpgBytes = await canvasToJpegBytes(canvas, cfg.quality);
      const embedded = await outPdf.embedJpg(jpgBytes);
      const outPage = outPdf.addPage([baseVp.width, baseVp.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseVp.width,
        height: baseVp.height,
      });
    }

    return await outPdf.save({ useObjectStreams: true });
  }

  async function compressPdfFile(file, targetBytes, mode, onProgress, cancelCheck) {
    const rawBuffer = await file.arrayBuffer();
    const rawBytes = new Uint8Array(rawBuffer);
    const originalSize = rawBytes.byteLength;

    onProgress(1, 10, "Analyzing PDF structure...");

    let losslessBytes = rawBytes;
    let pageCount = 1;
    try {
      const res = await tryLossless(rawBytes);
      losslessBytes = res.bytes;
      pageCount = res.pageCount;
    } catch (err) {
      if (String(err?.message || "").toLowerCase().includes("encrypted")) {
        throw new Error("Password-protected / encrypted PDFs are not supported in browser mode.");
      }
      // Fall back to rawBytes if pdf-lib load fails on exotic PDFs
    }

    if (originalSize <= targetBytes && losslessBytes.byteLength >= originalSize) {
      onProgress(10, 10, "Already within target size.");
      return {
        bytes: rawBytes,
        originalSize,
        finalSize: originalSize,
        metTarget: true,
        pageCount,
        strategy: "Already within limit",
      };
    }

    if (mode !== "rasterize" && losslessBytes.byteLength <= targetBytes) {
      onProgress(10, 10, "Target reached losslessly!");
      return {
        bytes: losslessBytes,
        originalSize,
        finalSize: losslessBytes.byteLength,
        metTarget: true,
        pageCount,
        strategy: "Lossless cleanup (vector text preserved)",
      };
    }

    if (mode === "lossless") {
      const best = losslessBytes.byteLength < originalSize ? losslessBytes : rawBytes;
      onProgress(10, 10, "Completed lossless pass.");
      return {
        bytes: best,
        originalSize,
        finalSize: best.byteLength,
        metTarget: best.byteLength <= targetBytes,
        pageCount,
        strategy: "Lossless cleanup only",
      };
    }

    // Adaptive binary search via pdf.js rasterization + pdf-lib assembly
    const loadingTask = pdfjsLib.getDocument({ data: rawBytes.slice() });
    const pdfJsDoc = await loadingTask.promise;
    pageCount = pdfJsDoc.numPages;

    try {
      let bestValidBytes = null;
      let bestValidCfg = null;
      let smallestBytes = losslessBytes.byteLength < originalSize ? losslessBytes : rawBytes;
      let smallestCfg = null;

      // Probe minimum setting first
      const minIdx = LEVELS.length - 1;
      const minCfg = LEVELS[minIdx];
      onProgress(
        2,
        10,
        `Probing minimum achievable size (${minCfg.dpi} DPI, Q=${Math.round(minCfg.quality * 100)})...`
      );
      const minBytes = await buildRasterizedPdf(pdfJsDoc, minCfg, null, cancelCheck);
      if (minBytes.byteLength < smallestBytes.byteLength) {
        smallestBytes = minBytes;
        smallestCfg = minCfg;
      }

      if (minBytes.byteLength <= targetBytes) {
        bestValidBytes = minBytes;
        bestValidCfg = minCfg;

        let lo = 0;
        let hi = minIdx - 1;
        let step = 3;
        while (lo <= hi) {
          if (cancelCheck && cancelCheck()) throw new Error("CANCELLED");
          const mid = Math.floor((lo + hi) / 2);
          const cfg = LEVELS[mid];
          onProgress(
            Math.min(9, step),
            10,
            `Testing ${cfg.dpi} DPI, quality ${Math.round(cfg.quality * 100)}%${cfg.gray ? " (grayscale)" : ""}...`
          );
          const candidate = await buildRasterizedPdf(pdfJsDoc, cfg, null, cancelCheck);
          if (candidate.byteLength < smallestBytes.byteLength) {
            smallestBytes = candidate;
            smallestCfg = cfg;
          }
          if (candidate.byteLength <= targetBytes) {
            bestValidBytes = candidate;
            bestValidCfg = cfg;
            hi = mid - 1; // Try higher quality
          } else {
            lo = mid + 1; // Compress further
          }
          step++;
        }
      }

      onProgress(10, 10, bestValidBytes ? "Target limit achieved!" : "Saved smallest achievable PDF.");
      if (bestValidBytes && bestValidCfg) {
        return {
          bytes: bestValidBytes,
          originalSize,
          finalSize: bestValidBytes.byteLength,
          metTarget: true,
          pageCount,
          strategy: `Adaptive ${bestValidCfg.dpi} DPI · Q${Math.round(bestValidCfg.quality * 100)}${bestValidCfg.gray ? " · Grayscale" : ""}`,
        };
      }

      return {
        bytes: smallestBytes,
        originalSize,
        finalSize: smallestBytes.byteLength,
        metTarget: smallestBytes.byteLength <= targetBytes,
        pageCount,
        strategy: smallestCfg
          ? `Minimum possible (${smallestCfg.dpi} DPI · Q${Math.round(smallestCfg.quality * 100)})`
          : "Lossless minimum",
      };
    } finally {
      await pdfJsDoc.destroy();
    }
  }

  window.ClientPdfCompressor = {
    compressPdfFile,
    formatBytes,
    parseTargetBytes,
  };
})();
