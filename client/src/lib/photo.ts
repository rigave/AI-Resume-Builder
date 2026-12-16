import type { FaceDetector, ImageSegmenter } from "@mediapipe/tasks-vision";

/**
 * Client-side photo pipeline for resume headshots.
 *
 * Everything runs in the browser so the original photo never leaves the device:
 * 1. decode the file (EXIF orientation respected)
 * 2. detect the largest face and build a square crop centred on it
 * 3. optionally cut the person out of the background
 * 4. encode the result as a small WebP data URL
 *
 * The heavy MediaPipe runtime (~15 MB WASM) and models are only downloaded the
 * first time a photo is processed, then cached by the browser.
 */

export type PhotoStage =
  | "preparing"
  | "detecting"
  | "cropping"
  | "removing"
  | "finishing";

export type ProcessedPhoto = {
  photo: string;
  cutout: string | null;
  faceFound: boolean;
};

export type ProcessPhotoOptions = {
  removeBackground?: boolean;
  onStage?: (stage: PhotoStage, label: string) => void;
};

// Vision runtime and models are bundled under public/mediapipe so photo
// processing works without third-party CDNs at runtime.
const MEDIAPIPE_ROOT = `${import.meta.env.BASE_URL}mediapipe`;
const WASM_ROOT = `${MEDIAPIPE_ROOT}/wasm`;
const FACE_MODEL = `${MEDIAPIPE_ROOT}/models/blaze_face_short_range.tflite`;
const SEGMENT_MODEL = `${MEDIAPIPE_ROOT}/models/selfie_segmenter.tflite`;

/** Rendered at 2x the largest on-screen size so print stays sharp. */
const OUTPUT_SIZE = 512;
/** Working copy used for detection; keeps CPU bounded on huge phone photos. */
const WORKING_MAX_SIDE = 1600;
const LOAD_TIMEOUT_MS = 90_000;

export const PHOTO_MAX_BYTES = 12 * 1024 * 1024;

const STAGE_LABELS: Record<PhotoStage, string> = {
  preparing: "Reading photo…",
  detecting: "Centering on your face…",
  cropping: "Cropping photo…",
  removing: "Removing background…",
  finishing: "Finishing up…",
};

export function photoStageLabel(stage: PhotoStage) {
  return STAGE_LABELS[stage];
}

let filesetPromise: Promise<import("@mediapipe/tasks-vision").WasmFileset> | null =
  null;
let faceDetectorPromise: Promise<FaceDetector> | null = null;
let segmenterPromise: Promise<ImageSegmenter> | null = null;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function getFileset() {
  if (!filesetPromise) {
    filesetPromise = (async () => {
      const { FilesetResolver } = await import("@mediapipe/tasks-vision");
      return FilesetResolver.forVisionTasks(WASM_ROOT);
    })();
    filesetPromise.catch(() => {
      filesetPromise = null;
    });
  }
  return filesetPromise;
}

async function getFaceDetector() {
  if (!faceDetectorPromise) {
    faceDetectorPromise = (async () => {
      const { FaceDetector } = await import("@mediapipe/tasks-vision");
      const fileset = await getFileset();
      const build = (delegate: "GPU" | "CPU") =>
        FaceDetector.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: FACE_MODEL, delegate },
          runningMode: "IMAGE",
          minDetectionConfidence: 0.35,
        });
      try {
        return await build("GPU");
      } catch {
        return await build("CPU");
      }
    })();
    faceDetectorPromise.catch(() => {
      faceDetectorPromise = null;
    });
  }
  return faceDetectorPromise;
}

async function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { ImageSegmenter } = await import("@mediapipe/tasks-vision");
      const fileset = await getFileset();
      const build = (delegate: "GPU" | "CPU") =>
        ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: SEGMENT_MODEL, delegate },
          runningMode: "IMAGE",
          outputCategoryMask: true,
          outputConfidenceMasks: true,
        });
      try {
        return await build("GPU");
      } catch {
        return await build("CPU");
      }
    })();
    segmenterPromise.catch(() => {
      segmenterPromise = null;
    });
  }
  return segmenterPromise;
}

function paint(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  maxSide: number,
) {
  const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  // Flatten transparency so cut-outs and JPEG encoding behave predictably.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function loadHtmlImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("That image could not be opened. Try a JPG or PNG."));
    image.src = source;
  });
}

async function decodeFile(file: File) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      try {
        return paint(bitmap, bitmap.width, bitmap.height, WORKING_MAX_SIDE);
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall through to the <img> path for browsers that reject the file here.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await loadHtmlImage(url);
    return paint(image, image.naturalWidth, image.naturalHeight, WORKING_MAX_SIDE);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Rect = { originX: number; originY: number; width: number; height: number };

async function detectLargestFace(source: HTMLCanvasElement): Promise<Rect | null> {
  try {
    const detector = await withTimeout(
      getFaceDetector(),
      LOAD_TIMEOUT_MS,
      "The photo tools took too long to load. Check your connection and try again.",
    );
    const result = detector.detect(source);
    const faces = (result.detections ?? [])
      .map((detection) => detection.boundingBox)
      .filter((box): box is NonNullable<typeof box> => Boolean(box))
      .sort((a, b) => b.width * b.height - a.width * a.height);
    return faces[0] ?? null;
  } catch (error) {
    console.warn("Face detection unavailable", error);
    return null;
  }
}

/**
 * Picks a square crop that keeps the head in the upper third and leaves room
 * for the shoulders. Falls back to a centred square when no face is found.
 */
function squareCrop(width: number, height: number, face: Rect | null) {
  const limit = Math.min(width, height);

  if (!face) {
    return { x: (width - limit) / 2, y: (height - limit) / 2, side: limit };
  }

  // A portrait where the face is ~42% of the frame reads well on a resume.
  const side = clamp(
    Math.max(face.height / 0.42, face.width * 2.6, 160),
    1,
    limit,
  );
  const centerX = face.originX + face.width / 2;
  const centerY = face.originY + face.height * 0.7;

  return {
    x: clamp(centerX - side / 2, 0, width - side),
    y: clamp(centerY - side / 2, 0, height - side),
    side,
  };
}

function cropToSquare(
  source: HTMLCanvasElement,
  crop: { x: number; y: number; side: number },
) {
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    source,
    crop.x,
    crop.y,
    crop.side,
    crop.side,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );
  return canvas;
}

function encodePhoto(canvas: HTMLCanvasElement) {
  const webp = canvas.toDataURL("image/webp", 0.86);
  if (webp.startsWith("data:image/webp")) return webp;
  return canvas.toDataURL("image/jpeg", 0.86);
}

function encodeCutout(canvas: HTMLCanvasElement) {
  const webp = canvas.toDataURL("image/webp", 0.9);
  if (webp.startsWith("data:image/webp")) return webp;
  return canvas.toDataURL("image/png");
}

/**
 * Returns a transparent PNG/WebP of the person, or null when no clear
 * foreground was found (for example a logo or a photo without a person).
 */
async function buildCutout(source: HTMLCanvasElement): Promise<string | null> {
  const segmenter = await withTimeout(
    getSegmenter(),
    LOAD_TIMEOUT_MS,
    "The background removal tools took too long to load. Check your connection and try again.",
  );

  const result = segmenter.segment(source);

  try {
    const confidence = result.confidenceMasks?.[0];
    let samples: Float32Array | Uint8Array;
    let maskWidth: number;
    let maskHeight: number;
    let binary = false;

    if (confidence?.hasFloat32Array()) {
      samples = confidence.getAsFloat32Array();
      maskWidth = confidence.width;
      maskHeight = confidence.height;
    } else if (result.categoryMask) {
      samples = result.categoryMask.getAsUint8Array();
      binary = true;
      maskWidth = result.categoryMask.width;
      maskHeight = result.categoryMask.height;
    } else {
      return null;
    }

    // Category masks store 0 for background; float confidence masks may be
    // either "person" or "background" depending on the model build. A resume
    // portrait fills the centre, so compare the centre with the frame edges to
    // pick the polarity instead of assuming a mask order.
    const valueAt = (index: number) => {
      const raw = samples[index] ?? 0;
      return binary ? (raw === 0 ? 0 : 1) : clamp(raw, 0, 1);
    };

    const marginX = Math.floor(maskWidth * 0.08);
    const marginY = Math.floor(maskHeight * 0.08);
    const centerX0 = Math.floor(maskWidth * 0.35);
    const centerX1 = Math.ceil(maskWidth * 0.65);
    const centerY0 = Math.floor(maskHeight * 0.3);
    const centerY1 = Math.ceil(maskHeight * 0.7);

    let edgeSum = 0;
    let edgeCount = 0;
    let centerSum = 0;
    let centerCount = 0;

    for (let y = 0; y < maskHeight; y += 1) {
      for (let x = 0; x < maskWidth; x += 1) {
        const value = valueAt(y * maskWidth + x);
        if (x >= centerX0 && x <= centerX1 && y >= centerY0 && y <= centerY1) {
          centerSum += value;
          centerCount += 1;
        } else if (
          x < marginX ||
          x >= maskWidth - marginX ||
          y < marginY ||
          y >= maskHeight - marginY
        ) {
          edgeSum += value;
          edgeCount += 1;
        }
      }
    }

    const maskIsPerson =
      centerCount === 0 || edgeCount === 0
        ? true
        : centerSum / centerCount >= edgeSum / edgeCount;

    const total = maskWidth * maskHeight;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = maskWidth;
    maskCanvas.height = maskHeight;
    const maskContext = maskCanvas.getContext("2d");
    if (!maskContext) return null;

    const maskImage = maskContext.createImageData(maskWidth, maskHeight);
    let covered = 0;

    for (let index = 0; index < total; index += 1) {
      const value = valueAt(index);
      const alphaValue = maskIsPerson ? value : 1 - value;
      if (alphaValue > 0.5) covered += 1;
      maskImage.data[index * 4 + 3] = Math.round(alphaValue * 255);
    }

    const coverage = covered / total;
    // Nothing removed or everything removed means the model found no person.
    if (coverage < 0.04 || coverage > 0.97) return null;

    maskContext.putImageData(maskImage, 0, 0);

    const scaled = document.createElement("canvas");
    scaled.width = OUTPUT_SIZE;
    scaled.height = OUTPUT_SIZE;
    const scaledContext = scaled.getContext("2d");
    if (!scaledContext) return null;

    scaledContext.imageSmoothingEnabled = true;
    scaledContext.imageSmoothingQuality = "high";
    try {
      // Softens the mask edge so hair does not look cut out with scissors.
      scaledContext.filter = "blur(1px)";
    } catch {
      // Older browsers ignore filters; the result is just a harder edge.
    }
    scaledContext.drawImage(maskCanvas, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    const output = document.createElement("canvas");
    output.width = OUTPUT_SIZE;
    output.height = OUTPUT_SIZE;
    const context = output.getContext("2d");
    if (!context) return null;

    context.drawImage(source, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    context.globalCompositeOperation = "destination-in";
    context.drawImage(scaled, 0, 0);
    context.globalCompositeOperation = "source-over";

    return encodeCutout(output);
  } finally {
    result.close();
  }
}

function squareFromImage(source: HTMLImageElement) {
  const width = source.naturalWidth;
  const height = source.naturalHeight;
  if (!width || !height) throw new Error("That image could not be read.");
  const side = Math.min(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image.");

  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  context.drawImage(
    source,
    (width - side) / 2,
    (height - side) / 2,
    side,
    side,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );
  return canvas;
}

export function validatePhotoFile(file: File) {
  const supported =
    file.type.startsWith("image/") ||
    /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);
  if (!supported) {
    throw new Error("Please choose a JPG, PNG or WebP image.");
  }
  if (file.size > PHOTO_MAX_BYTES) {
    throw new Error("That photo is larger than 12 MB. Try a smaller one.");
  }
}

/**
 * Full pipeline for a freshly picked file: smart crop plus optional
 * background removal.
 */
export async function processPhoto(
  file: File,
  options: ProcessPhotoOptions = {},
): Promise<ProcessedPhoto> {
  const report = (stage: PhotoStage) =>
    options.onStage?.(stage, STAGE_LABELS[stage]);

  validatePhotoFile(file);

  report("preparing");
  const working = await decodeFile(file);

  report("detecting");
  const face = await detectLargestFace(working);

  report("cropping");
  const square = cropToSquare(working, squareCrop(working.width, working.height, face));

  let cutout: string | null = null;
  if (options.removeBackground) {
    report("removing");
    cutout = await buildCutout(square).catch(() => null);
  }

  report("finishing");
  return { photo: encodePhoto(square), cutout, faceFound: Boolean(face) };
}

/**
 * Removes the background from an existing (already cropped) photo. Used when
 * the user flips the toggle on a photo that was uploaded earlier.
 */
export async function removeBackground(
  photo: string,
  onStage?: (stage: PhotoStage, label: string) => void,
) {
  onStage?.("preparing", STAGE_LABELS.preparing);
  const image = await loadHtmlImage(photo);
  const square = squareFromImage(image);

  onStage?.("removing", STAGE_LABELS.removing);
  const cutout = await buildCutout(square);
  if (!cutout) {
    throw new Error("We could not find a person in this photo.");
  }
  return cutout;
}
