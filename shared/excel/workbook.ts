import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import {
  DEFAULT_CRITERIA_GROUPS,
  DEMO_1_AHP_CRITERIA,
  DEMO_1_AHP_UPPER_TRIANGLE,
  DEMO_3_TOPSIS_ALTERNATIVES,
  DEMO_3_TOPSIS_CRITERIA,
  GENERAL_SUB_CRITERIA,
  SAATY_RI_TABLE
} from '../constants';
import { calculateAhp } from '../math/ahp';
import { calculateSubCriteriaWeights } from '../math/scorecard';
import { runTopsis } from '../math/topsis';
import type {
  AhpCriterion,
  DeaRunResult,
  ParsedWorkbookSummary,
  ScorecardResult,
  SubCriterionDefinition,
  TopsisAlternativeInput,
  TopsisCriterionInput,
  WeightSourceMode
} from '../types';

function colLetter(colIdx1Based: number): string {
  let n = colIdx1Based;
  let s = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function colIndex(letters: string): number {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx;
}

function xmlEsc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmlUnesc(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

interface ParsedCell {
  ref: string;
  col: number;
  row: number;
  type: string;
  value: string | number | null;
  formula?: string;
}

function parseSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  const siRegex = /<si[^>]*>([\s\S]*?)<\/si>/g;
  let m: RegExpExecArray | null;
  while ((m = siRegex.exec(xml)) !== null) {
    const body = m[1];
    const tRegex = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
    let combined = '';
    let tm: RegExpExecArray | null;
    while ((tm = tRegex.exec(body)) !== null) {
      combined += xmlUnesc(tm[1]);
    }
    strings.push(combined);
  }
  return strings;
}

function parseSheetCells(xml: string, sharedStrings: string[]): Map<string, ParsedCell> {
  const cells = new Map<string, ParsedCell>();
  const cellRegex = /<c\s+([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let m: RegExpExecArray | null;

  while ((m = cellRegex.exec(xml)) !== null) {
    const attrs = m[1];
    const inner = m[2] ?? '';
    const refMatch = /r="([A-Z]+)(\d+)"/.exec(attrs);
    if (!refMatch) continue;
    const ref = refMatch[1] + refMatch[2];
    const col = colIndex(refMatch[1]);
    const row = parseInt(refMatch[2], 10);
    const typeMatch = /t="([^"]+)"/.exec(attrs);
    const type = typeMatch ? typeMatch[1] : 'n';

    const fMatch = /<f[^>]*>([\s\S]*?)<\/f>/.exec(inner);
    const vMatch = /<v[^>]*>([\s\S]*?)<\/v>/.exec(inner);
    const isMatch = /<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>[\s\S]*?<\/is>/.exec(inner);

    let value: string | number | null = null;
    if (type === 's' && vMatch) {
      const idx = parseInt(vMatch[1], 10);
      value = sharedStrings[idx] ?? '';
    } else if (type === 'inlineStr' && isMatch) {
      value = xmlUnesc(isMatch[1]);
    } else if (type === 'str' && vMatch) {
      value = xmlUnesc(vMatch[1]);
    } else if (type === 'b' && vMatch) {
      value = vMatch[1] === '1' ? 'TRUE' : 'FALSE';
    } else if (vMatch) {
      const num = Number(vMatch[1]);
      value = Number.isFinite(num) ? num : xmlUnesc(vMatch[1]);
    }

    cells.set(ref, {
      ref,
      col,
      row,
      type,
      value,
      formula: fMatch ? xmlUnesc(fMatch[1]) : undefined
    });
  }
  return cells;
}

function parseWorkbookSheetTargets(
  workbookXml: string,
  relsXml: string
): Array<{ name: string; target: string }> {
  const relMap = new Map<string, string>();
  const relRegex = /<Relationship\s+([^>]+?)\/?>/g;
  let rm: RegExpExecArray | null;
  while ((rm = relRegex.exec(relsXml)) !== null) {
    const attrs = rm[1];
    const idM = /Id="([^"]+)"/.exec(attrs);
    const targetM = /Target="([^"]+)"/.exec(attrs);
    if (idM && targetM) {
      let target = targetM[1].replace(/^\/+/, '');
      if (!target.startsWith('xl/')) target = 'xl/' + target;
      relMap.set(idM[1], target);
    }
  }

  const sheets: Array<{ name: string; target: string }> = [];
  const sheetRegex = /<sheet\s+([^>]+?)\/?>/g;
  let sm: RegExpExecArray | null;
  while ((sm = sheetRegex.exec(workbookXml)) !== null) {
    const attrs = sm[1];
    const nameM = /name="([^"]+)"/.exec(attrs);
    const ridM = /r:id="([^"]+)"/.exec(attrs);
    if (nameM && ridM) {
      const target = relMap.get(ridM[1]);
      if (target) sheets.push({ name: xmlUnesc(nameM[1]), target });
    }
  }
  return sheets;
}

function numVal(cell: ParsedCell | undefined): number | null {
  if (!cell || cell.value === null) return null;
  if (typeof cell.value === 'number' && Number.isFinite(cell.value)) return cell.value;
  if (typeof cell.value === 'string') {
    const trimmed = cell.value.trim();
    if (/^\d+\s*\/\s*\d+$/.test(trimmed)) {
      const [a, b] = trimmed.split('/').map((s) => Number(s.trim()));
      if (b !== 0) return a / b;
    }
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function strVal(cell: ParsedCell | undefined): string {
  if (!cell || cell.value === null) return '';
  return String(cell.value).trim();
}

export function importExcelWorkbook(bytes: Uint8Array): ParsedWorkbookSummary {
  const files = unzipSync(bytes);
  const workbookBytes = files['xl/workbook.xml'];
  const relsBytes = files['xl/_rels/workbook.xml.rels'];
  if (!workbookBytes || !relsBytes) {
    return {
      detected_sheets: [],
      validation_status: 'INVALID',
      errors: ['Tệp .xlsx không hợp lệ (thiếu xl/workbook.xml hoặc workbook.xml.rels).'],
      parsed_summary: {}
    };
  }

  const sharedStrings = files['xl/sharedStrings.xml']
    ? parseSharedStrings(strFromU8(files['xl/sharedStrings.xml']))
    : [];
  const sheetDefs = parseWorkbookSheetTargets(strFromU8(workbookBytes), strFromU8(relsBytes));
  const sheetMap = new Map<string, Map<string, ParsedCell>>();

  for (const s of sheetDefs) {
    const raw = files[s.target];
    if (raw) {
      sheetMap.set(s.name, parseSheetCells(strFromU8(raw), sharedStrings));
    }
  }

  const detectedSheets = sheetDefs.map((s) => s.name);
  const errors: string[] = [];
  const summary: ParsedWorkbookSummary['parsed_summary'] = {};

  let ahpOut: ParsedWorkbookSummary['ahp'];
  let subOut: ParsedWorkbookSummary['sub_criteria'];
  let topsisOut: ParsedWorkbookSummary['topsis'];

  // 1. Parse Sheet AHP_CR
  const ahpCells = sheetMap.get('AHP_CR');
  if (ahpCells) {
    const criteria: AhpCriterion[] = [];
    for (let r = 6; r <= 15; r++) {
      const label = strVal(ahpCells.get(`A${r}`));
      if (!label || label.toLowerCase().startsWith('column sum')) break;
      const parts = label.split(/\s+/);
      const code = /^C\d+$/i.test(parts[0]) ? parts[0].toUpperCase() : `C${criteria.length + 1}`;
      const name = /^C\d+$/i.test(parts[0]) ? parts.slice(1).join(' ') || code : label;
      criteria.push({ code, name });
    }

    const n = criteria.length;
    if (n < 2 || n > 10) {
      errors.push(`AHP_CR!A6:A11: Số tiêu chí phải thuộc [2, 10], đọc được n = ${n}.`);
    } else {
      const upper: Record<string, number> = {};
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const coord = `${colLetter(2 + j)}${6 + i}`;
          const val = numVal(ahpCells.get(coord));
          if (val === null || val < 1 / 9 - 1e-6 || val > 9 + 1e-6) {
            errors.push(`AHP_CR!${coord}: Giá trị phải thuộc thang Saaty [1/9, 9] (hiện tại = ${val ?? 'trống'}).`);
          } else {
            upper[`${criteria[i].code}-${criteria[j].code}`] = val;
          }
        }
      }

      if (errors.length === 0) {
        const res = calculateAhp({
          criteria,
          expert_matrices: [{ expert_id: 'excel-import', upper_triangle: upper }]
        });
        ahpOut = { criteria, upper_triangle: upper, result: res };
        summary.ahp_n = res.n_criteria;
        summary.ahp_cr = res.cr;
      }
    }
  }

  // 2. Parse Sheet SubCriteria_Weights
  const subCells = sheetMap.get('SubCriteria_Weights');
  if (subCells) {
    const b3Raw = numVal(subCells.get('B3'));
    const mode: WeightSourceMode = b3Raw === 2 ? 2 : b3Raw === 3 ? 3 : 1;
    if (b3Raw !== 1 && b3Raw !== 2 && b3Raw !== 3) {
      errors.push(`SubCriteria_Weights!B3: Công tắc nguồn trọng số phải là 1, 2 hoặc 3 (đọc được ${b3Raw ?? 'trống'}).`);
    }

    const proposedGroupWeights: number[] = [];
    for (let r = 6; r <= 11; r++) {
      const v = numVal(subCells.get(`B${r}`));
      proposedGroupWeights.push(v ?? DEFAULT_CRITERIA_GROUPS[r - 6].proposed_weight);
    }

    const localWeights: number[] = [];
    const customLocals: Record<string, number> = {};
    for (let i = 0; i < 14; i++) {
      const rowNum = 16 + i;
      const lw = numVal(subCells.get(`C${rowNum}`)) ?? GENERAL_SUB_CRITERIA[i].local_weight;
      localWeights.push(lw);
      customLocals[GENERAL_SUB_CRITERIA[i].code] = lw;
    }

    const ahpGroupMap: Record<string, number> = {};
    if (ahpOut && ahpOut.result.n_criteria === 6) {
      ahpOut.result.priority_weights.forEach((pw, idx) => {
        ahpGroupMap[DEFAULT_CRITERIA_GROUPS[idx].code] = pw.weight;
      });
    } else {
      for (let r = 6; r <= 11; r++) {
        const v = numVal(subCells.get(`C${r}`));
        ahpGroupMap[DEFAULT_CRITERIA_GROUPS[r - 6].code] = v ?? DEFAULT_CRITERIA_GROUPS[r - 6].proposed_weight;
      }
    }

    try {
      const res = calculateSubCriteriaWeights({
        mode,
        ahp_group_weights: ahpGroupMap,
        custom_local_weights: mode === 3 ? customLocals : undefined
      });
      subOut = {
        weight_source_mode: mode,
        proposed_group_weights: proposedGroupWeights,
        local_weights: localWeights,
        result: res
      };
      summary.subcriteria_switch_b3 = mode;
      summary.subcriteria_total_points = Number(res.total_global_points.toFixed(4));
    } catch (e) {
      errors.push(`SubCriteria_Weights: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // 3. Parse Sheet TOPSIS_Example
  const topCells = sheetMap.get('TOPSIS_Example');
  if (topCells) {
    const criteria: TopsisCriterionInput[] = [];
    for (let c = 2; c <= 26; c++) {
      const colL = colLetter(c);
      const name = strVal(topCells.get(`${colL}4`));
      const typeRaw = strVal(topCells.get(`${colL}6`));
      const weight = numVal(topCells.get(`${colL}5`));
      if (!name) break;
      if (typeRaw !== 'Benefit' && typeRaw !== 'Cost') {
        if (!typeRaw) break;
        errors.push(`TOPSIS_Example!${colL}6: Loại tiêu chí phải là 'Benefit' hoặc 'Cost' (đọc được '${typeRaw}').`);
        continue;
      }
      if (weight === null || weight < 0) {
        errors.push(`TOPSIS_Example!${colL}5: Trọng số tiêu chí '${name}' không hợp lệ.`);
        continue;
      }
      const unitMatch = /\(([^)]+)\)/.exec(name);
      criteria.push({
        name: unitMatch ? name.replace(/\s*\([^)]+\)/, '').trim() : name,
        weight,
        type: typeRaw,
        unit: unitMatch ? unitMatch[1] : undefined
      });
    }

    const alternatives: TopsisAlternativeInput[] = [];
    for (let r = 8; r <= 200; r++) {
      const label = strVal(topCells.get(`A${r}`));
      if (!label || label.toLowerCase().startsWith('column norm')) break;
      const vals: number[] = [];
      for (let j = 0; j < criteria.length; j++) {
        const coord = `${colLetter(2 + j)}${r}`;
        const v = numVal(topCells.get(coord));
        if (v === null || v < 0) {
          errors.push(`TOPSIS_Example!${coord}: Giá trị phải là số >= 0 (đọc được ${v ?? 'trống'}).`);
        } else {
          vals.push(v);
        }
      }
      if (vals.length === criteria.length) {
        alternatives.push({ label, values: vals });
      }
    }

    if (criteria.length > 0 && alternatives.length >= 2 && errors.length === 0) {
      try {
        const res = runTopsis({ run_name: 'Excel TOPSIS Import', criteria, alternatives });
        topsisOut = { criteria, alternatives, result: res };
        summary.topsis_suppliers_count = alternatives.length;
        summary.topsis_best = res.best_supplier;
      } catch (e) {
        errors.push(`TOPSIS_Example: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  if (!ahpCells && !subCells && !topCells) {
    errors.push(
      'Không tìm thấy sheet chuẩn nào trong 3 sheet bắt buộc: AHP_CR, SubCriteria_Weights, TOPSIS_Example.'
    );
  }

  return {
    detected_sheets: detectedSheets,
    validation_status: errors.length === 0 ? 'VALID' : 'INVALID',
    errors,
    ahp: ahpOut,
    sub_criteria: subOut,
    topsis: topsisOut,
    parsed_summary: summary
  };
}

export interface ExportWorkbookOptions {
  ahpCriteria?: AhpCriterion[];
  ahpUpperTriangle?: Record<string, number>;
  weightSourceMode?: WeightSourceMode;
  subCriteriaDefs?: SubCriterionDefinition[];
  customLocalWeights?: Record<string, number>;
  topsisCriteria?: TopsisCriterionInput[];
  topsisAlternatives?: TopsisAlternativeInput[];
  scorecard?: {
    supplierName: string;
    cycleName: string;
    templateName: string;
    screeningPassed: boolean;
    result: ScorecardResult;
  };
  dea?: DeaRunResult;
}

const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="3">
    <numFmt numFmtId="164" formatCode="0.00%"/>
    <numFmt numFmtId="165" formatCode="0.0000"/>
    <numFmt numFmtId="166" formatCode="0.00"/>
  </numFmts>
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF000000"/><name val="Arial"/></font>
    <font><b/><sz val="12"/><color rgb="FF0C234B"/><name val="Arial"/></font>
    <font><b/><sz val="10"/><color rgb="FF0C234B"/><name val="Arial"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>
    <font><sz val="10"/><color rgb="FF0000FF"/><name val="Arial"/></font>
    <font><b/><sz val="10"/><color rgb="FF000000"/><name val="Arial"/></font>
    <font><sz val="10"/><color rgb="FF008000"/><name val="Arial"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9E1F2"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0C234B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2EFDA"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFBFBFBF"/></left>
      <right style="thin"><color rgb="FFBFBFBF"/></right>
      <top style="thin"><color rgb="FFBFBFBF"/></top>
      <bottom style="thin"><color rgb="FFBFBFBF"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="17">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="4" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>
    <xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="6" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="164" fontId="6" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
    <xf numFmtId="165" fontId="5" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="2" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
  </cellXfs>
</styleSheet>`;

interface CellSpec {
  col: number;
  style?: number;
  text?: string;
  num?: number;
  formula?: string;
  cached?: number | string;
}

class SheetBuilder {
  private rows = new Map<number, CellSpec[]>();
  private colWidths: Array<{ col: number; width: number }> = [];

  setColWidth(col: number, width: number): void {
    this.colWidths.push({ col, width });
  }

  cell(row: number, col: number, spec: Omit<CellSpec, 'col'>): void {
    const list = this.rows.get(row) ?? [];
    const idx = list.findIndex((c) => c.col === col);
    if (idx >= 0) list[idx] = { col, ...spec };
    else list.push({ col, ...spec });
    this.rows.set(row, list);
  }

  toXml(): string {
    const colsXml =
      this.colWidths.length > 0
        ? `<cols>${this.colWidths
            .map((w) => `<col min="${w.col}" max="${w.col}" width="${w.width}" customWidth="1"/>`)
            .join('')}</cols>`
        : '';

    const sortedRows = [...this.rows.keys()].sort((a, b) => a - b);
    const rowsXml = sortedRows
      .map((r) => {
        const cells = (this.rows.get(r) ?? []).sort((a, b) => a.col - b.col);
        const cellsXml = cells
          .map((c) => {
            const ref = `${colLetter(c.col)}${r}`;
            const sAttr = c.style !== undefined ? ` s="${c.style}"` : '';
            if (c.formula !== undefined) {
              const fClean = c.formula.startsWith('=') ? c.formula.slice(1) : c.formula;
              const isStr = typeof c.cached === 'string';
              const tAttr = isStr ? ' t="str"' : '';
              const vTag = c.cached !== undefined ? `<v>${isStr ? xmlEsc(String(c.cached)) : c.cached}</v>` : '';
              return `<c r="${ref}"${sAttr}${tAttr}><f>${xmlEsc(fClean)}</f>${vTag}</c>`;
            }
            if (c.num !== undefined) {
              return `<c r="${ref}"${sAttr}><v>${c.num}</v></c>`;
            }
            const txt = c.text ?? '';
            return `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${xmlEsc(txt)}</t></is></c>`;
          })
          .join('');
        return `<row r="${r}">${cellsXml}</row>`;
      })
      .join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  ${colsXml}
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
  }
}

export function exportExcelWorkbook(options: ExportWorkbookOptions = {}): Uint8Array {
  const criteria = options.ahpCriteria ?? DEMO_1_AHP_CRITERIA;
  const upper = options.ahpUpperTriangle ?? DEMO_1_AHP_UPPER_TRIANGLE;
  const ahpRes = calculateAhp({
    criteria,
    expert_matrices: [{ expert_id: 'export', upper_triangle: upper }]
  });

  const weightMode: WeightSourceMode = options.weightSourceMode ?? 1;
  const subDefs = options.subCriteriaDefs ?? GENERAL_SUB_CRITERIA;
  const ahpGroupMap: Record<string, number> = {};
  DEFAULT_CRITERIA_GROUPS.forEach((g, idx) => {
    ahpGroupMap[g.code] = ahpRes.weights_vector[idx] ?? g.proposed_weight;
  });

  const subRes = calculateSubCriteriaWeights({
    mode: weightMode,
    sub_criteria: subDefs,
    ahp_group_weights: ahpGroupMap,
    custom_local_weights: options.customLocalWeights
  });

  const topsisCriteria = options.topsisCriteria ?? DEMO_3_TOPSIS_CRITERIA;
  const topsisAlts = options.topsisAlternatives ?? DEMO_3_TOPSIS_ALTERNATIVES;
  const topsisRes = runTopsis({
    run_name: 'TOPSIS Example',
    criteria: topsisCriteria,
    alternatives: topsisAlts
  });

  const sheets: Array<{ name: string; xml: string }> = [
    { name: 'AHP_CR', xml: buildAhpSheet(ahpRes) },
    { name: 'SubCriteria_Weights', xml: buildSubCriteriaSheet(subRes, subDefs, ahpRes) },
    { name: 'TOPSIS_Example', xml: buildTopsisSheet(topsisRes) }
  ];

  if (options.scorecard) {
    sheets.push({ name: 'Scorecard_Report', xml: buildScorecardSheet(options.scorecard) });
  }
  if (options.dea) {
    sheets.push({ name: 'DEA_Benchmark', xml: buildDeaSheet(options.dea) });
  }

  const zipInput: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(buildContentTypesXml(sheets.length)),
    '_rels/.rels': strToU8(ROOT_RELS_XML),
    'xl/workbook.xml': strToU8(buildWorkbookXml(sheets.map((s) => s.name))),
    'xl/_rels/workbook.xml.rels': strToU8(buildWorkbookRelsXml(sheets.length)),
    'xl/styles.xml': strToU8(STYLES_XML)
  };

  sheets.forEach((s, idx) => {
    zipInput[`xl/worksheets/sheet${idx + 1}.xml`] = strToU8(s.xml);
  });

  return zipSync(zipInput, { level: 6 });
}

function buildAhpSheet(res: ReturnType<typeof calculateAhp>): string {
  const sb = new SheetBuilder();
  sb.setColWidth(1, 30);
  for (let c = 2; c <= 10; c++) sb.setColWidth(c, 13);

  sb.cell(1, 1, { text: 'Sheet 1. AHP pairwise matrix, priority weights and Consistency Ratio (CR)', style: 1 });
  sb.cell(2, 1, {
    text: 'Legend: blue text on yellow = input (upper-triangle Saaty 1-9); black = formula; green fill = key output.',
    style: 16
  });
  sb.cell(4, 1, { text: `A. Pairwise comparison matrix A (${res.n_criteria} criterion groups)`, style: 2 });
  sb.cell(5, 1, { text: 'Criterion', style: 3 });

  const n = res.n_criteria;
  for (let j = 0; j < n; j++) sb.cell(5, 2 + j, { text: res.criteria[j].code, style: 3 });

  for (let i = 0; i < n; i++) {
    const r = 6 + i;
    sb.cell(r, 1, { text: `${res.criteria[i].code} ${res.criteria[i].name}`, style: 5 });
    for (let j = 0; j < n; j++) {
      const c = 2 + j;
      if (i === j) {
        sb.cell(r, c, { num: 1, style: 15 });
      } else if (i < j) {
        sb.cell(r, c, { num: res.consensus_matrix[i][j], style: 4 });
      } else {
        const refUpper = `${colLetter(2 + i)}${6 + j}`;
        sb.cell(r, c, { formula: `=1/${refUpper}`, cached: res.consensus_matrix[i][j], style: 12 });
      }
    }
  }

  const sumRow = 6 + n;
  sb.cell(sumRow, 1, { text: 'Column sum Sj', style: 6 });
  for (let j = 0; j < n; j++) {
    const colL = colLetter(2 + j);
    sb.cell(sumRow, 2 + j, {
      formula: `=SUM(${colL}6:${colL}${5 + n})`,
      cached: res.column_sums[j],
      style: 12
    });
  }

  const bStart = sumRow + 2;
  sb.cell(bStart, 1, { text: 'B. Normalized matrix N (n_ij = a_ij / S_j), priority weight w_i, WSV_i and CV_i', style: 2 });
  const bHdr = bStart + 1;
  sb.cell(bHdr, 1, { text: 'Criterion', style: 3 });
  for (let j = 0; j < n; j++) sb.cell(bHdr, 2 + j, { text: res.criteria[j].code, style: 3 });
  const colW = 2 + n;
  const colWsv = 3 + n;
  const colCv = 4 + n;
  sb.cell(bHdr, colW, { text: 'Weight w_i', style: 3 });
  sb.cell(bHdr, colWsv, { text: 'WSV_i', style: 3 });
  sb.cell(bHdr, colCv, { text: 'CV_i', style: 3 });

  const bFirstData = bHdr + 1;
  const lastNormCol = colLetter(1 + n);
  const wColL = colLetter(colW);
  const wsvColL = colLetter(colWsv);
  const cvColL = colLetter(colCv);

  for (let i = 0; i < n; i++) {
    const r = bFirstData + i;
    const srcR = 6 + i;
    sb.cell(r, 1, { formula: `=A${srcR}`, cached: `${res.criteria[i].code} ${res.criteria[i].name}`, style: 5 });
    for (let j = 0; j < n; j++) {
      const colL = colLetter(2 + j);
      sb.cell(r, 2 + j, {
        formula: `=${colL}${srcR}/${colL}$${sumRow}`,
        cached: res.normalized_matrix[i][j],
        style: 12
      });
    }
    sb.cell(r, colW, { formula: `=AVERAGE(B${r}:${lastNormCol}${r})`, cached: res.weights_vector[i], style: 10 });
    const wsvTerms = Array.from({ length: n }, (_, j) => `${colLetter(2 + j)}${srcR}*$${wColL}$${bFirstData + j}`).join('+');
    sb.cell(r, colWsv, { formula: `=${wsvTerms}`, cached: res.wsv[i], style: 12 });
    sb.cell(r, colCv, { formula: `=${wsvColL}${r}/${wColL}${r}`, cached: res.cv[i], style: 12 });
  }

  const bTotal = bFirstData + n;
  sb.cell(bTotal, 1, { text: 'Total', style: 6 });
  for (let j = 0; j < n; j++) {
    const colL = colLetter(2 + j);
    sb.cell(bTotal, 2 + j, { formula: `=SUM(${colL}${bFirstData}:${colL}${bTotal - 1})`, cached: 1, style: 12 });
  }
  sb.cell(bTotal, colW, { formula: `=SUM(${wColL}${bFirstData}:${wColL}${bTotal - 1})`, cached: 1, style: 10 });

  const cStart = bTotal + 2;
  sb.cell(cStart, 1, { text: 'C. Consistency check', style: 2 });
  sb.cell(cStart, 4, { text: 'n', style: 3 });
  sb.cell(cStart, 5, { text: 'Random Index', style: 3 });

  for (let k = 1; k <= 10; k++) {
    sb.cell(cStart + k, 4, { num: k, style: 5 });
    sb.cell(cStart + k, 5, { num: SAATY_RI_TABLE[k], style: 13 });
  }

  const rN = cStart + 1;
  const rLam = cStart + 2;
  const rCi = cStart + 3;
  const rRi = cStart + 4;
  const rCr = cStart + 5;
  const rSt = cStart + 6;

  sb.cell(rN, 1, { text: 'Number of criteria n', style: 5 });
  sb.cell(rN, 2, { formula: `=COUNTA(A6:A${5 + n})`, cached: n, style: 5 });
  sb.cell(rLam, 1, { text: 'Principal eigenvalue λmax = average of CV_i', style: 5 });
  sb.cell(rLam, 2, { formula: `=AVERAGE(${cvColL}${bFirstData}:${cvColL}${bTotal - 1})`, cached: res.lambda_max, style: 12 });
  sb.cell(rCi, 1, { text: 'Consistency Index CI = (λmax - n) / (n - 1)', style: 5 });
  sb.cell(rCi, 2, { formula: `=(B${rLam}-B${rN})/(B${rN}-1)`, cached: res.ci, style: 12 });
  sb.cell(rRi, 1, { text: 'Random Index RI (lookup, Saaty table)', style: 5 });
  sb.cell(rRi, 2, { formula: `=INDEX(E${cStart + 1}:E${cStart + 10},MATCH(B${rN},D${cStart + 1}:D${cStart + 10},0))`, cached: res.ri, style: 13 });
  sb.cell(rCr, 1, { text: 'Consistency Ratio CR = CI / RI', style: 5 });
  sb.cell(rCr, 2, { formula: `=IF(B${rN}<=2,0,B${rCi}/B${rRi})`, cached: res.cr, style: 14 });
  sb.cell(rSt, 1, { text: 'Status (accept if CR < 0.10)', style: 5 });
  sb.cell(rSt, 2, { formula: `=IF(B${rCr}<0.1,"CONSISTENT (CR < 10%)","INCONSISTENT - revise judgments")`, cached: res.status_label, style: 6 });

  return sb.toXml();
}

function buildSubCriteriaSheet(
  res: ReturnType<typeof calculateSubCriteriaWeights>,
  defs: SubCriterionDefinition[],
  ahpRes: ReturnType<typeof calculateAhp>
): string {
  const sb = new SheetBuilder();
  sb.setColWidth(1, 26);
  sb.setColWidth(2, 46);
  for (let c = 3; c <= 8; c++) sb.setColWidth(c, 16);

  sb.cell(1, 1, { text: 'Sheet 2. Global weights of 14 sub-criteria (Group weight × Local weight)', style: 1 });
  sb.cell(2, 1, { text: 'Legend: blue on yellow = input; green text = cross-sheet link from AHP_CR; green fill = key output.', style: 16 });
  sb.cell(3, 1, { text: 'Weight source switch (1 = Proposed, 2 = AHP Sheet 1)', style: 2 });
  sb.cell(3, 2, { num: res.weight_source_mode, style: 4 });

  sb.cell(5, 1, { text: 'Criterion group', style: 3 });
  sb.cell(5, 2, { text: 'Proposed form weight', style: 3 });
  sb.cell(5, 3, { text: 'AHP weight (Sheet 1)', style: 3 });
  sb.cell(5, 4, { text: 'Group weight used', style: 3 });

  DEFAULT_CRITERIA_GROUPS.forEach((g, idx) => {
    const r = 6 + idx;
    const ahpW = ahpRes.weights_vector[idx] ?? g.proposed_weight;
    const activeW = res.active_group_weights[g.code] ?? g.proposed_weight;
    sb.cell(r, 1, { text: g.excel_label, style: 5 });
    sb.cell(r, 2, { num: g.proposed_weight, style: 8 });
    sb.cell(r, 3, { formula: `=AHP_CR!H${16 + idx}`, cached: ahpW, style: 11 });
    sb.cell(r, 4, {
      formula: res.weight_source_mode === 3 ? undefined : `=CHOOSE($B$3,B${r},C${r})`,
      num: res.weight_source_mode === 3 ? activeW : undefined,
      cached: res.weight_source_mode === 3 ? undefined : activeW,
      style: 10
    });
  });

  sb.cell(12, 1, { text: 'Total', style: 6 });
  sb.cell(12, 2, { formula: '=SUM(B6:B11)', cached: 1, style: 9 });
  sb.cell(12, 3, { formula: '=SUM(C6:C11)', cached: 1, style: 9 });
  sb.cell(12, 4, { formula: '=SUM(D6:D11)', cached: 1, style: 10 });

  sb.cell(15, 1, { text: 'Group', style: 3 });
  sb.cell(15, 2, { text: 'Sub-criterion', style: 3 });
  sb.cell(15, 3, { text: 'Local weight', style: 3 });
  sb.cell(15, 4, { text: 'Global weight', style: 3 });
  sb.cell(15, 5, { text: 'Global points (/100)', style: 3 });
  sb.cell(15, 6, { text: 'Proposed form points', style: 3 });
  sb.cell(15, 7, { text: 'Difference', style: 3 });
  sb.cell(15, 8, { text: 'Group local sum check', style: 3 });

  const seenGroups = new Set<string>();
  res.sub_criteria.forEach((row, idx) => {
    const r = 16 + idx;
    const def = defs[idx];
    sb.cell(r, 1, { text: row.group_name, style: 5 });
    sb.cell(r, 2, { text: def?.name_en || row.name_en, style: 5 });
    sb.cell(r, 3, { num: row.local_weight, style: 8 });
    sb.cell(r, 4, { formula: `=INDEX($D$6:$D$11,MATCH(A${r},$A$6:$A$11,0))*C${r}`, cached: row.global_weight, style: 9 });
    sb.cell(r, 5, { formula: `=D${r}*100`, cached: row.global_points, style: 13 });
    sb.cell(r, 6, { num: row.proposed_points, style: 13 });
    sb.cell(r, 7, { formula: `=E${r}-F${r}`, cached: row.difference, style: 13 });
    if (!seenGroups.has(row.group_name)) {
      seenGroups.add(row.group_name);
      sb.cell(r, 8, { formula: `=SUMIF($A$16:$A$29,A${r},$C$16:$C$29)`, cached: row.group_local_sum, style: 9 });
    }
  });

  sb.cell(30, 1, { text: 'Total', style: 6 });
  sb.cell(30, 4, { formula: '=SUM(D16:D29)', cached: 1, style: 10 });
  sb.cell(30, 5, { formula: '=SUM(E16:E29)', cached: 100, style: 6 });
  sb.cell(30, 6, { formula: '=SUM(F16:F29)', cached: 100, style: 13 });
  sb.cell(30, 7, { formula: '=SUM(G16:G29)', cached: 0, style: 13 });

  return sb.toXml();
}

function buildTopsisSheet(res: ReturnType<typeof runTopsis>): string {
  const sb = new SheetBuilder();
  const n = res.criteria.length;
  const m = res.results_by_original_order.length;
  const lastCol = colLetter(1 + n);

  sb.setColWidth(1, 30);
  for (let c = 2; c <= Math.max(7, n + 2); c++) sb.setColWidth(c, 18);

  sb.cell(1, 1, { text: `Sheet 3. TOPSIS example: ranking ${m} suppliers`, style: 1 });
  sb.cell(2, 1, { text: 'Legend: blue on yellow = input; black = formula; green fill = key output. Method: Hwang & Yoon (1981).', style: 16 });
  sb.cell(4, 1, { text: 'Item', style: 3 });
  sb.cell(5, 1, { text: 'Weight', style: 5 });
  sb.cell(6, 1, { text: 'Criterion type', style: 5 });

  res.criteria.forEach((cr, j) => {
    const c = 2 + j;
    const hdr = cr.unit && !cr.name.includes('(') && cr.type === 'Cost' ? `${cr.name} (${cr.unit})` : cr.name;
    sb.cell(4, c, { text: hdr, style: 3 });
    sb.cell(5, c, { num: cr.weight, style: 4 });
    sb.cell(6, c, { text: cr.type, style: 4 });
  });
  sb.cell(5, 2 + n, { formula: `=SUM(B5:${lastCol}5)`, cached: 1, style: 6 });

  sb.cell(7, 1, { text: 'Step 1. Decision matrix X', style: 2 });
  res.results_by_original_order.forEach((alt, i) => {
    const r = 8 + i;
    sb.cell(r, 1, { text: alt.label, style: 5 });
    alt.raw_values.forEach((val, j) => sb.cell(r, 2 + j, { num: val, style: 4 }));
  });

  const normRow = 8 + m;
  sb.cell(normRow, 1, { text: 'Column norm √(ΣX²)', style: 6 });
  for (let j = 0; j < n; j++) {
    const colL = colLetter(2 + j);
    sb.cell(normRow, 2 + j, { formula: `=SQRT(SUMSQ(${colL}8:${colL}${7 + m}))`, cached: res.column_norms[j], style: 12 });
  }

  const rTitle = normRow + 2;
  sb.cell(rTitle, 1, { text: 'Step 2. Vector-normalized matrix R (r_ij = x_ij / norm_j)', style: 2 });
  const rHdr = rTitle + 1;
  sb.cell(rHdr, 1, { text: 'Supplier', style: 3 });
  res.criteria.forEach((cr, j) => sb.cell(rHdr, 2 + j, { text: cr.name, style: 3 }));
  const rStart = rHdr + 1;
  res.results_by_original_order.forEach((alt, i) => {
    const r = rStart + i;
    sb.cell(r, 1, { formula: `=A${8 + i}`, cached: alt.label, style: 5 });
    for (let j = 0; j < n; j++) {
      const colL = colLetter(2 + j);
      sb.cell(r, 2 + j, { formula: `=${colL}${8 + i}/${colL}$${normRow}`, cached: alt.normalized_values[j], style: 12 });
    }
  });

  const vTitle = rStart + m + 1;
  sb.cell(vTitle, 1, { text: 'Step 3. Weighted normalized matrix V (v_ij = w_j × r_ij)', style: 2 });
  const vHdr = vTitle + 1;
  sb.cell(vHdr, 1, { text: 'Supplier', style: 3 });
  res.criteria.forEach((cr, j) => sb.cell(vHdr, 2 + j, { text: cr.name, style: 3 }));
  const vStart = vHdr + 1;
  const vEnd = vStart + m - 1;
  res.results_by_original_order.forEach((alt, i) => {
    const r = vStart + i;
    sb.cell(r, 1, { formula: `=A${8 + i}`, cached: alt.label, style: 5 });
    for (let j = 0; j < n; j++) {
      const colL = colLetter(2 + j);
      sb.cell(r, 2 + j, { formula: `=${colL}${rStart + i}*${colL}$5`, cached: alt.weighted_values[j], style: 12 });
    }
  });

  const idTitle = vEnd + 2;
  sb.cell(idTitle, 1, { text: 'Step 4. Ideal solutions', style: 2 });
  const idHdr = idTitle + 1;
  sb.cell(idHdr, 1, { text: 'Solution', style: 3 });
  res.criteria.forEach((cr, j) => sb.cell(idHdr, 2 + j, { text: cr.name, style: 3 }));
  const rowPos = idHdr + 1;
  const rowNeg = idHdr + 2;
  sb.cell(rowPos, 1, { text: 'Positive ideal A+ (max benefit, min cost)', style: 5 });
  sb.cell(rowNeg, 1, { text: 'Negative ideal A- (min benefit, max cost)', style: 5 });
  for (let j = 0; j < n; j++) {
    const colL = colLetter(2 + j);
    sb.cell(rowPos, 2 + j, { formula: `=IF(${colL}$6="Benefit",MAX(${colL}${vStart}:${colL}${vEnd}),MIN(${colL}${vStart}:${colL}${vEnd}))`, cached: res.ideal_positive[j], style: 12 });
    sb.cell(rowNeg, 2 + j, { formula: `=IF(${colL}$6="Benefit",MIN(${colL}${vStart}:${colL}${vEnd}),MAX(${colL}${vStart}:${colL}${vEnd}))`, cached: res.ideal_negative[j], style: 12 });
  }

  const dTitle = rowNeg + 2;
  sb.cell(dTitle, 1, { text: 'Steps 5-6. Distances, closeness coefficient and rank', style: 2 });
  const dHdr = dTitle + 1;
  sb.cell(dHdr, 1, { text: 'Supplier', style: 3 });
  sb.cell(dHdr, 2, { text: 'D+ (to A+)', style: 3 });
  sb.cell(dHdr, 3, { text: 'D- (to A-)', style: 3 });
  sb.cell(dHdr, 4, { text: 'Closeness Ci = D- / (D+ + D-)', style: 3 });
  sb.cell(dHdr, 5, { text: 'Rank', style: 3 });

  const dStart = dHdr + 1;
  const dEnd = dStart + m - 1;
  res.results_by_original_order.forEach((alt, i) => {
    const r = dStart + i;
    const vR = vStart + i;
    sb.cell(r, 1, { formula: `=A${8 + i}`, cached: alt.label, style: 5 });
    sb.cell(r, 2, { formula: `=SQRT(SUMXMY2(B${vR}:${lastCol}${vR},$B$${rowPos}:$${lastCol}$${rowPos}))`, cached: alt.d_plus, style: 12 });
    sb.cell(r, 3, { formula: `=SQRT(SUMXMY2(B${vR}:${lastCol}${vR},$B$${rowNeg}:$${lastCol}$${rowNeg}))`, cached: alt.d_minus, style: 12 });
    sb.cell(r, 4, { formula: `=C${r}/(B${r}+C${r})`, cached: alt.ci, style: 14 });
    sb.cell(r, 5, { formula: `=RANK(D${r},$D$${dStart}:$D$${dEnd},0)`, cached: alt.rank, style: 6 });
  });

  const bestRow = dEnd + 2;
  sb.cell(bestRow, 1, { text: 'Best supplier', style: 6 });
  sb.cell(bestRow, 2, { formula: `=INDEX(A${dStart}:A${dEnd},MATCH(1,E${dStart}:E${dEnd},0))`, cached: res.best_supplier, style: 6 });

  return sb.toXml();
}

function buildScorecardSheet(sc: NonNullable<ExportWorkbookOptions['scorecard']>): string {
  const sb = new SheetBuilder();
  sb.setColWidth(1, 14);
  sb.setColWidth(2, 26);
  sb.setColWidth(3, 44);
  for (let c = 4; c <= 7; c++) sb.setColWidth(c, 16);

  sb.cell(1, 1, { text: `Scorecard 100 Report — ${sc.supplierName}`, style: 1 });
  sb.cell(2, 1, { text: `Cycle: ${sc.cycleName} | Template: ${sc.templateName} | Screening: ${sc.screeningPassed ? 'PASSED (4/4)' : 'FAILED'}`, style: 16 });
  ['Code', 'Group', 'Sub-criterion', 'Global Points', 'Raw Score (1-5)', 'Weighted Score', 'Gap'].forEach((h, i) => sb.cell(4, 1 + i, { text: h, style: 3 }));

  sc.result.items.forEach((item, idx) => {
    const r = 5 + idx;
    sb.cell(r, 1, { text: item.template_code, style: 5 });
    sb.cell(r, 2, { text: item.group_name, style: 5 });
    sb.cell(r, 3, { text: item.name_vi, style: 5 });
    sb.cell(r, 4, { num: item.global_points, style: 13 });
    sb.cell(r, 5, { num: item.raw_score, style: 4 });
    sb.cell(r, 6, { formula: `=D${r}*E${r}/5`, cached: item.weighted_score, style: 13 });
    sb.cell(r, 7, { formula: `=D${r}-F${r}`, cached: item.gap, style: 13 });
  });

  const endR = 4 + sc.result.items.length;
  const totR = endR + 1;
  sb.cell(totR, 1, { text: 'TOTAL', style: 6 });
  sb.cell(totR, 4, { formula: `=SUM(D5:D${endR})`, cached: sc.result.max_score, style: 6 });
  sb.cell(totR, 6, { formula: `=SUM(F5:F${endR})`, cached: sc.result.total_score, style: 6 });
  sb.cell(totR, 7, { formula: `=SUM(G5:G${endR})`, cached: sc.result.total_gap, style: 6 });
  sb.cell(totR + 2, 1, { text: 'Final Grade', style: 2 });
  sb.cell(totR + 2, 2, { text: `${sc.result.grade} — ${sc.result.grade_label_vi}`, style: 6 });

  return sb.toXml();
}

function buildDeaSheet(dea: DeaRunResult): string {
  const sb = new SheetBuilder();
  sb.setColWidth(1, 26);
  for (let c = 2; c <= 8; c++) sb.setColWidth(c, 16);

  sb.cell(1, 1, { text: `DEA Benchmark (${dea.model_type} — ${dea.orientation}-Oriented)`, style: 1 });
  sb.cell(2, 1, { text: `DMUs: ${dea.dmu_count} (Min: ${dea.min_recommended_dmu}) | Efficient: ${dea.efficient_count} | Avg θ*: ${dea.avg_efficiency.toFixed(4)}`, style: 16 });
  ['DMU', 'Theta (θ*)', 'Status', 'Input Red. %', 'Scale Eff.', 'Peers (λ*)', 'Input Slacks', 'Output Slacks'].forEach((h, i) => sb.cell(4, 1 + i, { text: h, style: 3 }));

  dea.results.forEach((row, idx) => {
    const r = 5 + idx;
    sb.cell(r, 1, { text: row.label, style: 5 });
    sb.cell(r, 2, { num: row.theta, style: row.is_efficient ? 14 : 12 });
    sb.cell(r, 3, { text: row.efficiency_status, style: row.is_efficient ? 6 : 5 });
    sb.cell(r, 4, { num: row.input_reduction_potential_pct, style: 13 });
    sb.cell(r, 5, { num: row.scale_efficiency ?? 1, style: 12 });
    sb.cell(r, 6, { text: row.peers.map((p) => `${p.label} (${p.lambda.toFixed(3)})`).join('; '), style: 5 });
    sb.cell(r, 7, { text: row.slacks.inputs.map((v) => v.toFixed(3)).join(', '), style: 5 });
    sb.cell(r, 8, { text: row.slacks.outputs.map((v) => v.toFixed(3)).join(', '), style: 5 });
  });

  return sb.toXml();
}

const ROOT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

function buildContentTypesXml(sheetCount: number): string {
  const overrides = Array.from(
    { length: sheetCount },
    (_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  ).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${overrides}
</Types>`;
}

function buildWorkbookXml(sheetNames: string[]): string {
  const tags = sheetNames.map((name, i) => `<sheet name="${xmlEsc(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <calcPr fullCalcOnLoad="1"/>
  <sheets>${tags}</sheets>
</workbook>`;
}

function buildWorkbookRelsXml(sheetCount: number): string {
  const rels = Array.from(
    { length: sheetCount },
    (_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
  ).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${rels}
  <Relationship Id="rId${sheetCount + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
}
