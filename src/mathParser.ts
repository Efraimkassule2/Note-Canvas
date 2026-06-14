export const SAFE_MATH_WORDS = new Set([
  'pi', 'e', 'sqrt', 'sin', 'cos', 'tan', 'abs', 'log', 'ln', 'pow', 'min', 'max'
]);

class MathParser {
  private tokens: string[] = [];
  private index = 0;

  constructor(expression: string) {
    this.tokenize(expression);
  }

  private tokenize(expr: string) {
    // Matches decimals, words, or standard math operators
    const regex = /[0-9]+(?:\.[0-9]+)?|[a-zA-Z]+|[-+*/%^()]/g;
    this.tokens = expr.match(regex) || [];
    this.index = 0;
  }

  private peek(): string | null {
    return this.index < this.tokens.length ? this.tokens[this.index] : null;
  }

  private consume(): string {
    return this.tokens[this.index++];
  }

  public parse(): number {
    const val = this.expression();
    if (this.index < this.tokens.length) {
      throw new Error("Caracteres adicionais na expressão");
    }
    return val;
  }

  private expression(): number {
    let result = this.term();
    while (true) {
      const token = this.peek();
      if (token === '+') {
        this.consume();
        result += this.term();
      } else if (token === '-') {
        this.consume();
        result -= this.term();
      } else {
        break;
      }
    }
    return result;
  }

  private term(): number {
    let result = this.factor();
    while (true) {
      const token = this.peek();
      if (token === '*') {
        this.consume();
        result *= this.factor();
      } else if (token === '/') {
        this.consume();
        const divisor = this.factor();
        if (divisor === 0) throw new Error("Divisão por zero");
        result /= divisor;
      } else if (token === '%') {
        this.consume();
        result %= this.factor();
      } else {
        break;
      }
    }
    return result;
  }

  private factor(): number {
    const result = this.power();
    const token = this.peek();
    if (token === '^') {
      this.consume();
      return Math.pow(result, this.factor());
    }
    return result;
  }

  private power(): number {
    const token = this.peek();
    if (token === '+') {
      this.consume();
      return this.power();
    }
    if (token === '-') {
      this.consume();
      return -this.power();
    }
    return this.primary();
  }

  private primary(): number {
    const token = this.peek();
    if (!token) {
      throw new Error("Fim da expressão esperado");
    }

    if (/^[0-9]+(?:\.[0-9]+)?$/.test(token)) {
      this.consume();
      return parseFloat(token);
    }

    if (token === '(') {
      this.consume();
      const val = this.expression();
      if (this.peek() !== ')') {
        throw new Error("Esperado ')'");
      }
      this.consume(); // Consume ')'
      return val;
    }

    if (/^[a-zA-Z]+$/.test(token)) {
      const name = this.consume().toLowerCase();

      // Constants
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;

      // Unary Functions
      const nextToken = this.peek();
      if (nextToken !== '(') {
        throw new Error(`Constante ou função desconhecida: ${name}`);
      }
      this.consume(); // Consume '('
      const arg = this.expression();
      if (this.peek() !== ')') {
        throw new Error("Esperado ')'");
      }
      this.consume(); // Consume ')'

      switch (name) {
        case 'sqrt': return Math.sqrt(arg);
        case 'sin': return Math.sin(arg);
        case 'cos': return Math.cos(arg);
        case 'tan': return Math.tan(arg);
        case 'abs': return Math.abs(arg);
        case 'log': return Math.log10(arg);
        case 'ln': return Math.log(arg);
        default: throw new Error(`Função desconhecida: ${name}`);
      }
    }

    throw new Error(`Caractere inválido: ${token}`);
  }
}

export function evaluateMath(expr: string): number | null {
  try {
    const cleaned = expr.replace(/\s+/g, '');
    if (!cleaned) return null;
    const parser = new MathParser(expr);
    return parser.parse();
  } catch (err) {
    return null;
  }
}

/**
 * Searches backward from the position before '=' to isolate and evaluate the mathematical expression.
 */
export function extractAndEvaluate(text: string): { expression: string; result: string } | null {
  let index = text.length - 1;
  let accumulated = "";
  let wordBuffer = "";

  while (index >= 0) {
    const char = text[index];

    if (/[0-9.+-/*%^()\s]/.test(char)) {
      if (wordBuffer) {
        const lowerWord = wordBuffer.toLowerCase();
        if (SAFE_MATH_WORDS.has(lowerWord)) {
          accumulated = wordBuffer + accumulated;
          wordBuffer = "";
        } else {
          break; // Stop at regular text word
        }
      }
      accumulated = char + accumulated;
    } else if (/[a-zA-Z]/.test(char)) {
      wordBuffer = char + wordBuffer;
    } else {
      break; // Stop at punctuation like colons, newlines, etc.
    }
    index--;
  }

  // Flush remaining letters
  if (wordBuffer) {
    const lowerWord = wordBuffer.toLowerCase();
    if (SAFE_MATH_WORDS.has(lowerWord)) {
      accumulated = wordBuffer + accumulated;
    }
  }

  const expr = accumulated.trim();
  if (!expr) return null;

  // Ignore simple floats or single-number integers
  const isPureNumber = /^\d+(?:\.\d+)?$/.test(expr);
  if (isPureNumber) return null;

  const resultNum = evaluateMath(expr);
  if (resultNum !== null && !isNaN(resultNum)) {
    let formattedResult = "";
    if (Number.isInteger(resultNum)) {
      formattedResult = resultNum.toString();
    } else {
      formattedResult = parseFloat(resultNum.toFixed(10)).toString();
    }
    return {
      expression: expr,
      result: formattedResult
    };
  }

  return null;
}
