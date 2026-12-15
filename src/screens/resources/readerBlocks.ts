export interface ReaderBlock {
  kind: 'heading' | 'text' | 'item';
  text: string;
}

/**
 * Découpe un texte brut : une ligne vide sépare deux paragraphes, « # » ouvre un intertitre,
 * « - » une ligne de liste. Aucun autre code n'est interprété, rien n'est supprimé.
 */
export function readerBlocks(source: string): ReaderBlock[] {
  const blocks: ReaderBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: 'text', text: paragraph.join(' ') });
    paragraph = [];
  };
  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const heading = /^#{1,6}\s+(.+)$/.exec(line)?.[1];
    const item = /^[-•*]\s+(.+)$/.exec(line)?.[1];
    if (line && !heading && !item) {
      paragraph.push(line);
      continue;
    }
    flush();
    if (heading) blocks.push({ kind: 'heading', text: heading });
    else if (item) blocks.push({ kind: 'item', text: item });
  }
  flush();
  return blocks;
}
