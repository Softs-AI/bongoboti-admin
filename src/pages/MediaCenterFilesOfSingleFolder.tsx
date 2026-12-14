import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAwsFilesOfAFolder } from "@/services/awsMediaServices";
import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";

const MediaCenterFilesOfSingleFolder = () => {
  const { folderName } = useParams();
  const navigate = useNavigate();
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const { api, getKey } = getAwsFilesOfAFolder(folderName as string);

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: getKey(),
    queryFn: api,
    refetchOnWindowFocus: false,
  });

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500 text-lg">Loading files...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-red-500 text-lg">Failed to load files.</p>
      </div>
    );
  }

  return (
    <div className="pb-6 px-4">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition"
      >
        ← Back to Folders
      </button>

      <h2 className="text-2xl font-bold mb-6">
        Files in folder: {folderName} ({data?.files?.length})
      </h2>

      {data?.files?.length === 0 ? (
        <p className="text-gray-500">No files found in this folder.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {data.files.map((file) => (
            <div
              key={file.Key}
              className="flex flex-col items-center p-2 border rounded-lg hover:shadow-lg transition cursor-pointer"
              onClick={() => {
                if (file.type === "video") setSelectedVideo(file.Key);
              }}
            >
              {/* File Preview */}
              {file.type === "image" || file.type === "gif" ? (
                <img
                  src={`${AWS_IMAGE_URL}/${file.Key}`}
                  alt={file.Key}
                  className="w-24 h-24 object-cover rounded mb-2"
                />
              ) : file.type === "video" ? (
                <video
                  src={`${AWS_IMAGE_URL}/${file.Key}`}
                  className="w-40 h-60 object-cover rounded mb-2"
                  controls
                />
              ) : file.type === "audio" ? (
                <div className="w-24 h-24 flex items-center justify-center bg-gray-200 rounded mb-2">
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
                      d="M9 19V6l12-2v13"
                    />
                  </svg>
                </div>
              ) : file.type === "pdf" ? (
                <div className="w-24 h-24 flex items-center justify-center bg-red-100 rounded mb-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8 text-red-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v8m4-4H8"
                    />
                  </svg>
                </div>
              ) : (
                <div className="w-24 h-24 flex items-center justify-center bg-gray-200 rounded mb-2">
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
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
              )}

              {/* File Info */}
              <p className="text-sm font-medium truncate max-w-[100px] text-center">
                {file.Key.split("/").pop()}
              </p>
              <p className="text-xs text-gray-500">
                {(file.Size / 1024).toFixed(2)} KB
              </p>
              <p className="text-xs text-gray-400">
                {new Date(file.LastModified).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Video Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg overflow-hidden w-11/12 md:w-3/4 lg:w-1/2">
            <div className="flex justify-end p-2">
              <button
                onClick={() => setSelectedVideo(null)}
                className="text-gray-700 hover:text-gray-900 font-bold text-lg"
              >
                ✕
              </button>
            </div>
            <video
              src={`${AWS_IMAGE_URL}/${selectedVideo}`}
              controls
              autoPlay
              className="w-full h-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaCenterFilesOfSingleFolder;
