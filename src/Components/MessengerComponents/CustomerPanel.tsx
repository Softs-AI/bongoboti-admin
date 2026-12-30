import { Drawer, Tabs } from "@/Components/ui";
import { useState } from "react";
import CustomerHistory from "./CustomerHistory";
import CustomerOrders from "./CustomerOrders";

type View = "orders" | "history";

const VIEWS: { value: View; label: string }[] = [
  { value: "orders", label: "Orders" },
  { value: "history", label: "History" },
];

const Views = ({ id }: { id: string }) => {
  const [view, setView] = useState<View>("orders");
  return (
    <div className="flex h-full flex-col">
      <Tabs label="Show" value={view} options={VIEWS} onChange={setView} className="px-5" />
      {/* The history scrolls by itself, because it starts at its end. */}
      <div className={`min-h-0 flex-1 ${view === "orders" ? "overflow-y-auto overscroll-contain p-5" : ""}`}>
        {view === "orders" ? <CustomerOrders id={id} /> : <CustomerHistory id={id} />}
      </div>
    </div>
  );
};

/** A Messenger customer's orders, and all that happened with them, in a panel from the side. */
const CustomerPanel = ({ id, name, open, onClose }: { id: string; name: string; open: boolean; onClose: () => void }) => (
  <Drawer open={open} onClose={onClose} title="Orders and history" description={name} flush>
    <Views id={id} />
  </Drawer>
);

export default CustomerPanel;
