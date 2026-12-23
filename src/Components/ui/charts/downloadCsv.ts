/** Saves rows as a CSV that Excel opens with Bangla intact. */
export const downloadCsv = (
  fileName: string,
  rows: (string | number)[][],
) => {
  const cell = (value: string | number) => {
    // A leading = + - @ in text would run as a formula in a spreadsheet.
    const text =
      typeof value === "string" ? value.replace(/^([=+\-@])/, "'$1") : value;
    return `"${String(text).replace(/"/g, '""')}"`;
  };
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
