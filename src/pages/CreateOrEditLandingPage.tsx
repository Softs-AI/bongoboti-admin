import LandingPageEditor from "@/Components/LandingPageProducts/LandingPageEditor";
import { useParams } from "react-router-dom";

const CreateOrEditLandingPage = ({ type }: { type: string }) => {
  const { id } = useParams();
  return (
    <LandingPageEditor
      type={type === "edit" ? "edit" : "new"}
      landingSlug={id ?? ""}
    />
  );
};

export default CreateOrEditLandingPage;
