import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { useContext } from "react";

const WelcomeMessage = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  return (
    <div>
      <span>Hi {userDetails?.name}! Welcome to BONGOBOTI admin panel</span>
    </div>
  );
};

export default WelcomeMessage;
