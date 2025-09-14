import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileMusic, AlertCircle, CheckCircle } from "lucide-react";
import axios from "axios";

interface FileUploadProps {
  onFileUpload: (file: File, data: any) => void;
  isLoading?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileUpload,
  isLoading = false,
}) => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      if (
        !file.name.toLowerCase().endsWith(".mid") &&
        !file.name.toLowerCase().endsWith(".midi")
      ) {
        setUploadStatus("error");
        setErrorMessage("Please upload a valid MIDI file (.mid or .midi)");
        return;
      }

      setUploadStatus("uploading");
      setUploadProgress(0);
      setErrorMessage("");

      try {
        const formData = new FormData();
        formData.append("midiFile", file);

        const response = await axios.post(
          `${import.meta.env.VITE_SERVER}/api/v1/midi/upload-midi`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (progressEvent) => {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / (progressEvent.total ?? 1)
              );
              setUploadProgress(percentCompleted);
            },
          }
        );

        setUploadStatus("success");
        setUploadProgress(100);
        onFileUpload(file, response.data);

        setTimeout(() => {
          setUploadStatus("idle");
          setUploadProgress(0);
        }, 3000);
      } catch (error: any) {
        setUploadStatus("error");
        setErrorMessage(
          error.response?.data?.message || error.message || "Upload failed"
        );
        setUploadProgress(0);
      }
    },
    [onFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "audio/midi": [".mid", ".midi"] },
    multiple: false,
    disabled: isLoading || uploadStatus === "uploading",
  });

  return (
    <div className="card file-upload">
      <div
        {...getRootProps()}
        className={`file-upload__dropzone ${isDragActive ? "active" : ""}`}
      >
        <input {...getInputProps()} />
        <div className="file-upload__icon">
          {uploadStatus === "uploading" ? (
            <div className="loader__spinner"></div>
          ) : uploadStatus === "success" ? (
            <CheckCircle size={48} color="#10B981" />
          ) : uploadStatus === "error" ? (
            <AlertCircle size={48} color="#EF4444" />
          ) : (
            <FileMusic size={48} color="#667eea" />
          )}
        </div>
        <div className="file-upload__text">
          {uploadStatus === "success" ? (
            <>
              <h3>Upload Successful!</h3>
              <p>Your MIDI file has been processed and visualized.</p>
            </>
          ) : uploadStatus === "error" ? (
            <>
              <h3>Upload Failed</h3>
              <p>{errorMessage}</p>
            </>
          ) : uploadStatus === "uploading" ? (
            <>
              <h3>Processing MIDI File...</h3>
              <p>Please wait while we analyze your file.</p>
            </>
          ) : isDragActive ? (
            <>
              <h3>Drop your MIDI file here</h3>
              <p>Release to upload</p>
            </>
          ) : (
            <>
              <h3>Upload MIDI File</h3>
              <p>Drag & drop a .mid or .midi file here, or click to select</p>
              <button className="btn">
                <Upload size={18} /> Choose File
              </button>
            </>
          )}
        </div>
      </div>

      {uploadStatus === "uploading" && (
        <div className="file-upload__progress">
          <div className="file-upload__progress-bar">
            <div
              className="file-upload__progress-bar-fill"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <div className="file-upload__progress-text">
            Processing... {uploadProgress}%
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
