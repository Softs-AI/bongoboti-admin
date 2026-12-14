import { exportMetaCatalogCsvApi } from "@/services/metaCatalogServices";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiDownload } from "react-icons/fi";

/**
 * Downloads every product as a CSV in Meta's catalogue data-feed format
 * (Commerce Manager → Catalogue → Data sources → Data feed). The server builds
 * it with the same mapping as the catalog sync, so `id` is the product ID the
 * Pixel sends as `content_ids`.
 */
const ExportMetaCatalogueButton = ({ className }: { className?: string }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const { blob, exported, skipped } = await exportMetaCatalogCsvApi();
      if (!exported) {
        toast.error("No products with an image, link and price to export");
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `meta-catalogue-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(
        skipped
          ? `Exported ${exported} products (${skipped} skipped: no image, link or price)`
          : `Exported ${exported} products`,
      );
    } catch {
      toast.error("Could not export the catalogue");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      title="Download all products as a Meta (Facebook) catalogue CSV"
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
      }
    >
      <FiDownload className="h-3 w-3" />
      {isExporting ? "Exporting..." : "Meta Catalogue"}
    </button>
  );
};

export default ExportMetaCatalogueButton;
