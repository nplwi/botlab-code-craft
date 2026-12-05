import type { EngineExecutionResult, LevelItem, SimulationStep } from '../types';

/**
 * Deterministic TypeScript C-subset interpreter/AST evaluator.
 * Supports: int, float, double, char, 1D/2D arrays, for, while, if/else,
 * arithmetic/bitwise/logical operators, printf, user functions, and robot APIs.
 */

type TokenType =
  | 'number'
  | 'string'
  | 'char'
  | 'ident'
  | 'keyword'
  | 'op'
  | 'punct'
  | 'eof';

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

const KEYWORDS = new Set([
  'int',
  'float',
  'double',
  'char',
  'void',
  'const',
  'unsigned',
  'signed',
  'long',
  'short',
  'if',
  'else',
  'for',
  'while',
  'return',
  'break',
  'continue',
]);

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;

  while (i < src.length) {
    const ch = src[i];
    if (ch === '\n') {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Preprocessor directives like #include <stdio.h>
    if (ch === '#') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    // Single-line comment
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    // Multi-line comment
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') line++;
        i++;
      }
      i += 2;
      continue;
    }
    // String literal
    if (ch === '"') {
      i++;
      let s = '';
      while (i < src.length && src[i] !== '"') {
        if (src[i] === '\\' && i + 1 < src.length) {
          const nxt = src[i + 1];
          if (nxt === 'n') s += '\n';
          else if (nxt === 't') s += '\t';
          else s += nxt;
          i += 2;
        } else {
          s += src[i++];
        }
      }
      i++;
      tokens.push({ type: 'string', value: s, line });
      continue;
    }
    // Char literal
    if (ch === "'") {
      i++;
      let c = '';
      if (src[i] === '\\' && i + 1 < src.length) {
        c = src[i + 1] === 'n' ? '\n' : src[i + 1];
        i += 2;
      } else {
        c = src[i++];
      }
      if (src[i] === "'") i++;
      tokens.push({ type: 'char', value: c, line });
      continue;
    }
    // Number
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) {
        num += src[i++];
      }
      if (src[i] === 'f' || src[i] === 'F') i++;
      tokens.push({ type: 'number', value: num, line });
      continue;
    }
    // Identifier / Keyword
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) {
        id += src[i++];
      }
      tokens.push({
        type: KEYWORDS.has(id) ? 'keyword' : 'ident',
        value: id,
        line,
      });
      continue;
    }
    // Two-char operators
    const two = src.slice(i, i + 2);
    if (
      [
        '==',
        '!=',
        '<=',
        '>=',
        '&&',
        '||',
        '++',
        '--',
        '+=',
        '-=',
        '*=',
        '/=',
        '%=',
        '<<',
        '>>',
      ].includes(two)
    ) {
      tokens.push({ type: 'op', value: two, line });
      i += 2;
      continue;
    }
    // Single-char operators
    if ('+-*/%<>=!&|^~'.includes(ch)) {
      tokens.push({ type: 'op', value: ch, line });
      i++;
      continue;
    }
    // Punctuation
    if ('(){}[];,.:?'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch, line });
      i++;
      continue;
    }
    throw new Error(`Karakter tidak dikenal '${ch}' pada baris ${line}`);
  }

  tokens.push({ type: 'eof', value: '', line });
  return tokens;
}

// --- AST Types ---
type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'str'; value: string }
  | { kind: 'var'; name: string }
  | { kind: 'index'; target: Expr; index: Expr }
  | { kind: 'call'; name: string; args: Expr[] }
  | { kind: 'unary'; op: string; expr: Expr; prefix: boolean }
  | { kind: 'binary'; op: string; left: Expr; right: Expr }
  | { kind: 'ternary'; cond: Expr; thenExpr: Expr; elseExpr: Expr }
  | { kind: 'assign'; op: string; target: Expr; value: Expr }
  | { kind: 'initList'; items: Expr[] };

type Stmt =
  | { kind: 'block'; body: Stmt[] }
  | { kind: 'seq'; body: Stmt[] }
  | { kind: 'varDecl'; varType: string; name: string; dims: Array<Expr | null>; init?: Expr }
  | { kind: 'expr'; expr: Expr }
  | { kind: 'if'; cond: Expr; thenBranch: Stmt; elseBranch?: Stmt }
  | { kind: 'while'; cond: Expr; body: Stmt }
  | { kind: 'for'; init?: Stmt | Expr; cond?: Expr; update?: Expr; body: Stmt }
  | { kind: 'return'; expr?: Expr }
  | { kind: 'break' }
  | { kind: 'continue' }
  | { kind: 'funcDecl'; returnType: string; name: string; params: Array<{ type: string; name: string }>; body: Stmt };

class Parser {
  private pos = 0;
  private tokens: Token[];
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const t = this.peek();
    if (t.type !== 'eof') this.pos++;
    return t;
  }

  private match(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      this.advance();
      return true;
    }
    return false;
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.peek();
    if (t.type === type && (value === undefined || t.value === value)) {
      return this.advance();
    }
    throw new Error(
      `Kesalahan sintaks pada baris ${t.line}: diharapkan '${value ?? type}', ditemukan '${t.value || 'EOF'}'`
    );
  }

  private isQualifier(t: Token): boolean {
    return t.type === 'keyword' && ['const', 'unsigned', 'signed', 'long', 'short'].includes(t.value);
  }

  private isTypeKeyword(t: Token): boolean {
    return (
      t.type === 'keyword' &&
      ['int', 'float', 'double', 'char', 'void', 'const', 'unsigned', 'signed', 'long', 'short'].includes(t.value)
    );
  }

  private consumeTypeSpec(): string {
    let base = 'int';
    while (this.isTypeKeyword(this.peek())) {
      const tok = this.advance();
      if (!this.isQualifier(tok)) {
        base = tok.value;
      }
    }
    return base;
  }

  parseProgram(): Stmt[] {
    const stmts: Stmt[] = [];
    while (this.peek().type !== 'eof') {
      stmts.push(this.parseTopLevelOrStmt());
    }
    return stmts;
  }

  private parseTopLevelOrStmt(): Stmt {
    // Check for function declaration or prototype (skipping optional qualifiers)
    let lookahead = 0;
    while (this.isQualifier(this.peek(lookahead))) lookahead++;
    if (
      this.isTypeKeyword(this.peek(lookahead)) &&
      this.peek(lookahead + 1).type === 'ident' &&
      this.peek(lookahead + 2).value === '('
    ) {
      const returnType = this.consumeTypeSpec();
      const name = this.advance().value;
      this.expect('punct', '(');
      const params: Array<{ type: string; name: string }> = [];
      if (!this.match('punct', ')')) {
        do {
          if (this.peek().value === 'void' && this.peek(1).value === ')') {
            this.advance();
            break;
          }
          const pType = this.consumeTypeSpec();
          const pName = this.expect('ident').value;
          if (this.match('punct', '[')) {
            if (this.peek().value !== ']') this.parseExpr();
            this.expect('punct', ']');
          }
          params.push({ type: pType, name: pName });
        } while (this.match('punct', ','));
        this.expect('punct', ')');
      }
      if (this.match('punct', ';')) {
        return { kind: 'seq', body: [] };
      }
      const body = this.parseBlock();
      return { kind: 'funcDecl', returnType, name, params, body };
    }
    return this.parseStmt();
  }

  private parseBlock(): Stmt {
    this.expect('punct', '{');
    const body: Stmt[] = [];
    while (this.peek().type !== 'eof' && this.peek().value !== '}') {
      body.push(this.parseStmt());
    }
    this.expect('punct', '}');
    return { kind: 'block', body };
  }

  private parseStmt(): Stmt {
    const t = this.peek();
    if (t.value === '{') return this.parseBlock();
    if (t.type === 'keyword' && t.value === 'if') {
      this.advance();
      this.expect('punct', '(');
      const cond = this.parseExpr();
      this.expect('punct', ')');
      const thenBranch = this.parseStmt();
      let elseBranch: Stmt | undefined;
      if (this.match('keyword', 'else')) {
        elseBranch = this.parseStmt();
      }
      return { kind: 'if', cond, thenBranch, elseBranch };
    }
    if (t.type === 'keyword' && t.value === 'while') {
      this.advance();
      this.expect('punct', '(');
      const cond = this.parseExpr();
      this.expect('punct', ')');
      const body = this.parseStmt();
      return { kind: 'while', cond, body };
    }
    if (t.type === 'keyword' && t.value === 'for') {
      this.advance();
      this.expect('punct', '(');
      let init: Stmt | Expr | undefined;
      if (!this.match('punct', ';')) {
        if (this.isTypeKeyword(this.peek())) {
          init = this.parseVarDecl();
        } else {
          init = this.parseExpr();
          this.expect('punct', ';');
        }
      }
      let cond: Expr | undefined;
      if (!this.match('punct', ';')) {
        cond = this.parseExpr();
        this.expect('punct', ';');
      }
      let update: Expr | undefined;
      if (!this.match('punct', ')')) {
        update = this.parseExpr();
        this.expect('punct', ')');
      }
      const body = this.parseStmt();
      return { kind: 'for', init, cond, update, body };
    }
    if (t.type === 'keyword' && t.value === 'return') {
      this.advance();
      let expr: Expr | undefined;
      if (this.peek().value !== ';') {
        expr = this.parseExpr();
      }
      this.expect('punct', ';');
      return { kind: 'return', expr };
    }
    if (t.type === 'keyword' && t.value === 'break') {
      this.advance();
      this.expect('punct', ';');
      return { kind: 'break' };
    }
    if (t.type === 'keyword' && t.value === 'continue') {
      this.advance();
      this.expect('punct', ';');
      return { kind: 'continue' };
    }
    if (this.isTypeKeyword(t)) {
      return this.parseVarDecl();
    }
    if (this.match('punct', ';')) {
      return { kind: 'block', body: [] };
    }
    const expr = this.parseExpr();
    this.expect('punct', ';');
    return { kind: 'expr', expr };
  }

  private parseVarDecl(): Stmt {
    const varType = this.consumeTypeSpec();
    const decls: Stmt[] = [];
    do {
      const name = this.expect('ident').value;
      const dims: Array<Expr | null> = [];
      while (this.match('punct', '[')) {
        if (this.peek().value === ']') {
          dims.push(null);
        } else {
          dims.push(this.parseExpr());
        }
        this.expect('punct', ']');
      }
      let init: Expr | undefined;
      if (this.match('op', '=')) {
        init = this.parseInitExpr();
      }
      decls.push({ kind: 'varDecl', varType, name, dims, init });
    } while (this.match('punct', ','));
    this.expect('punct', ';');
    return decls.length === 1 ? decls[0] : { kind: 'seq', body: decls };
  }

  private parseInitExpr(): Expr {
    if (this.match('punct', '{')) {
      const items: Expr[] = [];
      if (!this.match('punct', '}')) {
        do {
          items.push(this.parseInitExpr());
        } while (this.match('punct', ','));
        this.expect('punct', '}');
      }
      return { kind: 'initList', items };
    }
    return this.parseExpr();
  }

  private parseExpr(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    const left = this.parseTernary();
    const t = this.peek();
    if (
      t.type === 'op' &&
      ['=', '+=', '-=', '*=', '/=', '%='].includes(t.value)
    ) {
      const op = this.advance().value;
      const right = this.parseAssign();
      return { kind: 'assign', op, target: left, value: right };
    }
    return left;
  }

  private parseTernary(): Expr {
    const cond = this.parseLogicalOr();
    if (this.match('punct', '?')) {
      const thenExpr = this.parseExpr();
      this.expect('punct', ':');
      const elseExpr = this.parseTernary();
      return { kind: 'ternary', cond, thenExpr, elseExpr };
    }
    return cond;
  }

  private parseLogicalOr(): Expr {
    let left = this.parseLogicalAnd();
    while (this.match('op', '||')) {
      left = { kind: 'binary', op: '||', left, right: this.parseLogicalAnd() };
    }
    return left;
  }

  private parseLogicalAnd(): Expr {
    let left = this.parseBitOr();
    while (this.match('op', '&&')) {
      left = { kind: 'binary', op: '&&', left, right: this.parseBitOr() };
    }
    return left;
  }

  private parseBitOr(): Expr {
    let left = this.parseBitXor();
    while (this.match('op', '|')) {
      left = { kind: 'binary', op: '|', left, right: this.parseBitXor() };
    }
    return left;
  }

  private parseBitXor(): Expr {
    let left = this.parseBitAnd();
    while (this.match('op', '^')) {
      left = { kind: 'binary', op: '^', left, right: this.parseBitAnd() };
    }
    return left;
  }

  private parseBitAnd(): Expr {
    let left = this.parseEquality();
    while (this.match('op', '&')) {
      left = { kind: 'binary', op: '&', left, right: this.parseEquality() };
    }
    return left;
  }

  private parseEquality(): Expr {
    let left = this.parseRelational();
    while (this.peek().type === 'op' && ['==', '!='].includes(this.peek().value)) {
      const op = this.advance().value;
      left = { kind: 'binary', op, left, right: this.parseRelational() };
    }
    return left;
  }

  private parseRelational(): Expr {
    let left = this.parseShift();
    while (
      this.peek().type === 'op' &&
      ['<', '<=', '>', '>='].includes(this.peek().value)
    ) {
      const op = this.advance().value;
      left = { kind: 'binary', op, left, right: this.parseShift() };
    }
    return left;
  }

  private parseShift(): Expr {
    let left = this.parseAdd();
    while (this.peek().type === 'op' && ['<<', '>>'].includes(this.peek().value)) {
      const op = this.advance().value;
      left = { kind: 'binary', op, left, right: this.parseAdd() };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === 'op' && ['+', '-'].includes(this.peek().value)) {
      const op = this.advance().value;
      left = { kind: 'binary', op, left, right: this.parseMul() };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === 'op' && ['*', '/', '%'].includes(this.peek().value)) {
      const op = this.advance().value;
      left = { kind: 'binary', op, left, right: this.parseUnary() };
    }
    return left;
  }

  private parseUnary(): Expr {
    const t = this.peek();
    if (t.type === 'op' && ['-', '+', '!', '~', '++', '--'].includes(t.value)) {
      const op = this.advance().value;
      return { kind: 'unary', op, expr: this.parseUnary(), prefix: true };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('punct', '[')) {
        const index = this.parseExpr();
        this.expect('punct', ']');
        expr = { kind: 'index', target: expr, index };
      } else if (this.peek().type === 'op' && ['++', '--'].includes(this.peek().value)) {
        const op = this.advance().value;
        expr = { kind: 'unary', op, expr, prefix: false };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === 'number') {
      this.advance();
      return { kind: 'num', value: Number(t.value) };
    }
    if (t.type === 'string') {
      this.advance();
      return { kind: 'str', value: t.value };
    }
    if (t.type === 'char') {
      this.advance();
      return { kind: 'num', value: t.value.charCodeAt(0) };
    }
    if (t.type === 'ident') {
      const name = this.advance().value;
      if (this.match('punct', '(')) {
        const args: Expr[] = [];
        if (!this.match('punct', ')')) {
          do {
            args.push(this.parseExpr());
          } while (this.match('punct', ','));
          this.expect('punct', ')');
        }
        return { kind: 'call', name, args };
      }
      return { kind: 'var', name };
    }
    if (this.match('punct', '(')) {
      const expr = this.parseExpr();
      this.expect('punct', ')');
      return expr;
    }
    throw new Error(`Ekspresi tidak valid dekat '${t.value}' pada baris ${t.line}`);
  }
}

type CVal = number | string | CVal[];

class ReturnSignal {
  value: CVal;
  constructor(value: CVal) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

export function runC(
  code: string,
  items: LevelItem[] = [],
  startPos: { x: number; y: number; dir: 0 | 1 | 2 | 3 } = { x: 0, y: 0, dir: 1 }
): EngineExecutionResult {
  const start = performance.now();
  const steps: SimulationStep[] = [];
  const logs: string[] = [];

  try {
    const tokens = tokenize(code);
    const parser = new Parser(tokens);
    const program = parser.parseProgram();

    const funcs = new Map<string, Extract<Stmt, { kind: 'funcDecl' }>>();
    const globalEnv: Map<string, CVal> = new Map();
    const globalTypes: Map<string, string> = new Map();

    let execBudget = 2000;
    let curX = startPos.x;
    let curY = startPos.y;
    let curDir: 0 | 1 | 2 | 3 = startPos.dir;

    const tickBudget = () => {
      if (--execBudget <= 0) {
        throw new Error('Batas langkah eksekusi C terlampaui (maks 2000). Periksa loop!');
      }
    };

    const pushStep = (partial: Omit<SimulationStep, 'stepIndex'>) => {
      if (steps.length >= 2000) {
        throw new Error('Terlalu banyak langkah simulasi.');
      }
      steps.push({ stepIndex: steps.length, ...partial });
    };

    const scopes: Array<{ vars: Map<string, CVal>; types: Map<string, string> }> = [
      { vars: globalEnv, types: globalTypes },
    ];

    const lookup = (name: string): { vars: Map<string, CVal>; types: Map<string, string> } | null => {
      for (let i = scopes.length - 1; i >= 0; i--) {
        if (scopes[i].vars.has(name)) return scopes[i];
      }
      return null;
    };

    const formatPrintf = (fmt: string, args: CVal[]): string => {
      let argIdx = 0;
      return fmt.replace(/%(\.\d+)?[dfsc%]/g, (spec) => {
        if (spec === '%%') return '%';
        const val = args[argIdx++];
        if (spec.endsWith('d')) return String(Math.trunc(Number(val ?? 0)));
        if (spec.endsWith('f')) {
          const precMatch = spec.match(/\.(\d+)/);
          const prec = precMatch ? Number(precMatch[1]) : 6;
          return Number(val ?? 0).toFixed(prec);
        }
        if (spec.endsWith('c')) return typeof val === 'number' ? String.fromCharCode(val) : String(val ?? '');
        if (spec.endsWith('s')) return String(val ?? '');
        return spec;
      });
    };

    const callBuiltin = (name: string, args: CVal[]): CVal | undefined => {
      switch (name) {
        case 'printf': {
          const fmt = String(args[0] ?? '');
          const out = formatPrintf(fmt, args.slice(1));
          out.split('\n').forEach((line, idx, arr) => {
            if (idx === arr.length - 1 && line === '') return;
            logs.push(line);
          });
          return out.length;
        }
        case 'jumlah_data':
          return items.length;
        case 'ambil_nilai':
        case 'ambil_kemanisan': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          return Number(items[idx]?.value ?? 0);
        }
        case 'cek_alergi': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          return items[idx]?.tag === 'alergi ceri' ? 1 : 0;
        }
        case 'sortir': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          const mode = args[1];
          const isJuice = mode === 1 || mode === 'jus' || mode === 'juice';
          pushStep({
            action: 'sortir',
            targetIndex: idx,
            decision: isJuice ? 'juice' : 'compost',
          });
          return 0;
        }
        case 'beri_ceri': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          const flag = Boolean(Number(args[1] ?? 0));
          pushStep({
            action: 'beri_ceri',
            targetIndex: idx,
            decision: flag ? 'cherry' : 'skip',
          });
          return 0;
        }
        case 'proses': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          const dec = Number(args[1] ?? 0) === 1 ? 'ok' : 'alert';
          const val = args[2];
          pushStep({
            action: 'proses',
            targetIndex: idx,
            decision: dec,
            value: typeof val === 'number' || typeof val === 'string' ? val : undefined,
          });
          return 0;
        }
        case 'maju': {
          const n = args.length > 0 ? Math.trunc(Number(args[0])) : 1;
          for (let i = 0; i < n; i++) {
            if (curDir === 0) curY -= 1;
            else if (curDir === 1) curX += 1;
            else if (curDir === 2) curY += 1;
            else curX -= 1;
            pushStep({ action: 'maju', x: curX, y: curY, dir: curDir });
          }
          return 0;
        }
        case 'belok_kiri': {
          curDir = ((curDir + 3) % 4) as 0 | 1 | 2 | 3;
          pushStep({ action: 'belok_kiri', x: curX, y: curY, dir: curDir });
          return 0;
        }
        case 'belok_kanan': {
          curDir = ((curDir + 1) % 4) as 0 | 1 | 2 | 3;
          pushStep({ action: 'belok_kanan', x: curX, y: curY, dir: curDir });
          return 0;
        }
        case 'luncurkan': {
          const idx = Math.trunc(Number(args[0] ?? 0));
          const waktu = Number(args[1] ?? 0);
          pushStep({
            action: 'luncurkan',
            targetIndex: idx,
            decision: 'launch',
            value: waktu,
          });
          return 0;
        }
        case 'catat': {
          const label = String(args[0] ?? '');
          const val = args[1] ?? 0;
          pushStep({
            action: 'catat',
            label,
            value: typeof val === 'number' || typeof val === 'string' ? val : String(val),
          });
          return 0;
        }
        default:
          return undefined;
      }
    };

    const setLValue = (target: Expr, val: CVal, varTypeHint?: string) => {
      const coerce = (v: CVal, t?: string): CVal => {
        if (t === 'int' && typeof v === 'number') return Math.trunc(v);
        return v;
      };
      if (target.kind === 'var') {
        const sc = lookup(target.name);
        if (!sc) throw new Error(`Variabel '${target.name}' belum dideklarasikan.`);
        sc.vars.set(target.name, coerce(val, varTypeHint ?? sc.types.get(target.name)));
        return;
      }
      if (target.kind === 'index') {
        const container = evalExpr(target.target);
        const idx = Math.trunc(Number(evalExpr(target.index)));
        if (!Array.isArray(container)) {
          throw new Error('Operasi indeks [] hanya berlaku untuk array.');
        }
        container[idx] = coerce(val, varTypeHint);
        return;
      }
      throw new Error('Target penugasan tidak valid.');
    };

    const evalExpr = (expr: Expr): CVal => {
      switch (expr.kind) {
        case 'num':
          return expr.value;
        case 'str':
          return expr.value;
        case 'var': {
          const sc = lookup(expr.name);
          if (!sc) throw new Error(`Variabel '${expr.name}' tidak ditemukan.`);
          return sc.vars.get(expr.name)!;
        }
        case 'index': {
          const arr = evalExpr(expr.target);
          const idx = Math.trunc(Number(evalExpr(expr.index)));
          if (!Array.isArray(arr)) throw new Error('Bukan array.');
          return arr[idx] ?? 0;
        }
        case 'initList':
          return expr.items.map(evalExpr);
        case 'call': {
          const args = expr.args.map(evalExpr);
          const builtin = callBuiltin(expr.name, args);
          if (builtin !== undefined) return builtin;
          const fn = funcs.get(expr.name);
          if (!fn) throw new Error(`Fungsi '${expr.name}' tidak ditemukan.`);
          const localVars = new Map<string, CVal>();
          const localTypes = new Map<string, string>();
          fn.params.forEach((p, idx) => {
            localVars.set(p.name, args[idx] ?? 0);
            localTypes.set(p.name, p.type);
          });
          scopes.push({ vars: localVars, types: localTypes });
          try {
            execStmt(fn.body);
          } catch (sig) {
            if (sig instanceof ReturnSignal) {
              return sig.value;
            }
            throw sig;
          } finally {
            scopes.pop();
          }
          return 0;
        }
        case 'unary': {
          if (expr.op === '++' || expr.op === '--') {
            const cur = Number(evalExpr(expr.expr));
            const next = expr.op === '++' ? cur + 1 : cur - 1;
            setLValue(expr.expr, next);
            return expr.prefix ? next : cur;
          }
          const v = Number(evalExpr(expr.expr));
          if (expr.op === '-') return -v;
          if (expr.op === '+') return +v;
          if (expr.op === '!') return v === 0 ? 1 : 0;
          if (expr.op === '~') return ~Math.trunc(v);
          return v;
        }
        case 'binary': {
          if (expr.op === '&&') {
            return Number(evalExpr(expr.left)) !== 0 && Number(evalExpr(expr.right)) !== 0 ? 1 : 0;
          }
          if (expr.op === '||') {
            return Number(evalExpr(expr.left)) !== 0 || Number(evalExpr(expr.right)) !== 0 ? 1 : 0;
          }
          const l = Number(evalExpr(expr.left));
          const r = Number(evalExpr(expr.right));
          switch (expr.op) {
            case '+': return l + r;
            case '-': return l - r;
            case '*': return l * r;
            case '/': {
              if (r === 0) throw new Error('Pembagian dengan nol!');
              return Number.isInteger(l) && Number.isInteger(r) ? Math.trunc(l / r) : l / r;
            }
            case '%': return Math.trunc(l) % Math.trunc(r);
            case '==': return l === r ? 1 : 0;
            case '!=': return l !== r ? 1 : 0;
            case '<': return l < r ? 1 : 0;
            case '<=': return l <= r ? 1 : 0;
            case '>': return l > r ? 1 : 0;
            case '>=': return l >= r ? 1 : 0;
            case '&': return Math.trunc(l) & Math.trunc(r);
            case '|': return Math.trunc(l) | Math.trunc(r);
            case '^': return Math.trunc(l) ^ Math.trunc(r);
            case '<<': return Math.trunc(l) << Math.trunc(r);
            case '>>': return Math.trunc(l) >> Math.trunc(r);
          }
          return 0;
        }
        case 'ternary': {
          return Number(evalExpr(expr.cond)) !== 0
            ? evalExpr(expr.thenExpr)
            : evalExpr(expr.elseExpr);
        }
        case 'assign': {
          const rhs = evalExpr(expr.value);
          if (expr.op === '=') {
            setLValue(expr.target, rhs);
            return rhs;
          }
          const cur = Number(evalExpr(expr.target));
          const r = Number(rhs);
          let next = cur;
          if (expr.op === '+=') next = cur + r;
          else if (expr.op === '-=') next = cur - r;
          else if (expr.op === '*=') next = cur * r;
          else if (expr.op === '/=') next = Number.isInteger(cur) && Number.isInteger(r) ? Math.trunc(cur / r) : cur / r;
          else if (expr.op === '%=') next = Math.trunc(cur) % Math.trunc(r);
          setLValue(expr.target, next);
          return next;
        }
      }
    };

    const makeZeroArray = (dims: number[]): CVal => {
      if (dims.length === 0) return 0;
      const len = dims[0];
      return Array.from({ length: len }, () => makeZeroArray(dims.slice(1)));
    };

    const execStmt = (stmt: Stmt): void => {
      tickBudget();
      switch (stmt.kind) {
        case 'funcDecl':
          funcs.set(stmt.name, stmt);
          return;
        case 'seq': {
          for (const s of stmt.body) {
            execStmt(s);
          }
          return;
        }
        case 'block': {
          scopes.push({ vars: new Map(), types: new Map() });
          try {
            for (const s of stmt.body) {
              execStmt(s);
            }
          } finally {
            scopes.pop();
          }
          return;
        }
        case 'varDecl': {
          const top = scopes[scopes.length - 1];
          top.types.set(stmt.name, stmt.varType);
          if (stmt.dims.length > 0) {
            if (stmt.init) {
              top.vars.set(stmt.name, evalExpr(stmt.init));
            } else {
              const sizes = stmt.dims.map((d) => (d ? Math.trunc(Number(evalExpr(d))) : 0));
              top.vars.set(stmt.name, makeZeroArray(sizes));
            }
          } else {
            let val: CVal = stmt.init ? evalExpr(stmt.init) : 0;
            if (stmt.varType === 'int' && typeof val === 'number') val = Math.trunc(val);
            top.vars.set(stmt.name, val);
          }
          return;
        }
        case 'expr':
          evalExpr(stmt.expr);
          return;
        case 'if': {
          if (Number(evalExpr(stmt.cond)) !== 0) {
            execStmt(stmt.thenBranch);
          } else if (stmt.elseBranch) {
            execStmt(stmt.elseBranch);
          }
          return;
        }
        case 'while': {
          while (Number(evalExpr(stmt.cond)) !== 0) {
            tickBudget();
            try {
              execStmt(stmt.body);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          return;
        }
        case 'for': {
          scopes.push({ vars: new Map(), types: new Map() });
          try {
            if (stmt.init) {
              if (
                'kind' in stmt.init &&
                (stmt.init.kind === 'varDecl' || stmt.init.kind === 'block' || stmt.init.kind === 'seq')
              ) {
                execStmt(stmt.init as Stmt);
              } else {
                evalExpr(stmt.init as Expr);
              }
            }
            while (stmt.cond ? Number(evalExpr(stmt.cond)) !== 0 : true) {
              tickBudget();
              try {
                execStmt(stmt.body);
              } catch (sig) {
                if (sig instanceof BreakSignal) break;
                if (sig instanceof ContinueSignal) {
                  if (stmt.update) evalExpr(stmt.update);
                  continue;
                }
                throw sig;
              }
              if (stmt.update) evalExpr(stmt.update);
            }
          } finally {
            scopes.pop();
          }
          return;
        }
        case 'return':
          throw new ReturnSignal(stmt.expr ? evalExpr(stmt.expr) : 0);
        case 'break':
          throw new BreakSignal();
        case 'continue':
          throw new ContinueSignal();
      }
    };

    // Execute top-level declarations/statements
    const topStmts: Stmt[] = [];
    for (const s of program) {
      if (s.kind === 'funcDecl') {
        funcs.set(s.name, s);
      } else if (s.kind === 'varDecl') {
        execStmt(s);
      } else {
        topStmts.push(s);
      }
    }

    const mainFn = funcs.get('main');
    if (mainFn) {
      try {
        execStmt(mainFn.body);
      } catch (sig) {
        if (!(sig instanceof ReturnSignal)) throw sig;
      }
    } else {
      for (const s of topStmts) {
        execStmt(s);
      }
    }

    return {
      success: true,
      steps,
      logs,
      executionMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      success: false,
      steps,
      logs,
      error: err instanceof Error ? err.message : String(err),
      executionMs: Math.round(performance.now() - start),
    };
  }
}
