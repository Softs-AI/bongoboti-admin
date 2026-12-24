import {
  ATTRIBUTES_URL,
  deleteAttributeRecord,
  errorMessage,
  getAttributesApi,
} from "@/services/attributeServices";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import AttributeModal from "./AttributeModal";

const AttributesOverview = () => {
  const { api, getKey } = getAttributesApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string, name: string) => {
    try {
      if (!(await deleteAttributeRecord(`${ATTRIBUTES_URL}/${id}`, name))) return;
      toast.success("Attribute deleted");
      refetch();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to delete the attribute"));
    }
  };

  return (
    <CatalogueListPage
      title="Attributes"
      singular="attribute"
      plural="attributes"
      emptyMessage="Add one, such as a property your products differ by."
      rows={data?.results}
      rowKey={(row) => row._id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(row) => row.name}
      metaOf={(row) => row.values.map((v) => v.name).join(", ") || "No values yet"}
      searchText={(row) => `${row.name} ${row.values.map((v) => v.name).join(" ")}`}
      minWidth={680}
      columns={[
        {
          key: "values",
          header: "Values",
          width: 90,
          align: "right",
          sortable: true,
          sortValue: (row) => row.values.length,
          cell: (row) => row.values.length,
        },
        {
          key: "shown",
          header: "Shown in",
          width: 180,
          cell: (row) =>
            [row.showInFilters && "Filters", row.showInMenu && "Menu", row.showOnHome && "Home"]
              .filter(Boolean)
              .join(", ") || "Product page only",
        },
        dateColumn("updatedAt"),
      ]}
      onDelete={(row) => handleDelete(row._id, row.name)}
      form={(props) => <AttributeModal {...props} />}
    />
  );
};

export default AttributesOverview;
