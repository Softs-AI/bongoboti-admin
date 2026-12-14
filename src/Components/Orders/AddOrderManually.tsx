import OrderCreateForm from "./OrderCreateForm";

const AddOrderManually = () => (
  <OrderCreateForm
    variant="page"
    title="Add New Order"
    createdFrom="admin panel"
    lookupCustomerByPhone
  />
);

export default AddOrderManually;
