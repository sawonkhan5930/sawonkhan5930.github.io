/* Client-side PDF & Photo Size-Limit Compressor (runs 100% in browser) */
(function () {
  "use strict";

  const { PDFDocument } = window.PDFLib;
  const pdfjsLib = window.pdfjsLib;
  pdfjsLib.GlobalWorkerOptions.workerSrc = "./vendor/pdf.worker.min.js";

  const PDF_LEVELS = [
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

  // Ordered best quality -> smallest size
  const PHOTO_LOSSY_LEVELS = [
    { scale: 1.0, quality: 0.94 },
    { scale: 1.0, quality: 0.88 },
    { scale: 1.0, quality: 0.82 },
    { scale: 1.0, quality: 0.74 },
    { scale: 1.0, quality: 0.65 },
    { scale: 1.0, quality: 0.55 },
    { scale: 1.0, quality: 0.45 },
    { scale: 0.85, quality: 0.75 },
    { scale: 0.75, quality: 0.68 },
    { scale: 0.65, quality: 0.62 },
    { scale: 0.55, quality: 0.56 },
    { scale: 0.45, quality: 0.50 },
    { scale: 0.36, quality: 0.44 },
    { scale: 0.28, quality: 0.38 },
    { scale: 0.22, quality: 0.32 },
    { scale: 0.16, quality: 0.26 },
    { scale: 0.12, quality: 0.20 },
  ];

  const PHOTO_PNG_SCALES = [1.0, 0.85, 0.72, 0.60, 0.50, 0.40, 0.32, 0.25, 0.18, 0.12, 0.08];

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

  function canvasToBlobBytes(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            reject(new Error(`Failed to encode ${mime}.`));
            return;
          }
          resolve(new Uint8Array(await blob.arrayBuffer()));
        },
        mime,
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

  async function tryLosslessPdf(rawBytes) {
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

  async function buildRasterizedPdf(pdfJsDoc, cfg, cancelCheck) {
    const outPdf = await PDFDocument.create();
    const numPages = pdfJsDoc.numPages;
    const scale = cfg.dpi / 72.0;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });

    for (let p = 1; p <= numPages; p++) {
      if (cancelCheck && cancelCheck()) throw new Error("CANCELLED");
      const page = await pdfJsDoc.getPage(p);
      const baseVp = page.getViewport({ scale: 1.0 });
      const renderVp = page.getViewport({ scale });

      canvas.width = Math.max(1, Math.round(renderVp.width));
      canvas.height = Math.max(1, Math.round(renderVp.height));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
      if (cfg.gray) applyGrayscale(ctx, canvas.width, canvas.height);

      const jpgBytes = await canvasToBlobBytes(canvas, "image/jpeg", cfg.quality);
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
      const res = await tryLosslessPdf(rawBytes);
      losslessBytes = res.bytes;
      pageCount = res.pageCount;
    } catch (err) {
      if (String(err?.message || "").toLowerCase().includes("encrypted")) {
        throw new Error("Password-protected / encrypted PDFs are not supported in browser mode.");
      }
    }

    if (originalSize <= targetBytes && losslessBytes.byteLength >= originalSize) {
      onProgress(10, 10, "Already within target size.");
      return {
        bytes: rawBytes,
        mime: "application/pdf",
        ext: "pdf",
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
        mime: "application/pdf",
        ext: "pdf",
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
        mime: "application/pdf",
        ext: "pdf",
        originalSize,
        finalSize: best.byteLength,
        metTarget: best.byteLength <= targetBytes,
        pageCount,
        strategy: "Lossless cleanup only",
      };
    }

    const loadingTask = pdfjsLib.getDocument({ data: rawBytes.slice() });
    const pdfJsDoc = await loadingTask.promise;
    pageCount = pdfJsDoc.numPages;

    try {
      let bestValidBytes = null;
      let bestValidCfg = null;
      let smallestBytes = losslessBytes.byteLength < originalSize ? losslessBytes : rawBytes;
      let smallestCfg = null;

      const minIdx = PDF_LEVELS.length - 1;
      const minCfg = PDF_LEVELS[minIdx];
      onProgress(
        2,
        10,
        `Probing minimum size (${minCfg.dpi} DPI, Q=${Math.round(minCfg.quality * 100)})...`
      );
      const minBytes = await buildRasterizedPdf(pdfJsDoc, minCfg, cancelCheck);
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
          const cfg = PDF_LEVELS[mid];
          onProgress(
            Math.min(9, step),
            10,
            `Testing ${cfg.dpi} DPI, quality ${Math.round(cfg.quality * 100)}%${cfg.gray ? " (grayscale)" : ""}...`
          );
          const candidate = await buildRasterizedPdf(pdfJsDoc, cfg, cancelCheck);
          if (candidate.byteLength < smallestBytes.byteLength) {
            smallestBytes = candidate;
            smallestCfg = cfg;
          }
          if (candidate.byteLength <= targetBytes) {
            bestValidBytes = candidate;
            bestValidCfg = cfg;
            hi = mid - 1;
          } else {
            lo = mid + 1;
          }
          step++;
        }
      }

      onProgress(10, 10, bestValidBytes ? "Target limit achieved!" : "Saved smallest achievable PDF.");
      if (bestValidBytes && bestValidCfg) {
        return {
          bytes: bestValidBytes,
          mime: "application/pdf",
          ext: "pdf",
          originalSize,
          finalSize: bestValidBytes.byteLength,
          metTarget: true,
          pageCount,
          strategy: `Adaptive ${bestValidCfg.dpi} DPI · Q${Math.round(bestValidCfg.quality * 100)}${bestValidCfg.gray ? " · Grayscale" : ""}`,
        };
      }

      return {
        bytes: smallestBytes,
        mime: "application/pdf",
        ext: "pdf",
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

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not decode image file."));
      };
      img.src = url;
    });
  }

  function imageHasTransparency(img) {
    const w = Math.min(256, img.naturalWidth || img.width);
    const h = Math.min(256, img.naturalHeight || img.height);
    const c = document.createElement("canvas");
    c.width = Math.max(1, w);
    c.height = Math.max(1, h);
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 252) return true;
    }
    return false;
  }

  async function encodePhotoAt(img, scale, quality, mime) {
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    const w = Math.max(16, Math.round(origW * scale));
    const h = Math.max(16, Math.round(origH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const needsOpaqueBg = mime === "image/jpeg";
    const ctx = canvas.getContext("2d", { alpha: !needsOpaqueBg });
    if (needsOpaqueBg) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    const bytes = await canvasToBlobBytes(canvas, mime, quality);
    return { bytes, width: w, height: h };
  }

  async function compressPhotoFile(file, targetBytes, formatChoice, onProgress, cancelCheck) {
    const rawBytes = new Uint8Array(await file.arrayBuffer());
    const originalSize = rawBytes.byteLength;

    onProgress(1, 10, "Decoding photo...");
    const img = await loadImageFromFile(file);
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;

    let targetMime = "image/jpeg";
    let ext = "jpg";
    if (formatChoice === "webp") {
      targetMime = "image/webp";
      ext = "webp";
    } else if (formatChoice === "png") {
      targetMime = "image/png";
      ext = "png";
    } else if (formatChoice === "auto") {
      const hasAlpha = imageHasTransparency(img);
      if (hasAlpha || file.type === "image/webp") {
        targetMime = "image/webp";
        ext = "webp";
      } else {
        targetMime = "image/jpeg";
        ext = "jpg";
      }
    }

    if (originalSize <= targetBytes && (formatChoice === "auto" || file.type === targetMime)) {
      onProgress(10, 10, "Already within target size.");
      return {
        bytes: rawBytes,
        mime: file.type || targetMime,
        ext: (file.name.split(".").pop() || ext).toLowerCase(),
        originalSize,
        finalSize: originalSize,
        origWidth: origW,
        origHeight: origH,
        finalWidth: origW,
        finalHeight: origH,
        metTarget: true,
        strategy: "Already within limit",
      };
    }

    const levels = targetMime === "image/png"
      ? PHOTO_PNG_SCALES.map((s) => ({ scale: s, quality: 1.0 }))
      : PHOTO_LOSSY_LEVELS;

    let bestValid = null;
    let bestCfg = null;
    let smallest = null;
    let smallestCfg = null;

    const minIdx = levels.length - 1;
    const minCfg = levels[minIdx];
    onProgress(2, 10, `Probing minimum size (${Math.round(minCfg.scale * 100)}% scale)...`);
    const minRes = await encodePhotoAt(img, minCfg.scale, minCfg.quality, targetMime);
    smallest = minRes;
    smallestCfg = minCfg;

    if (minRes.bytes.byteLength <= targetBytes) {
      bestValid = minRes;
      bestCfg = minCfg;

      let lo = 0;
      let hi = minIdx - 1;
      let step = 3;
      while (lo <= hi) {
        if (cancelCheck && cancelCheck()) throw new Error("CANCELLED");
        const mid = Math.floor((lo + hi) / 2);
        const cfg = levels[mid];
        const label = targetMime === "image/png"
          ? `Testing ${Math.round(cfg.scale * 100)}% scale PNG...`
          : `Testing ${Math.round(cfg.scale * 100)}% scale, Q${Math.round(cfg.quality * 100)}...`;
        onProgress(Math.min(9, step), 10, label);

        const candidate = await encodePhotoAt(img, cfg.scale, cfg.quality, targetMime);
        if (candidate.bytes.byteLength < smallest.bytes.byteLength) {
          smallest = candidate;
          smallestCfg = cfg;
        }
        if (candidate.bytes.byteLength <= targetBytes) {
          bestValid = candidate;
          bestCfg = cfg;
          hi = mid - 1;
        } else {
          lo = mid + 1;
        }
        step++;
      }
    }

    onProgress(10, 10, bestValid ? "Target limit achieved!" : "Saved smallest achievable photo.");
    const chosen = bestValid || smallest;
    const chosenCfg = bestValid ? bestCfg : smallestCfg;
    const fmtLabel = ext.toUpperCase();
    const strategy = targetMime === "image/png"
      ? `${fmtLabel} · ${chosen.width}×${chosen.height}`
      : `${fmtLabel} · ${chosen.width}×${chosen.height} · Q${Math.round(chosenCfg.quality * 100)}`;

    return {
      bytes: chosen.bytes,
      mime: targetMime,
      ext,
      originalSize,
      finalSize: chosen.bytes.byteLength,
      origWidth: origW,
      origHeight: origH,
      finalWidth: chosen.width,
      finalHeight: chosen.height,
      metTarget: chosen.bytes.byteLength <= targetBytes,
      strategy,
    };
  }

  window.ClientPdfCompressor = {
    compressPdfFile,
    compressPhotoFile,
    formatBytes,
    parseTargetBytes,
  };
})();
