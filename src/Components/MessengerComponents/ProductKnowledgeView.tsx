import { Button, confirmDialog, PageHeader } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { KNOWLEDGE_KEY, listProductKnowledge } from "@/services/messengerServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
import KnowledgeEditor from "./KnowledgeEditor";
import KnowledgeList from "./KnowledgeList";

/** Extra details and photos of a product, for the Messenger AI. */
const ProductKnowledgeView = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [dirty, setDirty] = useState(false);
  const productId = params.get("product") ?? "";
  const saved = useQuery({ queryKey: [KNOWLEDGE_KEY], queryFn: listProductKnowledge, refetchOnWindowFocus: false });

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const backToList = async () => {
    if (dirty) {
      const leave = await confirmDialog({
        title: "Leave without saving?",
        description: "Your changes to this product will be lost.",
        confirmLabel: "Leave",
        danger: true,
      });
      if (!leave) return;
    }
    setParams({});
  };

  const back = <FiArrowLeft aria-hidden className="size-4" />;
  return (
    <div className={productId ? "" : "flex h-full min-h-0 flex-col"}>
      <PageHeader
        title="Product knowledge"
        description={
          productId
            ? "Answer what customers ask. Leave a box empty if you are not sure."
            : "Choose a product, then tell the Messenger AI what the product page does not say."
        }
        actions={
          productId ? (
            <Button icon={back} onClick={() => void backToList()}>
              All products
            </Button>
          ) : (
            <Button icon={back} onClick={() => navigate(ROUTES.MESSENGER)}>
              Inbox
            </Button>
          )
        }
      />
      {productId ? (
        <KnowledgeEditor key={productId} productId={productId} onDirty={setDirty} />
      ) : (
        <KnowledgeList saved={saved} onOpen={(id) => setParams({ product: id })} />
      )}
    </div>
  );
};

export default ProductKnowledgeView;
