import {
  Button,
  buttonClass,
  Dialog,
  EmptyState,
  ErrorState,
  FilterBar,
  FilterSelect,
  PageHeader,
  Panel,
  Skeleton,
  formatDay,
} from "@/Components/ui";
import { AWS_IMAGE_URL } from "@/environment/environment";
import {
  getAwsFilesOfAFolder,
  SingleFileOfAws,
} from "@/services/awsMediaServices";
import { getApiErrorMessage } from "@/utils/apiError";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiExternalLink,
  FiFile,
  FiFileText,
  FiMusic,
  FiPlay,
} from "react-icons/fi";
import { useParams } from "react-router-dom";

const GRID =
  "m-0 grid list-none grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-7";
/** Tiles mounted at a time; folders can hold thousands of files. */
const PAGE_STEP = 60;

const TYPE_LABELS: Record<SingleFileOfAws["type"], string> = {
  image: "Images",
  gif: "GIFs",
  video: "Videos",
  audio: "Audio",
  pdf: "PDFs",
  other: "Other",
};

const fileUrl = (key: string) => `${AWS_IMAGE_URL}/${key}`;
const fileName = (key: string) => key.split("/").pop() || key;
const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;

const FilePreview = ({ file }: { file: SingleFileOfAws }) => {
  if (file.type === "image" || file.type === "gif")
    return (
      <img
        src={fileUrl(file.Key)}
        alt=""
        loading="lazy"
        className="size-full object-cover"
      />
    );
  if (file.type === "video")
    return (
      <>
        <video
          src={fileUrl(file.Key)}
          preload="metadata"
          muted
          className="size-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex size-9 items-center justify-center rounded-full bg-gray-900/70 text-white">
            <FiPlay aria-hidden className="ml-0.5 size-4" />
          </span>
        </span>
      </>
    );
  const Icon =
    file.type === "audio" ? FiMusic : file.type === "pdf" ? FiFileText : FiFile;
  return (
    <span className="flex size-full items-center justify-center text-2xl text-gray-400">
      <Icon aria-hidden />
    </span>
  );
};

const MediaCenterFilesOfSingleFolder = () => {
  const { folderName } = useParams();
  const [selectedFile, setSelectedFile] = useState<SingleFileOfAws | null>(
    null,
  );
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const { api, getKey } = getAwsFilesOfAFolder(folderName as string);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: getKey(),
    queryFn: api,
    refetchOnWindowFocus: false,
  });

  // The query key has no folder name, so cached data may be another folder's.
  const isPending = isLoading || isFetching;
  const allFiles = isPending ? [] : (data?.files ?? []);
  const files = allFiles.filter(
    (file) =>
      (!type || file.type === type) &&
      fileName(file.Key).toLowerCase().includes(search.toLowerCase()),
  );
  const types = [...new Set(allFiles.map((file) => file.type))];

  return (
    <div>
      <PageHeader
        title={folderName}
        count={isPending || isError ? undefined : `${allFiles.length} files`}
      />

      {isPending ? (
        <div role="status" aria-label="Loading files" className={GRID}>
          {Array.from({ length: 14 }, (_, index) => (
            <Skeleton key={index} className="aspect-square w-full" />
          ))}
        </div>
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message={getApiErrorMessage(error, "The files could not be loaded.")}
            onRetry={refetch}
          />
        </Panel>
      ) : !allFiles.length ? (
        <Panel>
          <EmptyState icon={<FiFile />} title="This folder is empty" />
        </Panel>
      ) : (
        <>
          <FilterBar
            search={{
              placeholder: "Search by file name",
              value: search,
              onSubmit: (value) => {
                setSearch(value);
                setVisibleCount(PAGE_STEP);
              },
            }}
            onClear={
              search || type
                ? () => {
                    setSearch("");
                    setType("");
                    setVisibleCount(PAGE_STEP);
                  }
                : undefined
            }
          >
            {types.length > 1 ? (
              <FilterSelect
                value={type}
                allLabel="All types"
                options={types.map((value) => ({
                  value,
                  label: TYPE_LABELS[value] ?? value,
                }))}
                onChange={(value) => {
                  setType(value);
                  setVisibleCount(PAGE_STEP);
                }}
              />
            ) : null}
            {search || type ? (
              <span
                role="status"
                className="text-xs text-gray-500 tabular-nums"
              >
                {files.length} matching
              </span>
            ) : null}
          </FilterBar>

          {files.length ? (
            <ul className={GRID}>
              {files.slice(0, visibleCount).map((file) => (
                <li key={file.Key} className="m-0 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(file);
                      setIsViewerOpen(true);
                    }}
                    className="group block w-full rounded-lg text-left"
                  >
                    <span className="relative block aspect-square overflow-hidden rounded-lg border border-line bg-gray-100 transition-colors group-hover:border-gray-400">
                      <FilePreview file={file} />
                    </span>
                    <span
                      className="mt-1.5 block truncate text-xs font-medium text-gray-900"
                      title={fileName(file.Key)}
                    >
                      {fileName(file.Key)}
                    </span>
                    <span className="block text-xs text-gray-500 tabular-nums">
                      {fileSize(file.Size)},{" "}
                      {formatDay(file.LastModified)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Panel>
              <EmptyState
                icon={<FiFile />}
                title="No files match"
                message="Try another name or file type."
              />
            </Panel>
          )}

          {files.length > visibleCount ? (
            <div className="mt-6 flex items-center justify-center gap-3 text-xs text-gray-500 tabular-nums">
              {visibleCount} of {files.length}
              <Button
                size="sm"
                onClick={() => setVisibleCount((count) => count + PAGE_STEP)}
              >
                Show more
              </Button>
            </div>
          ) : null}
        </>
      )}

      <Dialog
        open={isViewerOpen && Boolean(selectedFile)}
        onClose={() => setIsViewerOpen(false)}
        size="lg"
        flush
        title={
          <span className="break-all">
            {selectedFile ? fileName(selectedFile.Key) : ""}
          </span>
        }
        description={selectedFile ? fileSize(selectedFile.Size) : undefined}
        footer={
          selectedFile ? (
            <a
              href={fileUrl(selectedFile.Key)}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary")}
            >
              <FiExternalLink aria-hidden /> Open in a new tab
            </a>
          ) : undefined
        }
      >
        {selectedFile ? (
          <div className="flex min-h-48 items-center justify-center bg-gray-50 p-4">
            {selectedFile.type === "image" || selectedFile.type === "gif" ? (
              <img
                src={fileUrl(selectedFile.Key)}
                alt={fileName(selectedFile.Key)}
                className="max-h-[68dvh] max-w-full object-contain"
              />
            ) : selectedFile.type === "video" ? (
              <video
                src={fileUrl(selectedFile.Key)}
                controls
                autoPlay
                className="max-h-[68dvh] max-w-full"
              />
            ) : selectedFile.type === "audio" ? (
              <audio
                src={fileUrl(selectedFile.Key)}
                controls
                className="max-w-full"
              />
            ) : (
              <p className="text-sm text-gray-500">
                No preview for this file type. Open it in a new tab.
              </p>
            )}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
};

export default MediaCenterFilesOfSingleFolder;
