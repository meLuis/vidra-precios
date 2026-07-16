const { execFileSync } = require('node:child_process');
const { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sourceXlsx = path.resolve(root, process.env.SOURCE_XLSX || 'items_.xlsx');
const minCode = Number.parseInt(process.env.MIN_CODE || '5000', 10);

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function splitCsvLine(line) {
  const result = [];
  let current = '';
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function parseCsv(text) {
  const lines = String(text || '').replace(/^\ufeff/, '').split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const headers = splitCsvLine(lines[0]).map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = cells[index]?.trim() || '';
    });
    return row;
  });
}

function normalizeHeader(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
}

function findColumn(row, candidates) {
  const entries = Object.keys(row).map((key) => [key, normalizeHeader(key)]);
  for (const candidate of candidates) {
    const normalized = normalizeHeader(candidate);
    const exact = entries.find(([, header]) => header === normalized);
    if (exact) return exact[0];
  }
  for (const candidate of candidates) {
    const normalized = normalizeHeader(candidate);
    const partial = entries.find(([, header]) => header.startsWith(normalized));
    if (partial) return partial[0];
  }
  throw new Error(`No se encontro una columna para: ${candidates.join(', ')}`);
}

function libreOfficeCommand() {
  for (const command of ['libreoffice', 'soffice']) {
    try {
      execFileSync(command, ['--version'], { stdio: 'ignore' });
      return command;
    } catch {
      // Try the next binary name.
    }
  }
  throw new Error('No se encontro LibreOffice. Instala libreoffice o soffice para convertir el Excel.');
}

function convertXlsxToCsv(file) {
  const outDir = mkdtempSync(path.join(tmpdir(), 'vidra-products-'));
  try {
    execFileSync(libreOfficeCommand(), ['--headless', '--convert-to', 'csv', '--outdir', outDir, file], {
      stdio: 'pipe',
    });
    const csvPath = path.join(outDir, `${path.basename(file, path.extname(file))}.csv`);
    return readFileSync(csvPath, 'utf-8');
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

if (!existsSync(sourceXlsx)) {
  console.error(`No se encontro el Excel fuente: ${sourceXlsx}`);
  process.exit(1);
}

const rows = parseCsv(convertXlsxToCsv(sourceXlsx));
if (!rows.length) {
  console.error(`El Excel no tiene filas: ${sourceXlsx}`);
  process.exit(1);
}

const codeKey = findColumn(rows[0], ['CODIGO INTERNO', 'CODIGO']);
const nameKey = findColumn(rows[0], ['DESCRIPCION']);
const seen = new Set();
const products = rows
  .map((row) => ({
    codigo: String(row[codeKey] ?? '').trim().replace(/^0+(?=\d)/, ''),
    nombre: String(row[nameKey] ?? '').trim().replace(/\s+/g, ' '),
  }))
  .filter((product) => {
    if (!/^\d+$/.test(product.codigo) || !product.nombre || seen.has(product.codigo)) return false;
    if (Number(product.codigo) < minCode) return false;
    seen.add(product.codigo);
    return true;
  })
  .sort((a, b) => Number(a.codigo) - Number(b.codigo));

const csvOut = `codigo,nombre\n${products.map((product) => `${product.codigo},${csvCell(product.nombre)}`).join('\n')}\n`;
const jsOut = `window.VIDRA_PRODUCTS = ${JSON.stringify(products, null, 2)};\n`;

writeFileSync(path.join(root, 'productos.csv'), csvOut);
writeFileSync(path.join(root, 'productos-data.js'), jsOut);

console.log(`${products.length} productos escritos desde ${path.relative(root, sourceXlsx)}`);
console.log('Archivos actualizados: productos.csv, productos-data.js');
