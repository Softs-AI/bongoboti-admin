import { getApiErrorMessage } from "@/utils/apiError";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Skeleton,
  Toolbar,
} from "@/Components/ui";
import {
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import {
  getAwsFilesOfAFolder,
  SingleFileOfAws,
} from "@/services/awsMediaServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiExternalLink,
  FiFile,
  FiFileText,
  FiMusic,
  FiPlay,
  FiX,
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
    null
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
      fileName(file.Key).toLowerCase().includes(search.toLowerCase())
  );
  const types = [...new Set(allFiles.map((file) => file.type))];

  return (
    <div>
      <PageHeader
        back={{ to: ROUTES.MEDIA_CENTER, label: "Media center" }}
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
        <ErrorState
          message={getApiErrorMessage(error, "Failed to load files.")}
          onRetry={refetch}
        />
      ) : !allFiles.length ? (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState icon={<FiFile />} title="This folder is empty" />
        </div>
      ) : (
        <>
          <Toolbar>
            <SearchField
              placeholder="Search by file name"
              value={search}
              onSubmit={(value) => {
                setSearch(value);
                setVisibleCount(PAGE_STEP);
              }}
              className="w-full sm:w-64"
            />
            {types.length > 1 ? (
              <SelectField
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
                className="w-36"
              />
            ) : null}
            {search || type ? (
              <span className="text-xs text-gray-500 tabular-nums">
                {files.length} matching
              </span>
            ) : null}
          </Toolbar>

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
                    className="group block w-full text-left"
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
                      {new Date(file.LastModified).toLocaleDateString()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-line bg-surface">
              <EmptyState
                icon={<FiFile />}
                title="No files match"
                message="Try another name or file type."
              />
            </div>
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

      <Modal
        dismissible
        label={selectedFile ? fileName(selectedFile.Key) : "File preview"}
        showModal={isViewerOpen}
        setShowModal={setIsViewerOpen}
      >
        {selectedFile ? (
          <div className="flex max-h-[90dvh] w-[95vw] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white">
            <header className="flex items-center gap-1 border-b border-line py-2 pr-2 pl-4">
              <p className="mr-auto min-w-0 truncate text-sm font-semibold text-gray-900">
                {fileName(selectedFile.Key)}
              </p>
              <a
                href={fileUrl(selectedFile.Key)}
                target="_blank"
                rel="noreferrer"
                aria-label="Open file in a new tab"
                title="Open file in a new tab"
                className="flex size-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <FiExternalLink aria-hidden className="size-4" />
              </a>
              <IconButton label="Close" onClick={() => setIsViewerOpen(false)}>
                <FiX className="size-4" />
              </IconButton>
            </header>
            <div className="flex min-h-48 flex-1 items-center justify-center overflow-auto bg-gray-50 p-4">
              {selectedFile.type === "image" || selectedFile.type === "gif" ? (
                <img
                  src={fileUrl(selectedFile.Key)}
                  alt={fileName(selectedFile.Key)}
                  className="max-h-[72vh] max-w-full object-contain"
                />
              ) : selectedFile.type === "video" ? (
                <video
                  src={fileUrl(selectedFile.Key)}
                  controls
                  autoPlay
                  className="max-h-[72vh] max-w-full"
                />
              ) : selectedFile.type === "audio" ? (
                <audio src={fileUrl(selectedFile.Key)} controls />
              ) : (
                <p className="text-sm text-gray-500">
                  No preview for this file type. Open it in a new tab.
                </p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default MediaCenterFilesOfSingleFolder;
