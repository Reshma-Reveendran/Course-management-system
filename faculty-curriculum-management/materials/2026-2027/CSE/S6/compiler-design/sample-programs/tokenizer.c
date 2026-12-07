/* Demonstration material: tokenizer for simple arithmetic expressions. */
#include <stdio.h>
#include <ctype.h>

int main(void) {
    const char *s = "sum = a + 10;";
    for (int i = 0; s[i];) {
        if (isspace((unsigned char)s[i])) { i++; }
        else if (isalpha((unsigned char)s[i])) {
            printf("ID: ");
            while (isalnum((unsigned char)s[i])) putchar(s[i++]);
            putchar('\n');
        } else if (isdigit((unsigned char)s[i])) {
            printf("NUM: ");
            while (isdigit((unsigned char)s[i])) putchar(s[i++]);
            putchar('\n');
        } else { printf("SYMBOL: %c\n", s[i++]); }
    }
    return 0;
}
