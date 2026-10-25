declare module "html-to-docx" {
  type HtmlToDocxFn = (
    htmlString: string,
    headerHTMLString?: string | null,
    documentOptions?: Record<string, unknown>,
    footerHTMLString?: string | null,
  ) => Promise<ArrayBuffer | Buffer | Uint8Array>;

  const htmlToDocx: HtmlToDocxFn;
  export default htmlToDocx;
}
