import { ROUTES } from "@/Routes";
import { getAwsFoldersAndFilesList } from "@/services/awsMediaServices";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

const MediaCenterPage = () => {
  const { api, getKey } = getAwsFoldersAndFilesList();

  const { data, isLoading, isError } = useQuery({
    queryKey: getKey(),
    queryFn: api,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500 text-lg">Loading media...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-red-500 text-lg">Failed to load media.</p>
      </div>
    );
  }

  return (
    <div className="pb-6">
      <h2 className="text-2xl font-bold mb-6">Media Center</h2>

      {/* Folders Section */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Folders</h3>
        {data?.folders.length === 0 ? (
          <p className="text-gray-500">No folders available.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data?.folders.map((folder, idx) => (
              <Link to={ROUTES.MEDIA_CENTER_FOLDER(folder)}>
                <div
                  key={idx}
                  className="flex flex-col items-center p-4 border rounded-lg hover:shadow-lg cursor-pointer transition"
                >
                  <div className="bg-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8 text-gray-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
                      />
                    </svg>
                  </div>
                  <p className="text-center text-sm font-medium">{folder}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Files Section */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">Files</h3>
        {data?.files.length === 0 ? (
          <p className="text-gray-500">No files available.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data?.files.map((file: any, idx: number) => (
              <div
                key={idx}
                className="flex flex-col items-center p-4 border rounded-lg hover:shadow-lg cursor-pointer transition"
              >
                {file.type?.startsWith("image") ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-24 h-24 object-cover rounded mb-2"
                  />
                ) : (
                  <div className="bg-gray-200 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8 text-gray-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 8h10M7 12h10m-4 4h4"
                      />
                    </svg>
                  </div>
                )}
                <p className="text-center text-sm font-medium truncate max-w-[80px]">
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaCenterPage;
