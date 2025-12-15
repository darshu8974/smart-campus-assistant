import React, { useState } from "react";
import axios from "axios";

export default function FileUpload({ backendUrl, userId }) {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("");

  const onFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const onUpload = async () => {
    if (files.length === 0) {
      alert("Please select at least one file.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("user_id", userId);

    try {
      setStatus("Uploading...");
      const res = await axios.post(`${backendUrl}/upload`, formData);
      setStatus(`Uploaded: ${res.data.uploaded.length} file(s)`);
    } catch (err) {
      console.error(err);
      setStatus("Upload failed.");
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: "10px" }}>
      <input type="file" multiple onChange={onFileChange} />
      <button onClick={onUpload} style={{ marginLeft: "10px" }}>
        Upload
      </button>
      <div style={{ marginTop: "10px", fontSize: "0.9rem" }}>{status}</div>
    </div>
  );
}
