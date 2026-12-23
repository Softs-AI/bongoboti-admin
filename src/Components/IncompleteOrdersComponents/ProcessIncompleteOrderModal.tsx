import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";
import OrderCreateForm from "../Orders/OrderCreateForm";

interface Props {
  selectedOrderForProcess?: SingleIncompleteOrderDetails;
  handleClose?: () => void;
  title?: string;
  /** Saved on the order; tells the backend which list it came from. */
  createdFrom?: string;
  /** Existing customer to attach the order to, instead of matching by phone. */
  customerId?: string;
  onOrderCreated?: () => void;
}

const ProcessIncompleteOrderModal = ({
  selectedOrderForProcess,
  handleClose,
  title = "Process incomplete order",
  createdFrom = "incomplete order",
  customerId,
  onOrderCreated,
}: Props) => (
  <OrderCreateForm
    variant="modal"
    title={title}
    initialOrder={selectedOrderForProcess}
    createdFrom={createdFrom}
    customerId={customerId}
    handleClose={handleClose}
    onOrderCreated={onOrderCreated}
  />
);

export default ProcessIncompleteOrderModal;
