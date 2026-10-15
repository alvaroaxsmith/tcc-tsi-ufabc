import { cp, mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const targetDirectory = join(projectRoot, 'public', 'mediapipe');
const wasmSource = join(projectRoot, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');

const MODELS = {
  'hand_landmarker.task':
    'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
  'blaze_face_short_range.tflite':
    'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
};

const exists = (path) => stat(path).then(() => true, () => false);

async function copyWasmRuntime() {
  await cp(wasmSource, join(targetDirectory, 'wasm'), { recursive: true });
  console.log('MediaPipe wasm runtime copied');
}

async function downloadModel(fileName, url) {
  const destination = join(targetDirectory, 'models', fileName);
  if (await exists(destination)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${fileName}: HTTP ${response.status}`);
  await writeFile(destination, Buffer.from(await response.arrayBuffer()));
  console.log(`Downloaded ${fileName}`);
}

await mkdir(join(targetDirectory, 'models'), { recursive: true });
await copyWasmRuntime();
for (const [fileName, url] of Object.entries(MODELS)) await downloadModel(fileName, url);
