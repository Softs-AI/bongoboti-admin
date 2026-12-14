interface Props {
  userDetails: any;
}

const UserDetails = ({ userDetails }: Props) => {
  return (
    <div className="col-span-3 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-100 via-white to-pink-100 p-6 shadow-md">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
          <span className="text-blue-600">Name</span>
          <span className="text-gray-800">{userDetails?.result?.name}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
          <span className="text-blue-600">Phone</span>
          <span className="text-gray-800">
            {userDetails?.result?.mobileNumber}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
          <span className="text-blue-600">Email</span>
          <span className="text-gray-800">{userDetails?.result?.email}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
          <span className="text-blue-600">Division</span>
          <span className="text-gray-800">{userDetails?.result?.division}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
          <span className="text-blue-600">District</span>
          <span className="text-gray-800">{userDetails?.result?.division}</span>
        </div>
        <div className="flex items-center justify-between gap-4 text-xs font-semibold text-blue-900">
          <span className="text-blue-600">Address</span>
          <span className="text-right text-gray-800">
            {userDetails?.result?.deliveryAddress}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
