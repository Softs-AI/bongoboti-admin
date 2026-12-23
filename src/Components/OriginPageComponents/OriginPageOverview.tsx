import { EmptyCell } from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { getAdminOriginListApi } from "@/services/adminBannerBrandAndXategoryServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import CatalogueListPage from "../ReusableComponents/CatalogueListPage";
import { dateColumn } from "../ReusableComponents/dateColumn";
import AddOrEditOriginModal from "./AddOrEditOriginModal";

const OriginPageOverview = () => {
  const { api, getKey } = getAdminOriginListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/origin/delete/${id}`);
      toast.success("Region deleted successfully");
      refetch();
    } catch {
      toast.error("Error on delete region");
    }
  };

  return (
    <CatalogueListPage
      title="Regions and weaves"
      singular="region"
      plural="regions"
      nameHeader="Region or weave"
      emptyMessage="Add a region or weave, such as Dhakai, Tangail or Benarasi."
      rows={data?.results}
      rowKey={(row) => row._id}
      loading={isLoading}
      isError={isError}
      refetch={refetch}
      nameOf={(row) => row.name}
      metaOf={(row) => row.slug}
      searchText={(row) => `${row.name} ${row.title ?? ""} ${row.slug ?? ""}`}
      minWidth={720}
      columns={[
        {
          key: "title",
          header: "Title",
          cell: (row) =>
            row.title ? (
              <span className="line-clamp-2">{row.title}</span>
            ) : (
              <EmptyCell />
            ),
        },
        dateColumn("createdAt"),
        dateColumn("updatedAt"),
      ]}
      onDelete={(row) => handleDelete(row._id)}
      form={(props) => <AddOrEditOriginModal {...props} />}
    />
  );
};

export default OriginPageOverview;
