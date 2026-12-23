import { exportMetaCatalogCsvApi } from "@/services/metaCatalogServices";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiDownload } from "react-icons/fi";
import { Button } from "../ui";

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
    <Button
      onClick={handleExport}
      loading={isExporting}
      icon={<FiDownload aria-hidden />}
      title="Download all products as a Meta (Facebook) catalogue CSV"
      className={className}
    >
      <span className="max-sm:sr-only">
        {isExporting ? "Exporting..." : "Meta catalogue"}
      </span>
    </Button>
  );
};

export default ExportMetaCatalogueButton;
