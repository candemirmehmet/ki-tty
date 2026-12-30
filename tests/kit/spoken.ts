/** What the mocked speakLine was asked to say, in order. Its own module, so the speech mock can import it. */
export const spoken: { text: string; lang: string; opts: Record<string, unknown> }[] = [];
