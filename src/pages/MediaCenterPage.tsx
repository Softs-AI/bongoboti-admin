import {
  EmptyState,
  ErrorState,
  FilterBar,
  PageHeader,
  Panel,
  SectionHeader,
  Skeleton,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAwsFoldersAndFilesList } from "@/services/awsMediaServices";
import { getApiErrorMessage } from "@/utils/apiError";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiFile, FiFolder } from "react-icons/fi";
import { Link } from "react-router-dom";

const GRID =
  "m-0 grid list-none grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

const MediaCenterPage = () => {
  const [search, setSearch] = useState("");
  const { api, getKey } = getAwsFoldersAndFilesList();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: getKey(),
    queryFn: api,
    refetchOnWindowFocus: false,
  });

  const query = search.trim().toLowerCase();
  const allFolders = data?.folders ?? [];
  const allFiles: { name?: string; url?: string; type?: string }[] =
    data?.files ?? [];
  const folders = allFolders.filter((folder) =>
    folder.toLowerCase().includes(query),
  );
  const files = allFiles.filter((file) =>
    String(file.name ?? "")
      .toLowerCase()
      .includes(query),
  );

  return (
    <div>
      <PageHeader
        title="Media center"
        count={
          data
            ? `${allFolders.length} ${allFolders.length === 1 ? "folder" : "folders"}, ${allFiles.length} ${allFiles.length === 1 ? "file" : "files"}`
            : undefined
        }
      />

      <FilterBar
        search={{
          value: search,
          onSubmit: setSearch,
          live: true,
          placeholder: "Search folders and files",
          className: "w-full sm:w-72",
        }}
      />

      {isLoading ? (
        <div role="status" aria-label="Loading media" className={GRID}>
          {Array.from({ length: 12 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <Panel flush className="mt-5">
          <ErrorState
            message={getApiErrorMessage(error, "The media could not be loaded.")}
            onRetry={refetch}
          />
        </Panel>
      ) : (
        <>
          <SectionHeader title="Folders" className="mt-5" />
          {folders.length ? (
            <ul className={GRID}>
              {folders.map((folder) => (
                <li key={folder} className="m-0 min-w-0">
                  <Link
                    to={ROUTES.MEDIA_CENTER_FOLDER(folder)}
                    className="flex h-12 items-center gap-3 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-gray-900 transition-colors duration-150 hover:border-gray-400 hover:bg-gray-50"
                  >
                    <FiFolder
                      aria-hidden
                      className="size-4.5 shrink-0 text-gray-400"
                    />
                    <span className="truncate" title={folder}>
                      {folder}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ui text-gray-500">
              {query ? "No folders match your search." : "No folders yet."}
            </p>
          )}

          <SectionHeader title="Files" className="mt-6" />
          {files.length ? (
            <ul className={GRID}>
              {files.map((file, index) => (
                <li
                  key={file.url ?? index}
                  className="m-0 flex h-12 min-w-0 items-center gap-3 rounded-lg border border-line bg-surface px-3"
                >
                  {file.type?.startsWith("image") ? (
                    <img
                      src={file.url}
                      alt=""
                      loading="lazy"
                      className="size-8 shrink-0 rounded-sm object-cover"
                    />
                  ) : (
                    <FiFile
                      aria-hidden
                      className="size-4.5 shrink-0 text-gray-400"
                    />
                  )}
                  <span
                    className="truncate text-sm text-gray-700"
                    title={file.name}
                  >
                    {file.name}
                  </span>
                </li>
              ))}
            </ul>
          ) : query ? (
            <p className="text-ui text-gray-500">No files match your search.</p>
          ) : (
            <Panel>
              <EmptyState
                icon={<FiFile />}
                title="No files at this level"
                message="Open a folder to see what is stored in it."
              />
            </Panel>
          )}
        </>
      )}
    </div>
  );
};

export default MediaCenterPage;
