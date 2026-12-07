# Module 1: Lexical Analyser (Demonstration Notes)

> Demo material for this portal. Not an official college or university resource.

## Role of the lexical analyser
The lexical analyser reads the source program as characters and groups them into **tokens**.
It also removes whitespace and comments and reports invalid characters.

## Key terms
- **Token**: a category such as identifier, keyword, number or operator.
- **Lexeme**: the actual character sequence matched, e.g. `count`.
- **Pattern**: the rule describing the lexemes of a token, usually a regular expression.

## Example
For `sum = a + 10;` the tokens are: ID(sum), ASSIGN, ID(a), PLUS, NUM(10), SEMICOLON.
