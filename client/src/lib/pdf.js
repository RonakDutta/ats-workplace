export const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Opens the file dialog for one PDF. Gives null when it is closed or the file does not fit. */
export function pickPdf({ onRefused }) {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/pdf,.pdf";
    input.hidden = true;
    // Some browsers forget an input that is not on the page.
    document.body.append(input);

    const finish = (file) => {
      input.remove();
      resolve(file);
    };
    input.addEventListener("cancel", () => finish(null));
    input.addEventListener("change", () => {
      const [file] = input.files;
      const fits = file && file.size <= MAX_PDF_BYTES && /\.pdf$/i.test(file.name);
      if (file && !fits) onRefused();
      finish(fits ? file : null);
    });
    input.click();
  });
}
